/**
 * Compiles the code samples of courses whose code is meant to run (Low-Level
 * Design): Java with javac (Java 21), TypeScript with tsc in strict mode.
 *
 * Each block is checked with the declarations of the earlier blocks of the
 * same language in the same lesson in scope, so a lesson can build a design up
 * block by block. A block that declares a name again (a class after
 * refactoring, say) replaces the earlier declaration.
 *
 * - Java blocks hold complete top-level types (classes, interfaces, enums,
 *   records). A block of plain statements (usage code) is compiled inside a
 *   method. A block that shows only members of a class shown earlier (a single
 *   method, say) cannot be compiled on its own and is skipped; keep those rare.
 * - TypeScript blocks use erasable syntax only (no enums, namespaces or
 *   parameter properties), so Node can run them directly.
 * - A line meant to fail type-checking must say so with `// @ts-expect-error`
 *   (TypeScript); Java has no equivalent, so Java samples must always compile.
 *
 * The composed files are written to <os temp>/blueprint-code-samples/<slug>/
 * (or BP_SAMPLES_DIR) so writers and checkers can run them.
 */
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import type { CodeVariant } from './types';
import { TRACKS } from './registry';

const CHECKED_TRACKS = ['low-level-design'];
/** Where composed samples go. Set BP_SAMPLES_DIR to use a separate folder (parallel runs). */
const SAMPLES_DIR = process.env.BP_SAMPLES_DIR ?? path.join(os.tmpdir(), 'blueprint-code-samples');
/** Set BP_SAMPLES_ONLY=slug-a,slug-b to compile only those lessons. */
const ONLY = process.env.BP_SAMPLES_ONLY?.split(',').map((s) => s.trim()).filter(Boolean);
const MARKER_TS = '// ---- sample ----';

type Family = 'java' | 'ts';

interface Chunk {
  name: string | null;
  text: string;
}

const TS_DECLARATION = /^(?:export\s+)?(?:declare\s+)?(?:abstract\s+)?(?:async\s+)?(class|interface|type|function\*?|const|let|var)\s+([A-Za-z_$][\w$]*)/;
const JAVA_DECLARATION = /^(?:(?:public|protected|private|abstract|final|static|sealed|non-sealed|strictfp)\s+)*(class|interface|enum|record|@interface)\s+([A-Za-z_$][\w$]*)/;

