/**
 * A small, dependency-free syntax highlighter for lesson code.
 *
 * It splits code into typed tokens that the UI renders as plain React spans,
 * so no HTML is ever produced from content. Each language is a short ordered
 * list of sticky regex rules: at every position the first rule that matches
 * wins, and anything no rule matches stays plain text. This is deliberately
 * simple: it colours what helps reading (keywords, strings, comments, keys,
 * commands, flags) and never tries to be a full parser.
 */

export type TokenType =
  | 'plain'
  | 'comment'
  | 'string'
  | 'number'
  | 'keyword'
  | 'function'
  | 'type'
  | 'property'
  | 'variable'
  | 'attribute'
  | 'meta'
  | 'punctuation';

export interface Token {
  type: TokenType;
  text: string;
}

interface Rule {
  /** Sticky, so it only matches at the current position. */
  pattern: RegExp;
  /** One type for the whole match, or one per capture group (groups must cover the whole match). */
  type: TokenType | TokenType[];
}

const rule = (source: string, type: Rule['type'], flags = ''): Rule => ({
  pattern: new RegExp(source, `y${flags}`),
  type,
});

const words = (list: string) => `\\b(?:${list.trim().split(/\s+/).join('|')})\\b`;

const DOUBLE_QUOTED = String.raw`"(?:\\.|[^"\\\n])*"`;
const SINGLE_QUOTED = String.raw`'(?:\\.|[^'\\\n])*'`;
const NUMBER = String.raw`\b\d+(?:\.\d+)?(?:[eE][+-]?\d+)?\b`;

/** A number standing on its own (EXPOSE 3000, --retries 3), not one inside a word such as node:22-slim. */
const STANDALONE_NUMBER = rule(String.raw`(?<=^|[\s=,[])\d+(?:\.\d+)?(?=$|[\s,\]])`, 'number', 'm');
const HASH_COMMENT = rule(String.raw`(?<=^|\s)#.*`, 'comment', 'm');
const SLASH_COMMENT = rule(String.raw`//.*`, 'comment');
const BLOCK_COMMENT = rule(String.raw`/\*[\s\S]*?\*/`, 'comment');
const STRINGS = [rule(DOUBLE_QUOTED, 'string'), rule(SINGLE_QUOTED, 'string')];
const NUMBERS = rule(NUMBER, 'number');
const CALL = rule(String.raw`\b[A-Za-z_$][\w$]*(?=\()`, 'function');

const SHELL: Rule[] = [
  HASH_COMMENT,
  // A prompt at the start of a line, as in "$ docker run ...".
  rule(String.raw`^\$(?= )`, 'meta', 'm'),
  ...STRINGS,
  rule(String.raw`\$\{[^}\n]*\}|\$[A-Za-z_]\w*|\$[0-9@#?$!*-]`, 'variable'),
  rule(words('if then else elif fi for while until do done case esac in function return export local'), 'keyword'),
  // The command: first word of a line, after a prompt, or after a pipe or && / ; / sudo.
  rule(String.raw`(?<=^\s*|^\$\s+|[|;&]\s*|\bsudo\s+)[A-Za-z][\w.-]*`, 'function', 'm'),
  rule(String.raw`(?<=\s)--?[A-Za-z][\w-]*`, 'attribute'),
  STANDALONE_NUMBER,
  rule(String.raw`\|\||&&|[|;&<>]|\\$`, 'punctuation', 'm'),
];

const DOCKERFILE: Rule[] = [
  rule(String.raw`^\s*#.*`, 'comment', 'm'),
  rule(
    String.raw`(?<=^\s*)${words('FROM RUN CMD LABEL EXPOSE ENV ADD COPY ENTRYPOINT VOLUME USER WORKDIR ARG ONBUILD STOPSIGNAL HEALTHCHECK SHELL MAINTAINER')}`,
    'keyword',
    'mi',
  ),
  rule(String.raw`(?<=^\s*FROM\s+\S+\s+)AS\b`, 'keyword', 'mi'),
  ...STRINGS,
  rule(String.raw`--[a-z][\w-]*(?:=\S+)?`, 'attribute'),
  rule(String.raw`\$\{[^}\n]*\}|\$[A-Za-z_]\w*`, 'variable'),
  rule(String.raw`(?<=[\s;|&]|^)(?:&&|\|\|)`, 'punctuation', 'm'),
  STANDALONE_NUMBER,
];

