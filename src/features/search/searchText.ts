/**
 * Text rules shared by the runtime search (searchIndex.ts) and the index
 * generator (searchExtras.test.ts), so both read words the same way.
 */

/** Common words that carry no meaning for search. */
const STOP_WORDS = new Set(
  'a an and are as at be but by can do does for from has have how i if in into is it its of on or so than that the their them then there these they this to was we what when where which while who why will with you your not no all any each more most other some such only own same too very just also may might must should would could our out up down over under again'.split(
    ' ',
  ),
);

/** The meaningful lowercase words of a text: "Pub/Sub and Kafka" -> pub, sub, kafka. */
export function tokens(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/[\s-]+/)
    .filter((w) => w.length > 1 && !STOP_WORDS.has(w));
}

/**
 * The part of a word that its other forms share: "caching" and "cache" both
 * give "cach", "balancers" gives "balanc". Words under four letters are left
 * whole, and a stem keeps at least four letters (five after "-er", so
 * "server" does not become "serv" and match "service").
 */
export function stemOf(word: string): string {
  if (word.length < 4) return word;
  let stem = word;
  const suffix = /(?:ings|ing|ers|er|ies|es|ed|s)$/.exec(word)?.[0];
  const minimum = suffix?.startsWith('er') ? 5 : 4;
  if (suffix && word.length - suffix.length >= minimum && !(suffix === 's' && /[sui]s$/.test(word))) {
    stem = word.slice(0, -suffix.length);
  } else if (word.length >= 8) {
    // "consistent" and "consistency" share "consisten(t)".
    stem = word.slice(0, -2);
  }
  if (stem.length > 4 && stem.endsWith('e')) stem = stem.slice(0, -1);
  return stem;
}

/**
 * Abbreviations and short names, with the phrases they stand for. A query
 * word found here also matches a lesson where every word of one of its
 * phrases appears in the same field ("solid" finds the five principle
 * lessons). The generator also adds the abbreviation to the body words of any
 * lesson whose prose spells a phrase out, so "gc" finds a lesson that talks
 * about a "garbage-collection pause".
 */
export const ALIASES: Readonly<Record<string, readonly string[]>> = {
  k8s: ['kubernetes'],
  kube: ['kubernetes'],
  solid: ['single responsibility', 'open closed', 'liskov substitution', 'interface segregation', 'dependency inversion'],
  lb: ['load balancer'],
  db: ['database'],
  mq: ['message queue'],
  gc: ['garbage collection', 'garbage collector'],
  ci: ['continuous integration'],
  cd: ['continuous delivery', 'continuous deployment'],
  cicd: ['ci cd', 'continuous delivery'],
  dry: ['repeat yourself'],
  kiss: ['keep it simple'],
  yagni: ['gonna need it'],
  oop: ['object oriented'],
  ood: ['object oriented design'],
  lld: ['low level design'],
  hld: ['high level design', 'system design'],
  cdn: ['content delivery network'],
  vm: ['virtual machine'],
  llm: ['large language model'],
  rag: ['retrieval augmented'],
  rpc: ['grpc', 'remote procedure call'],
  ws: ['websocket'],
  ttl: ['time to live'],
  sla: ['service level'],
  slo: ['service level'],
  sli: ['service level'],
  ha: ['high availability'],
  ssl: ['tls'],
  authn: ['authentication'],
  authz: ['authorization'],
  pubsub: ['pub sub'],
  di: ['dependency injection'],
  ioc: ['inversion of control', 'dependency injection'],
  gof: ['design patterns', 'gang of four'],
  fsm: ['state machine'],
  ddd: ['domain driven'],
  '2pc': ['two phase commit'],
  oidc: ['openid connect'],
  s3: ['object storage'],
  hpa: ['autoscaling', 'horizontal pod autoscaler'],
  pvc: ['persistent volume'],
  qps: ['queries per second', 'requests per second'],
  rps: ['requests per second'],
  wal: ['write ahead log'],
  sse: ['server sent events'],
  crdt: ['conflict free replicated'],
  ot: ['operational transform'],
};
