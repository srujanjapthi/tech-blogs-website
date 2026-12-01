import { useSyncExternalStore } from 'react';

/**
 * The reader's preferred programming language for code blocks that come in
 * several languages (Java and TypeScript in Low-Level Design). Picking a tab
 * in one block switches every block on the site, and the choice is remembered
 * per browser.
 */

const STORAGE_KEY = 'bp:code-language';

function read(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

let current: string | null = typeof window === 'undefined' ? null : read();
const listeners = new Set<() => void>();

export function setCodeLanguage(language: string): void {
  current = language;
  try {
    window.localStorage.setItem(STORAGE_KEY, language);
  } catch {
    /* storage unavailable: the choice lasts for this visit only */
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** The preferred language, or null when the reader has not picked one yet. */
export function useCodeLanguage(): string | null {
  return useSyncExternalStore(subscribe, () => current, () => null);
}

const DISPLAY_NAMES: Record<string, string> = {
  java: 'Java',
  ts: 'TypeScript',
  typescript: 'TypeScript',
  tsx: 'TSX',
  js: 'JavaScript',
  javascript: 'JavaScript',
  python: 'Python',
  py: 'Python',
  go: 'Go',
  bash: 'Bash',
  sh: 'Shell',
  shell: 'Shell',
  console: 'Terminal',
  dockerfile: 'Dockerfile',
  yaml: 'YAML',
  yml: 'YAML',
  json: 'JSON',
  sql: 'SQL',
  http: 'HTTP',
  nginx: 'Nginx',
  hcl: 'HCL',
  lua: 'Lua',
  protobuf: 'Protobuf',
  graphql: 'GraphQL',
  redis: 'Redis',
  ini: 'INI',
  toml: 'TOML',
  html: 'HTML',
  dns: 'DNS',
  text: 'Text',
};

/** The name a reader expects to see for a language id ("ts" shows as "TypeScript"). */
export function languageName(language: string): string {
  return DISPLAY_NAMES[language.toLowerCase()] ?? language;
}

/** Languages that count as the same choice for the shared preference. */
export function sameLanguage(a: string, b: string): boolean {
  const norm = (l: string) => languageName(l).toLowerCase();
  return norm(a) === norm(b);
}