/** Splits a code block into top-level statements, each with the name it declares (if any). */
export function splitTopLevel(code: string, family: Family = 'ts'): Chunk[] {
  const declaration = family === 'java' ? JAVA_DECLARATION : TS_DECLARATION;
  const chunks: Chunk[] = [];
  let depth = 0;
  let current: string[] = [];
  let currentName: string | null = null;
  let prefix: string[] = [];
  let previous = '';
  const flush = () => {
    if (current.length) chunks.push({ name: currentName, text: current.join('\n') });
    current = [];
    currentName = null;
  };
  for (const line of code.split('\n')) {
    const trimmed = line.trim();
    // Comments and (Java) annotations on their own line belong to the next statement.
    const isPrefix = depth === 0 && (/^(\/\/|\/\*|\*)/.test(trimmed) || (family === 'java' && /^@\w+(\(.*\))?$/.test(trimmed)));
    if (isPrefix) {
      prefix.push(line);
      continue;
    }
    // A line that continues the previous one (after "=", "=>", a comma or an operator) is not a new statement.
    const continues = /(=>|[=,(+\-*/&|?:])$/.test(previous);
    if (trimmed !== '') previous = trimmed.replace(/\/\/.*$/, '').trim();
    const startsStatement = depth === 0 && trimmed !== '' && !continues && !/^[}\])]/.test(trimmed) && !/^[.?:|&]/.test(trimmed);
    if (startsStatement) {
      flush();
      currentName = declaration.exec(trimmed)?.[2] ?? null;
    }
    if (prefix.length) {
      current.push(...prefix);
      prefix = [];
    }
    current.push(line);
    // Brace depth, ignoring braces inside strings, template literals and comments (good enough for samples).
    const stripped = line
      .replace(/\/\/.*$/, '')
      .replace(/'(?:\\.|[^'\\])*'/g, '')
      .replace(/"(?:\\.|[^"\\])*"/g, '')
      .replace(/`(?:\\.|[^`\\])*`/g, '');
    for (const ch of stripped) {
      if (ch === '{' || ch === '(' || ch === '[') depth++;
      else if (ch === '}' || ch === ')' || ch === ']') depth = Math.max(0, depth - 1);
    }
  }
  if (prefix.length) current.push(...prefix);
  flush();
  return chunks;
}

/** Lines at the top level that look like class members (a method or field shown out of its class). */
function looksLikeMembers(chunks: Chunk[], family: Family): boolean {
  const member =
    family === 'java'
      ? /^(?:(?:public|private|protected|static|final|abstract|synchronized|default)\s+)+[\w<>[\],.? ]+\s+\w+\s*[(;=]|^(?!(?:if|for|while|switch|return|try|catch|else|do|new|throw)\b)[\w<>[\],.?]+\s+\w+\s*\([^)]*\)\s*(?:throws\s+[\w., ]+)?\s*\{\s*$/
      : /^(?:(?:public|private|protected|static|readonly|async|override|get|set)\s+)*(?!(?:if|for|while|switch|return|function|catch)\b)#?[A-Za-z_$][\w$]*\s*(?:<[^>]*>)?\s*\([^)]*\)\s*(?::\s*[^={]+)?\s*\{\s*$/;
  return chunks.some((c) => c.name === null && c.text.split('\n').some((l) => l === l.trimStart() && member.test(l.trim())));
}

/** Orders declarations so each class comes after the class it extends (stable otherwise). */
export function parentsFirst(texts: string[]): string[] {
  const nameOf = (t: string) => /\bclass\s+([A-Za-z_$][\w$]*)/.exec(t)?.[1] ?? null;
  const parentOf = (t: string) => /\bclass\s+[A-Za-z_$][\w$]*(?:<[^>{]*>)?\s+extends\s+([A-Za-z_$][\w$]*)/.exec(t)?.[1] ?? null;
  const byName = new Map<string, string>();
  for (const t of texts) {
    const n = nameOf(t);
    if (n) byName.set(n, t);
  }
  const out: string[] = [];
  const placed = new Set<string>();
  const place = (t: string, depth = 0) => {
    if (placed.has(t) || depth > 50) return;
    const parent = parentOf(t);
    const parentText = parent ? byName.get(parent) : undefined;
    if (parentText && parentText !== t) place(parentText, depth + 1);
    placed.add(t);
    out.push(t);
  };
  texts.forEach((t) => place(t));
  return out;
}

/** Whether a declaration is visible to later blocks (types and functions yes; demo values and programs no). */
function carries(chunk: Chunk, fam: Family): boolean {
  const head = chunk.text
    .split('\n')
    .map((l) => l.trim())
    .find((l) => l && !/^(\/\/|\/\*|\*|@)/.test(l));
  if (fam === 'ts') return !/^(?:export\s+)?(?:const|let|var)\b/.test(head ?? '');
  return !/\bstatic\s+void\s+main\s*\(/.test(chunk.text);
}

function family(language: string): Family | null {
  if (language === 'java') return 'java';
  if (language === 'ts' || language === 'typescript') return 'ts';
  return null;
}

interface Sample {
  file: string;
  slug: string;
  block: number;
  language: Family;
  /** First line of the block itself in the composed file (1-based). */
  firstLine: number;
}

interface Written {
  samples: Sample[];
  skipped: string[];
}

function javaPackage(slug: string, block: number): string {
  return `sample.${slug.replace(/[^a-z0-9]+/g, '_')}.b${block}`;
}

function writeSamples(lessons: { slug: string; blocks: CodeVariant[][] }[]): Written {
  fs.rmSync(SAMPLES_DIR, { recursive: true, force: true });
  fs.mkdirSync(SAMPLES_DIR, { recursive: true });
  const samples: Sample[] = [];
  const skipped: string[] = [];
  for (const lesson of lessons) {
    const declared: Record<Family, Map<string, string>> = { java: new Map(), ts: new Map() };
    const javaImports = new Set<string>();
    // First declaration of every carried name in the lesson, so a block can also
    // see classes from later blocks (two classes that refer to each other).
    const first: Record<Family, Map<string, { block: number; text: string }>> = { java: new Map(), ts: new Map() };
    // Every Java import in the lesson, for the companion file that holds later classes.
    const allJavaImports = new Set<string>();
    lesson.blocks.forEach((variants, blockIndex) => {
      for (const variant of variants) {
        const fam = family(variant.language);
        if (!fam) continue;
        const code = variant.code.replace(/^\n+|\s+$/g, '');
        if (fam === 'java') {
          for (const l of code.split('\n')) if (/^import\s+(?:static\s+)?[\w.*]+\s*;/.test(l.trim())) allJavaImports.add(l.trim());
        }
        for (const c of splitTopLevel(code, fam)) {
          if (c.name && carries(c, fam) && !first[fam].has(c.name)) first[fam].set(c.name, { block: blockIndex, text: c.text });
        }
      }
    });
    lesson.blocks.forEach((variants, blockIndex) => {
      const block = blockIndex + 1;
      for (const variant of variants) {
        const fam = family(variant.language);
        if (!fam) continue;
        const code = variant.code.replace(/^\n+|\s+$/g, '');
        const chunks = splitTopLevel(code, fam);
        const own = new Set(chunks.map((c) => c.name).filter((n): n is string => n !== null));
        const dir = path.join(SAMPLES_DIR, lesson.slug);
        fs.mkdirSync(dir, { recursive: true });
        const earlier = [...declared[fam].entries()].filter(([name]) => !own.has(name)).map(([, text]) => text);
        const later = [...first[fam].entries()]
          .filter(([name, d]) => d.block > blockIndex && !own.has(name) && !declared[fam].has(name))
          .map(([, d]) => d.text);
        if (fam === 'ts') {
          // A class must be declared before a class that extends it, or the
          // composed file fails at run time ("Cannot access X before initialization").
          const context = parentsFirst([...earlier, ...later]);
          if (own.size === 0 && looksLikeMembers(chunks, fam)) {
            skipped.push(`${lesson.slug} code block ${block} (TypeScript): class members shown on their own`);
            continue;
          }
          const header = context.length ? `${context.join('\n\n')}\n\n${MARKER_TS}\n` : `${MARKER_TS}\n`;
          const file = path.join(dir, `block-${block}.ts`);
          fs.writeFileSync(file, `${header}${code}\n`);
          samples.push({ file, slug: lesson.slug, block, language: fam, firstLine: header.split('\n').length });
        } else {
          const lines = code.split('\n');
          const imports = lines.filter((l) => /^import\s+(?:static\s+)?[\w.*]+\s*;/.test(l.trim()));
          imports.forEach((l) => javaImports.add(l.trim()));
          // Keep line numbers: imports become blank lines, and top-level "public" is dropped
          // so many types can share one file.
          const body = lines
            .map((l) => (/^import\s+(?:static\s+)?[\w.*]+\s*;/.test(l.trim()) ? '' : l.replace(/^public\s+(?=(?:(?:abstract|final|sealed|non-sealed|static|strictfp)\s+)*(?:class|interface|enum|record|@interface)\b)/, '')))
            .join('\n');
          let wrappedBody = body;
          let wrapperLines = 0;
          if (own.size === 0) {
            if (looksLikeMembers(chunks, fam)) {
              skipped.push(`${lesson.slug} code block ${block} (Java): class members shown on their own`);
              continue;
            }
            // Plain statements: compile them as a main method, so the block can also be run.
            wrappedBody = `class Snippet${block} {\n  public static void main(String[] args) throws Exception {\n${body}\n  }\n}`;
            wrapperLines = 2;
          }
          const dropPublic = (t: string) =>
            t
              .split('\n')
              .map((l) => l.replace(/^public\s+(?=(?:(?:abstract|final|sealed|non-sealed|static|strictfp)\s+)*(?:class|interface|enum|record|@interface)\b)/, ''))
              .join('\n');
          const pkg = `package ${javaPackage(lesson.slug, block)};`;
          const header = [pkg, ...javaImports, '', ...earlier.map(dropPublic), ''].join('\n') + '\n';
          const file = path.join(dir, `Block${block}.java`);
          fs.writeFileSync(file, `${header}${wrappedBody}\n`);
          // Classes from later blocks go in a second file of the same package, with
          // every import of the lesson, so the block's own imports are still checked.
          if (later.length) {
            fs.writeFileSync(path.join(dir, `Block${block}Later.java`), [pkg, ...allJavaImports, '', ...later.map(dropPublic), ''].join('\n'));
          }
          samples.push({ file, slug: lesson.slug, block, language: fam, firstLine: header.split('\n').length + wrapperLines });
        }
        // Later blocks see this block's type and function declarations. Overloads
        // and merged declarations of one name within a block stay together.
        // Not carried: variables (demo values with side effects) and Java classes
        // that declare main (demo programs). A replaced declaration keeps its
        // original position, so classes stay declared before code that uses them.
        const grouped = new Map<string, string[]>();
        for (const c of chunks) {
          if (!c.name || !carries(c, fam)) continue;
          grouped.set(c.name, [...(grouped.get(c.name) ?? []), c.text]);
        }
        for (const [name, texts] of grouped) declared[fam].set(name, texts.join('\n'));
      }
    });
  }
  fs.writeFileSync(
    path.join(SAMPLES_DIR, 'tsconfig.json'),
    JSON.stringify(
      {
        compilerOptions: {
          target: 'ES2022',
          lib: ['ES2023', 'DOM'],
          module: 'ESNext',
          moduleResolution: 'bundler',
          moduleDetection: 'force',
          strict: true,
          erasableSyntaxOnly: true,
          noEmit: true,
          skipLibCheck: true,
          typeRoots: [path.resolve('node_modules/@types')],
          types: ['node'],
        },
        include: ['**/*.ts'],
      },
      null,
      2,
    ),
  );
  return { samples, skipped };
}

async function collectLessons() {
  const lessons: { slug: string; blocks: CodeVariant[][] }[] = [];
  for (const track of TRACKS.filter((t) => CHECKED_TRACKS.includes(t.id))) {
    for (const module of track.modules) {
      for (const meta of module.lessons) {
        if (ONLY && !ONLY.includes(meta.slug)) continue;
        const content = (await meta.load()).default;
        const blocks: CodeVariant[][] = [];
        for (const b of content.blocks) {
          if (b.kind !== 'code') continue;
          blocks.push([{ language: b.language, code: b.code, filename: b.filename }, ...(b.alternatives ?? [])]);
        }
        lessons.push({ slug: meta.slug, blocks });
      }
    }
  }
  return lessons;
}

function locate(samples: Sample[], file: string, line: number): string | null {
  const resolved = path.resolve(SAMPLES_DIR, file).toLowerCase();
  const sample = samples.find((s) => path.resolve(s.file).toLowerCase() === resolved);
  // Companion files hold classes from later blocks; their errors belong to those blocks.
  if (!sample) return /Later\.java$/.test(file) ? null : `${file}:${line}`;
  // Errors inside carried-over context are reported for the block that declared them.
  if (line < sample.firstLine) return null;
  const name = sample.language === 'java' ? 'Java' : 'TypeScript';
  return `${sample.slug} code block ${sample.block} (${name}), line ${line - sample.firstLine + 1}`;
}

/**
 * Compile-only stand-ins for the parts of JUnit 5 (Jupiter) that lessons use, so
 * a test class with its real imports can be checked. Signatures follow the
 * JUnit 5 API; the bodies are minimal and these are never shipped or run as JUnit.
 */
const JUNIT_STUBS: Record<string, string> = {
  'org/junit/jupiter/api/Test.java': `package org.junit.jupiter.api;
