import { describe, expect, it } from 'vitest';
import { guessLanguage, highlight, type TokenType } from './highlight';

/** The text of every token of one type, in order. */
const of = (code: string, language: string, type: TokenType) =>
  highlight(code, language)
    .filter((t) => t.type === type)
    .map((t) => t.text.trim());

describe('highlight', () => {
  it('never changes the text', () => {
    const samples: [string, string][] = [
      ['docker run -d -p 8080:80 --name web nginx:1.27 # start it', 'bash'],
      ['FROM node:22-slim AS build\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci', 'dockerfile'],
      ['apiVersion: apps/v1\nkind: Deployment\nspec:\n  replicas: 3 # three copies\n  template:\n    - name: "web"', 'yaml'],
      ['{"name": "web", "replicas": 3, "ready": true, "tags": null}', 'json'],
      ['const id = await createId("x"); // comment', 'ts'],
      ["SELECT id FROM users WHERE email = 'a@b.c';", 'sql'],
      ['GET /orders/9001 HTTP/1.1\nHost: shop.example.com\n\n{"a": 1}', 'http'],
      ['anything at all', 'text'],
    ];
    for (const [code, language] of samples) {
      expect(highlight(code, language).map((t) => t.text).join('')).toBe(code);
    }
  });

  it('colours shell commands, flags, strings and comments', () => {
    const code = 'docker run -d --name web "nginx" # start';
    expect(of(code, 'bash', 'function')).toEqual(['docker']);
    expect(of(code, 'bash', 'attribute')).toEqual(['-d', '--name']);
    expect(of(code, 'bash', 'string')).toEqual(['"nginx"']);
    expect(of(code, 'bash', 'comment')).toEqual(['# start']);
  });

  it('treats lines without a "$ " prompt as output in a shell session', () => {
    const code = '$ kubectl get pods\nNAME      READY   STATUS\nweb-1     1/1     Running';
    expect(of(code, 'bash', 'function')).toEqual(['kubectl']);
    expect(of(code, 'bash', 'meta')).toEqual(['$']);
    expect(highlight(code, 'bash').some((t) => t.type !== 'plain' && t.text.includes('Running'))).toBe(false);
  });

  it('colours Dockerfile instructions and stage names', () => {
    const code = 'FROM node:22 AS build\nRUN npm ci --omit=dev';
    expect(of(code, 'dockerfile', 'keyword')).toEqual(['FROM', 'AS', 'RUN']);
    expect(of(code, 'dockerfile', 'attribute')).toEqual(['--omit=dev']);
  });

  it('colours YAML keys, numbers, booleans and comments', () => {
    const code = 'spec:\n  replicas: 3\n  paused: false # not paused\n  - name: web';
    expect(of(code, 'yaml', 'property')).toEqual(['spec', 'replicas', 'paused', 'name']);
    expect(of(code, 'yaml', 'number')).toEqual(['3']);
    expect(of(code, 'yaml', 'keyword')).toEqual(['false']);
    expect(of(code, 'yaml', 'comment')).toEqual(['# not paused']);
  });

  it('colours JSON keys separately from string values', () => {
    const code = '{"name": "web"}';
    expect(of(code, 'json', 'property')).toEqual(['"name"']);
    expect(of(code, 'json', 'string')).toEqual(['"web"']);
  });

  it('colours HTTP methods, versions, status codes and header names', () => {
    expect(of('POST /login HTTP/1.1\nHost: a.example', 'http', 'keyword')).toEqual(['POST']);
    expect(of('HTTP/1.1 201 Created\nLocation: /x', 'http', 'number')).toEqual(['201']);
    expect(of('HTTP/1.1 201 Created\nLocation: /x', 'http', 'property')).toEqual(['Location']);
  });

  it('leaves unknown languages as plain text', () => {
    expect(highlight('x = 1', 'text')).toEqual([{ type: 'plain', text: 'x = 1' }]);
  });
});

describe('guessLanguage', () => {
  it('recognises clear cases only', () => {
    expect(guessLanguage('HTTP request', 'GET / HTTP/1.1\nHost: a')).toBe('http');
    expect(guessLanguage('Response', 'HTTP/1.1 200 OK')).toBe('http');
    expect(guessLanguage('Query', 'SELECT * FROM t')).toBe('sql');
    expect(guessLanguage('Body', '{"a": 1}')).toBe('json');
    expect(guessLanguage('Manifest', 'apiVersion: v1\nkind: Pod')).toBe('yaml');
    expect(guessLanguage('Terminal', '$ docker ps')).toBe('bash');
    expect(guessLanguage('Redis', 'SET session:abc 42')).toBe('text');
    expect(guessLanguage('Body', '{not json')).toBe('text');
  });
});

describe('numbers in shell and Dockerfiles', () => {
  it('colours standalone numbers only', () => {
    expect(of('FROM node:22-slim\nEXPOSE 3000', 'dockerfile', 'number')).toEqual(['3000']);
    expect(of('docker run -p 8080:80 --cpus 1.5 nginx:1.27', 'bash', 'number')).toEqual(['1.5']);
  });
});

describe('Java and TypeScript', () => {
  const java = [
    '@Override',
    'public final class ParkingLot implements Lot<Car> {',
    '    private static final int MAX_FLOORS = 10;',
    '    private final List<Floor> floors = new ArrayList<>();',
    '    /** Parks a car. */',
    '    public Ticket park(Car car) {',
    '        char c = \'x\';',
    '        long id = 42L;',
    '        return this.floors.get(0).assign(car, "A1");',
    '    }',
    '}',
  ].join('\n');

  it('colours Java keywords, types, constants, methods, members and annotations', () => {
    expect(of(java, 'java', 'keyword')).toEqual(
      expect.arrayContaining(['public', 'final', 'class', 'implements', 'private', 'static', 'int', 'new', 'char', 'long', 'return', 'this']),
    );
    expect(of(java, 'java', 'type')).toEqual(['ParkingLot', 'Lot', 'Car', 'List', 'Floor', 'ArrayList', 'Ticket', 'Car']);
    expect(of(java, 'java', 'variable')).toEqual(['MAX_FLOORS']);
    expect(of(java, 'java', 'function')).toEqual(['@Override', 'park', 'get', 'assign']);
    expect(of(java, 'java', 'property')).toEqual(['floors']);
    expect(of(java, 'java', 'number')).toEqual(['10', '42L', '0']);
    expect(of(java, 'java', 'string')).toEqual(["'x'", '"A1"']);
    expect(of(java, 'java', 'comment')).toEqual(['/** Parks a car. */']);
  });

  it('colours TypeScript types, private fields and generic calls', () => {
    const ts = 'class Wallet {\n  #balance: number = 0;\n  load<T>(key: string): Map<string, T> { return new Map(); }\n}';
    expect(of(ts, 'ts', 'type')).toEqual(['Wallet', 'number', 'T', 'string', 'Map', 'string', 'T', 'Map']);
    expect(of(ts, 'ts', 'property')).toEqual(['#balance']);
    expect(of(ts, 'ts', 'function')).toEqual(['load']);
  });
});

describe('Java imports', () => {
  it('leaves package paths plain', () => {
    const code = 'import java.util.List;\nimport static java.lang.Math.max;';
    expect(of(code, 'java', 'keyword')).toEqual(['import', 'import', 'static']);
    expect(of(code, 'java', 'type')).toEqual([]);
    expect(of(code, 'java', 'property')).toEqual([]);
  });
});