const YAML: Rule[] = [
  HASH_COMMENT,
  rule(String.raw`^---$|^\.\.\.$`, 'punctuation', 'm'),
  // A key: optional list dash, then a name followed by a colon.
  rule(String.raw`(^\s*(?:-\s+)?)([\w.$/-]+|"[^"\n]*"|'[^'\n]*')(\s*:)(?=\s|$)`, ['plain', 'property', 'punctuation'], 'm'),
  ...STRINGS,
  rule(String.raw`(?<=[\s:\[{,-])(?:true|false|null|yes|no|on|off|~)(?=\s*$|\s*[,\]}#])`, 'keyword', 'mi'),
  rule(String.raw`[&*][\w-]+`, 'variable'),
  rule(String.raw`(?<=[\s:\[{,-])-?\d+(?:\.\d+)?(?:[a-zA-Z]+)?(?=\s*$|\s*[,\]}#])`, 'number', 'm'),
  rule(String.raw`^\s*-(?=\s)`, 'punctuation', 'm'),
  rule(String.raw`(?<=:\s*)[|>][+-]?(?=\s*$)`, 'punctuation', 'm'),
];

const JSON_RULES: Rule[] = [
  rule(String.raw`"(?:\\.|[^"\\\n])*"(?=\s*:)`, 'property'),
  rule(DOUBLE_QUOTED, 'string'),
  rule(words('true false null'), 'keyword'),
  rule(String.raw`-?${NUMBER}`, 'number'),
  rule(String.raw`[{}[\],:]`, 'punctuation'),
];

/** Shared by the C-family languages: names in PascalCase are types, ALL_CAPS names are constants. */
const CONSTANT = rule(String.raw`\b[A-Z][A-Z0-9]*_[A-Z0-9_]*\b|\b[A-Z]{2,}[0-9]*\b(?![a-z])`, 'variable');
const TYPE_NAME = rule(String.raw`\b[A-Z][A-Za-z0-9_$]*\b`, 'type');
/** A method or function name: the identifier right before "(" (or before "<T>(" in a generic call). */
const METHOD = rule(String.raw`\b[a-z_$][\w$]*(?=\s*(?:<[\w\s,?<>[\]]*>)?\()`, 'function');
/** A field or property after a dot, as in this.name or order.items. */
const MEMBER = rule(String.raw`(?<=\.)[a-z_$][\w$]*\b`, 'property');

const JAVA: Rule[] = [
  BLOCK_COMMENT,
  SLASH_COMMENT,
  rule(String.raw`"""[\s\S]*?"""`, 'string'),
  rule(DOUBLE_QUOTED, 'string'),
  rule(String.raw`'(?:\\.|[^'\\\n])'`, 'string'),
  rule(String.raw`@interface\b`, 'keyword'),
  // Annotations such as @Override and @FunctionalInterface.
  rule(String.raw`@[A-Za-z_][\w.]*`, 'function'),
  rule(String.raw`\bnon-sealed\b`, 'keyword'),
  // Package names in package and import lines stay plain, as in an IDE.
  rule(String.raw`(?<=^\s*(?:package|import)\s+(?:static\s+)?)(?!static\b)[\w.]+(?:\.\*)?`, 'plain', 'm'),
  rule(
    words(`
      abstract assert break case catch class const continue default do else enum extends final finally for goto
      if implements import instanceof interface native new package private protected public return static strictfp
      super switch synchronized this throw throws transient try volatile while var record sealed permits yield
      true false null boolean byte char short int long float double void`),
    'keyword',
  ),
  rule(String.raw`\b(?:0[xX][\da-fA-F_]+|0[bB][01_]+|\d[\d_]*(?:\.\d[\d_]*)?(?:[eE][+-]?\d+)?)[lLfFdD]?\b`, 'number'),
  CONSTANT,
  TYPE_NAME,
  METHOD,
  MEMBER,
];