import java.lang.annotation.*;
@Target(ElementType.METHOD) @Retention(RetentionPolicy.RUNTIME) public @interface Test {}`,
  'org/junit/jupiter/api/BeforeEach.java': `package org.junit.jupiter.api;
import java.lang.annotation.*;
@Target(ElementType.METHOD) @Retention(RetentionPolicy.RUNTIME) public @interface BeforeEach {}`,
  'org/junit/jupiter/api/AfterEach.java': `package org.junit.jupiter.api;
import java.lang.annotation.*;
@Target(ElementType.METHOD) @Retention(RetentionPolicy.RUNTIME) public @interface AfterEach {}`,
  'org/junit/jupiter/api/DisplayName.java': `package org.junit.jupiter.api;
import java.lang.annotation.*;
@Target({ElementType.TYPE, ElementType.METHOD}) @Retention(RetentionPolicy.RUNTIME) public @interface DisplayName { String value(); }`,
  'org/junit/jupiter/api/function/Executable.java': `package org.junit.jupiter.api.function;
@FunctionalInterface public interface Executable { void execute() throws Throwable; }`,
  'org/junit/jupiter/api/Assertions.java': `package org.junit.jupiter.api;
import org.junit.jupiter.api.function.Executable;
public class Assertions {
  public static void assertEquals(Object expected, Object actual) { if (!java.util.Objects.equals(expected, actual)) throw new AssertionError(); }
  public static void assertEquals(Object expected, Object actual, String message) { if (!java.util.Objects.equals(expected, actual)) throw new AssertionError(message); }
  public static void assertEquals(long expected, long actual) { if (expected != actual) throw new AssertionError(); }
  public static void assertEquals(long expected, long actual, String message) { if (expected != actual) throw new AssertionError(message); }
  public static void assertEquals(double expected, double actual, double delta) { if (Math.abs(expected - actual) > delta) throw new AssertionError(); }
  public static void assertNotEquals(Object unexpected, Object actual) { if (java.util.Objects.equals(unexpected, actual)) throw new AssertionError(); }
  public static void assertTrue(boolean condition) { if (!condition) throw new AssertionError(); }
  public static void assertTrue(boolean condition, String message) { if (!condition) throw new AssertionError(message); }
  public static void assertFalse(boolean condition) { if (condition) throw new AssertionError(); }
  public static void assertFalse(boolean condition, String message) { if (condition) throw new AssertionError(message); }
  public static void assertNull(Object actual) { if (actual != null) throw new AssertionError(); }
  public static void assertNotNull(Object actual) { if (actual == null) throw new AssertionError(); }
  public static void assertSame(Object expected, Object actual) { if (expected != actual) throw new AssertionError(); }
  public static void fail(String message) { throw new AssertionError(message); }
  public static <T extends Throwable> T assertThrows(Class<T> expectedType, Executable executable) {
    try { executable.execute(); } catch (Throwable t) { if (expectedType.isInstance(t)) return expectedType.cast(t); throw new AssertionError(t); }
    throw new AssertionError("nothing thrown");
  }
  public static void assertDoesNotThrow(Executable executable) { try { executable.execute(); } catch (Throwable t) { throw new AssertionError(t); } }
}`,
};

function writeJUnitStubs(): string[] {
  return Object.entries(JUNIT_STUBS).map(([rel, source]) => {
    const file = path.join(SAMPLES_DIR, 'stubs', rel);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, `${source}\n`);
    return file;
  });
}

const javacAvailable =spawnSync('javac', ['-version'], { encoding: 'utf8' }).status === 0;

describe('code samples', () => {
  it('compile (Java with javac --release 21, TypeScript with tsc --strict)', { timeout: 300_000 }, async () => {
    const { samples, skipped } = writeSamples(await collectLessons());
    if (skipped.length) console.info(`Code samples not compiled (members shown on their own):\n  ${skipped.join('\n  ')}`);
    const problems: string[] = [];

    if (samples.some((s) => s.language === 'ts')) {
      let output = '';
      try {
        execFileSync(process.execPath, [path.resolve('node_modules/typescript/bin/tsc'), '-p', SAMPLES_DIR, '--pretty', 'false'], {
          encoding: 'utf8',
          stdio: 'pipe',
        });
      } catch (error) {
        const e = error as { stdout?: string; stderr?: string };
        output = `${e.stdout ?? ''}${e.stderr ?? ''}`;
      }
      for (const line of output.split('\n')) {
        const m = /^(.+?\.ts)\((\d+),(\d+)\): error (TS\d+): (.*)$/.exec(line.trim());
        if (!m) {
          if (line.trim()) problems.push(line.trim());
          continue;
        }
        const where = locate(samples, m[1]!, Number(m[2]));
        if (where) problems.push(`${where}: ${m[4]} ${m[5]}`);
      }
    }

    const javaFiles = samples
      .filter((s) => s.language === 'java')
      .flatMap((s) => [s.file, s.file.replace(/\.java$/, 'Later.java')].filter((f) => fs.existsSync(f)));
    if (javaFiles.length && !javacAvailable) {
      console.warn('javac not found: Java code samples were not compiled. Install a JDK (21 or newer) to check them.');
    } else if (javaFiles.length) {
      const argsFile = path.join(SAMPLES_DIR, 'javac-files.txt');
      fs.writeFileSync(argsFile, [...javaFiles, ...writeJUnitStubs()].map((f) => `"${f.replace(/\\/g, '/')}"`).join('\n'));
      const result = spawnSync(
        'javac',
        ['--release', '21', '-nowarn', '-Xlint:none', '-Xmaxerrs', '500', '-encoding', 'UTF-8', '-d', path.join(SAMPLES_DIR, 'classes'), `@${argsFile}`],
        { encoding: 'utf8' },
      );
      const output = `${result.stdout}${result.stderr}`;
      for (const line of output.split('\n')) {
        const m = /^(.+?\.java):(\d+): error: (.*)$/.exec(line.trim());
        if (!m) continue;
        const where = locate(samples, m[1]!, Number(m[2]));
        if (where) problems.push(`${where}: ${m[3]}`);
      }
      // A failure with no error line at all (javac itself failed) is reported as is.
      if (result.status !== 0 && !/\.java:\d+: error:/.test(output)) problems.push(output.trim());
    }

    expect(problems).toEqual([]);
  });
});

describe('splitTopLevel', () => {
  it('splits declarations and keeps bodies and comments together', () => {
    const chunks = splitTopLevel(
      ['// A spot.', 'class Spot {', '  park(): void {}', '}', '', 'type Size = "s" | "m";', 'const spot = new Spot();', 'spot.park();'].join('\n'),
    );
    expect(chunks.map((c) => c.name)).toEqual(['Spot', 'Size', 'spot', null]);
    expect(chunks[0]!.text).toContain('// A spot.');
    expect(chunks[0]!.text).toContain('park(): void {}');
  });

  it('keeps multi-line union types in one statement', () => {
    const chunks = splitTopLevel(['type Event =', "  | 'a'", "  | 'b';", 'interface X {}'].join('\n'));
    expect(chunks.map((c) => c.name)).toEqual(['Event', 'X']);
  });

  it('keeps an initializer that starts on the next line', () => {
    const chunks = splitTopLevel(['const limit =', '  10 * 60;', 'const other = 1;'].join('\n'));
    expect(chunks.map((c) => c.name)).toEqual(['limit', 'other']);
  });

  it('reads Java types with modifiers and annotations', () => {
    const chunks = splitTopLevel(
      ['import java.util.List;', '', '@FunctionalInterface', 'public interface Rule {', '  boolean test(int x);', '}', 'public final class Lot {}', 'record Spot(int id) {}'].join('\n'),
      'java',
    );
    expect(chunks.map((c) => c.name)).toEqual([null, 'Rule', 'Lot', 'Spot']);
    expect(chunks[1]!.text).toContain('@FunctionalInterface');
  });

  it('recognizes members shown on their own', () => {
    expect(looksLikeMembers(splitTopLevel('public Ticket park(Car car) {\n  return null;\n}', 'java'), 'java')).toBe(true);
    expect(looksLikeMembers(splitTopLevel('Lot lot = new Lot();\nlot.park(car);', 'java'), 'java')).toBe(false);
    expect(looksLikeMembers(splitTopLevel('park(car: Car): Ticket {\n  return t;\n}', 'ts'), 'ts')).toBe(true);
    expect(looksLikeMembers(splitTopLevel('const lot = new Lot();\nlot.park(car);', 'ts'), 'ts')).toBe(false);
  });
});

describe('parentsFirst', () => {
  it('moves a parent class before the classes that extend it', () => {
    const order = parentsFirst(['class Csv extends Base {}', 'interface Shape {}', 'abstract class Base {}', 'class Json extends Base {}']);
    expect(order).toEqual(['abstract class Base {}', 'class Csv extends Base {}', 'interface Shape {}', 'class Json extends Base {}']);
  });
});