const TS: Rule[] = [
  BLOCK_COMMENT,
  SLASH_COMMENT,
  ...STRINGS,
  rule(String.raw`\x60(?:\\.|\$\{[^}]*\}|[^\x60\\])*\x60`, 'string'),
  // Decorators such as @Injectable().
  rule(String.raw`@[A-Za-z_][\w.]*`, 'function'),
  rule(
    words(`
      import export from default as const let var function return if else for while do switch case break continue
      new class extends implements interface type enum async await try catch finally throw typeof instanceof in of
      null undefined true false this super yield delete satisfies readonly keyof declare abstract public private
      protected static override is asserts infer namespace constructor`),
    'keyword',
  ),
  rule(words('string number boolean bigint symbol unknown any never object void'), 'type'),
  // ECMAScript private fields such as #balance.
  rule(String.raw`#[A-Za-z_$][\w$]*`, 'property'),
  rule(String.raw`\b(?:0[xX][\da-fA-F_]+|\d[\d_]*(?:\.\d[\d_]*)?(?:[eE][+-]?\d+)?n?)\b`, 'number'),
  CONSTANT,
  TYPE_NAME,
  METHOD,
  MEMBER,
];

const PYTHON: Rule[] = [
  HASH_COMMENT,
  rule(String.raw`[rbfRBF]{0,2}(?:"""[\s\S]*?"""|'''[\s\S]*?''')`, 'string'),
  rule(String.raw`[rbfRBF]{0,2}(?:${DOUBLE_QUOTED}|${SINGLE_QUOTED})`, 'string'),
  rule(String.raw`@[\w.]+`, 'function'),
  rule(
    words(`
      def class return if elif else for while in not and or is import from as with try except finally raise
      pass break continue lambda yield async await None True False global nonlocal assert del`),
    'keyword',
  ),
  rule(words('self cls'), 'variable'),
  rule(words('int str float bool list dict set tuple bytes object'), 'type'),
  NUMBERS,
  CONSTANT,
  TYPE_NAME,
  METHOD,
  MEMBER,
];

const GO: Rule[] = [
  SLASH_COMMENT,
  BLOCK_COMMENT,
  ...STRINGS,
  rule(String.raw`\x60[^\x60]*\x60`, 'string'),
  rule(
    words(`
      package import func return if else for range switch case default break continue go defer select chan
      map struct interface type const var nil true false`),
    'keyword',
  ),
  rule(words('string int int64 int32 uint8 byte rune bool error float64 any'), 'meta'),
  CALL,
  NUMBERS,
];

const SQL: Rule[] = [
  rule(String.raw`--.*`, 'comment'),
  BLOCK_COMMENT,
  rule(SINGLE_QUOTED, 'string'),
  rule(String.raw`"(?:[^"\n])*"`, 'property'),
  rule(
    words(`
      select from where and or not insert into values update set delete create table index on primary key
      foreign references unique join left right inner outer full cross group by order having limit offset as
      distinct returning conflict do nothing excluded begin commit rollback transaction null is in exists case
      when then else end default constraint alter add drop if asc desc union all with check`),
    'keyword',
    'i',
  ),
  rule(words('text varchar integer int bigint serial bigserial boolean timestamptz timestamp uuid jsonb json bytea numeric real'), 'meta', 'i'),
  CALL,
  NUMBERS,
  rule(String.raw`\$\d+`, 'variable'),
];

const HTTP: Rule[] = [
  // Request line: method, target, version.
  rule(String.raw`^(GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS|CONNECT|TRACE)(?= )`, 'keyword', 'm'),
  // Status line.
  rule(String.raw`^(HTTP\/[\d.]+)( )(\d{3})`, ['meta', 'plain', 'number'], 'm'),
  rule(String.raw`HTTP\/[\d.]+`, 'meta'),
  // Header name.
  rule(String.raw`^([A-Za-z][\w-]*)(:)(?= )`, ['property', 'punctuation'], 'm'),
  ...JSON_RULES.slice(0, 4),
];

const NGINX: Rule[] = [
  HASH_COMMENT,
  ...STRINGS,
  rule(String.raw`(?<=^\s*)[a-z_]+(?=\s)`, 'keyword', 'm'),
  rule(String.raw`\$\w+`, 'variable'),
  NUMBERS,
  rule(String.raw`[{};]`, 'punctuation'),
];

const GENERIC: Rule[] = [HASH_COMMENT, SLASH_COMMENT, BLOCK_COMMENT, ...STRINGS, NUMBERS];

const LANGUAGES: Record<string, Rule[]> = {
  bash: SHELL,
  sh: SHELL,
  shell: SHELL,
  console: SHELL,
  dockerfile: DOCKERFILE,
  yaml: YAML,
  yml: YAML,
  json: JSON_RULES,
  java: JAVA,
  ts: TS,
  typescript: TS,
  js: TS,
  javascript: TS,
  tsx: TS,
  python: PYTHON,
  py: PYTHON,
  go: GO,
  sql: SQL,
  http: HTTP,
  nginx: NGINX,
  hcl: GENERIC,
  lua: GENERIC,
  protobuf: GENERIC,
  graphql: GENERIC,
  redis: GENERIC,
  ini: GENERIC,
  toml: GENERIC,
};

/** Languages with highlighting rules. Anything else (including "text") renders as plain text. */
export const HIGHLIGHTED_LANGUAGES: readonly string[] = Object.keys(LANGUAGES);

export function highlight(code: string, language: string): Token[] {
  const rules = LANGUAGES[language.toLowerCase()];
  if (!rules) return [{ type: 'plain', text: code }];
  // Shell sessions that use "$ " prompts: only prompt lines (and their "\" continuations) are commands; the rest is output.
  if (rules === SHELL && /^\$ /m.test(code)) return highlightSession(code);
  return scan(code, rules);
}

function highlightSession(code: string): Token[] {
  const tokens: Token[] = [];
  let continued = false;
  code.split('\n').forEach((line, i) => {
    if (i > 0) tokens.push({ type: 'plain', text: '\n' });
    const isCommand = continued || line.startsWith('$ ');
    if (isCommand) tokens.push(...scan(line, SHELL));
    else if (line) tokens.push({ type: 'plain', text: line });
    continued = isCommand && line.endsWith('\\');
  });
  const merged: Token[] = [];
  for (const t of tokens) {
    const last = merged[merged.length - 1];
    if (last && last.type === t.type) last.text += t.text;
    else merged.push({ ...t });
  }
  return merged;
}

function scan(code: string, rules: Rule[]): Token[] {
  const tokens: Token[] = [];
  const push = (type: TokenType, text: string) => {
    if (!text) return;
    const last = tokens[tokens.length - 1];
    if (last && last.type === type) last.text += text;
    else tokens.push({ type, text });
  };

  let i = 0;
  outer: while (i < code.length) {
    for (const r of rules) {
      r.pattern.lastIndex = i;
      const match = r.pattern.exec(code);
      if (!match || match[0].length === 0) continue;
      if (Array.isArray(r.type)) {
        r.type.forEach((type, g) => push(type, match[g + 1] ?? ''));
      } else {
        push(r.type, match[0]);
      }
      i += match[0].length;
      continue outer;
    }
    push('plain', code[i]!);
    i++;
  }
  return tokens;
}

/**
 * Guesses the language of a diagram data panel from its label and content,
 * for panels that don't name one. Only clear cases are recognised.
 */
export function guessLanguage(label: string, content: string): string {
  const head = content.trimStart();
  if (/^(GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS) \S+ HTTP\/|^HTTP\/[\d.]+ \d{3}/.test(head)) return 'http';
  if (/^\$ /.test(head)) return 'bash';
  if (/\bya?ml\b/i.test(label) || /^apiVersion: /.test(head)) return 'yaml';
  if (/dockerfile/i.test(label) || /^FROM \S+/.test(head)) return 'dockerfile';
  if (/^(SELECT|INSERT|UPDATE|DELETE|CREATE|BEGIN|WITH)\b/i.test(head)) return 'sql';
  if (/^[{[]/.test(head)) {
    try {
      JSON.parse(head);
      return 'json';
    } catch {
      return 'text';
    }
  }
  return 'text';
}
