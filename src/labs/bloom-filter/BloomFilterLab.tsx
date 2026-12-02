import { useId, useRef, useState, type FormEvent } from 'react';
import { useInView, usePrefersReducedMotion } from '@/lib/hooks';
import {
  ButtonRow,
  LabButton,
  LabFrame,
  Missions,
  Narration,
  StableHeight,
  SimCanvas,
  Slider,
  Stat,
  StatRow,
  createRandom,
  labStyles,
  useSimulationClock,
  type Mission,
  type StatTone,
} from '../kit';
import {
  ADD_PRESETS,
  BITS_STEP,
  BloomFilter,
  CHECK_PRESETS,
  MAX_BITS,
  MAX_K,
  MAX_WORD_LENGTH,
  MIN_BITS,
  MIN_K,
  MISSION_TEXT,
  PROBE_WORDS,
  bestIntegerK,
  isBestK,
  isUnderFive,
  normalizeWord,
  optimalK,
  pickRandomWords,
  theoreticalFpRate,
  type AddResult,
  type CheckResult,
  type MissionId,
} from './bloomModel';
import styles from './BloomFilterLab.module.css';

const WIDTH = 640;
const COLS = 12;
const CELL = 40;
const CELL_GAP = 6;
const ROW_H = 58;
const GRID_TOP = 92;
const GRID_LEFT = (WIDTH - (COLS * (CELL + CELL_GAP) - CELL_GAP)) / 2;
const CHIP_Y = 44;
const CHIP_W = 104;
const CHIP_H = 26;
const REVEAL_MS = 420;
const FILL_COUNT = 5;
const DEFAULT_M = 32;
const DEFAULT_K = 3;
const RANDOM_SEED = 7;

type Op =
  | { kind: 'add'; result: AddResult; revealed: number; elapsed: number }
  | { kind: 'check'; result: CheckResult; revealed: number; elapsed: number };

type Note = { kind: 'fill'; words: string[] } | { kind: 'rebuild' } | { kind: 'invalid'; reason: string };

export default function BloomFilterLab() {
  const filterRef = useRef<BloomFilter>(null);
  if (!filterRef.current) filterRef.current = new BloomFilter(DEFAULT_M, DEFAULT_K);
  const filter = filterRef.current;

  const [, setVersion] = useState(0);
  const [text, setText] = useState('');
  const [inputError, setInputError] = useState<string | null>(null);
  const [op, setOp] = useState<Op | null>(null);
  const [note, setNote] = useState<Note | null>(null);
  const [kTouched, setKTouched] = useState(false);
  const [done, setDone] = useState<ReadonlySet<MissionId>>(new Set());
  const randomRef = useRef(createRandom(RANDOM_SEED));
  const rootRef = useRef<HTMLDivElement>(null);
  const inView = useInView(rootRef, 0.2);
  const reducedMotion = usePrefersReducedMotion();
  const inputId = useId();
  const errorId = useId();

  const refresh = () => setVersion((v) => v + 1);
  const complete = (ids: MissionId[]) => {
    if (ids.length === 0) return;
    setDone((prev) => (ids.every((id) => prev.has(id)) ? prev : new Set([...prev, ...ids])));
  };

  /** Missions that depend on the filter's shape and contents. */
  const checkShapeMissions = (f: BloomFilter, touched: boolean) => {
    const ids: MissionId[] = [];
    if (touched && isBestK(f)) ids.push('best-k');
    if (isUnderFive(f)) ids.push('under-five');
    complete(ids);
  };

  /** Called once every hash position of an operation has been revealed. */
  const finishOp = (finished: Op) => {
    if (finished.kind === 'check') {
      const ids: MissionId[] = [];
      if (finished.result.verdict === 'definitely-not') ids.push('definitely-not');
      if (finished.result.falsePositive) ids.push('false-positive');
      complete(ids);
    } else {
      checkShapeMissions(filter, kTouched);
    }
  };

  const start = (next: Op) => {
    setNote(null);
    // A new word cut the previous animation short: still credit what that operation showed.
    if (op && op.revealed < op.result.positions.length) finishOp(op);
    if (reducedMotion) {
      const instant = { ...next, revealed: filter.k };
      setOp(instant);
      finishOp(instant);
    } else {
      setOp(next);
    }
    refresh();
  };

  const addWord = (word: string) => start({ kind: 'add', result: filter.add(word), revealed: 0, elapsed: 0 });
  const checkWord = (word: string) => start({ kind: 'check', result: filter.check(word), revealed: 0, elapsed: 0 });

  const submit = (action: 'add' | 'check') => {
    const parsed = normalizeWord(text);
    if (!parsed.ok) {
      setInputError(parsed.reason);
      return;
    }
    setInputError(null);
    if (action === 'add') addWord(parsed.word);
    else checkWord(parsed.word);
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    submit('add');
  };

  const fill = () => {
    const words = pickRandomWords(filter, FILL_COUNT, randomRef.current);
    words.forEach((w) => filter.add(w));
    setOp(null);
    setNote({ kind: 'fill', words });
    checkShapeMissions(filter, kTouched);
    refresh();
  };

  const rebuild = (m: number, k: number, touched: boolean) => {
    const next = BloomFilter.rebuild(filter, m, k);
    filterRef.current = next;
    setOp(null);
    setNote(filter.n > 0 ? { kind: 'rebuild' } : null);
    checkShapeMissions(next, touched);
    refresh();
  };

  const changeM = (m: number) => rebuild(m, filter.k, kTouched);
  const changeK = (k: number) => {
    setKTouched(true);
    rebuild(filter.m, k, true);
  };

  const reset = () => {
    filterRef.current = new BloomFilter(DEFAULT_M, DEFAULT_K);
    randomRef.current = createRandom(RANDOM_SEED);
    setText('');
    setInputError(null);
    setOp(null);
    setNote(null);
    setKTouched(false);
    setDone(new Set());
    refresh();
  };

  useSimulationClock((dt) => {
    if (!op || op.revealed >= op.result.positions.length) return;
    let elapsed = op.elapsed + dt;
    let revealed = op.revealed;
    while (elapsed >= REVEAL_MS && revealed < op.result.positions.length) {
      elapsed -= REVEAL_MS;
      revealed++;
    }
    const next = { ...op, revealed, elapsed } as Op;
    setOp(next);
    if (revealed >= op.result.positions.length) finishOp(next);
  }, inView && Boolean(op));

  const positions = op?.result.positions ?? [];
  const revealedPositions = op ? positions.slice(0, op.revealed) : [];
  const opDone = op !== null && op.revealed >= positions.length;
  // During an add, bits this word turns on stay at 0 until their hash is revealed.
  const hiddenNew = op?.kind === 'add' ? op.result.newlySet.filter((p) => !revealedPositions.includes(p)) : [];
  const rows = Math.ceil(filter.m / COLS);
  const height = GRID_TOP + rows * ROW_H + 8;

  const highlightFor = (index: number): 'add' | 'hit' | 'miss' | undefined => {
    if (!op || !revealedPositions.includes(index)) return undefined;
    if (op.kind === 'add') return 'add';
    return filter.bits[index] === 1 ? 'hit' : 'miss';
  };

  const verdict = op && opDone ? verdictFor(op) : null;

  const stage = (
    <SimCanvas width={WIDTH} height={height} label={`A Bloom filter with ${filter.m} bits and ${filter.k} hash functions`}>
      <text className={labStyles.svgMono} x={GRID_LEFT} y={22}>
        {op ? `${op.kind}("${op.result.word}")` : `${filter.m} bits · ${filter.k} hash function${filter.k === 1 ? '' : 's'}`}
      </text>
      {verdict && (
        <text className={styles.verdict} data-tone={verdict.tone} x={WIDTH - GRID_LEFT} y={22} textAnchor="end">
          {verdict.label}
        </text>
      )}

      {op &&
        positions.map((p, i) => {
          const shown = i < op.revealed;
          const x = chipX(i, positions.length);
          const tone = !shown ? 'pending' : op.kind === 'add' ? 'add' : filter.bits[p] === 1 ? 'hit' : 'miss';
          const label = !shown ? `h${i + 1} → ?` : op.kind === 'add' ? `h${i + 1} → bit ${p}` : `bit ${p} = ${filter.bits[p]}`;
          return (
            <g key={i} transform={`translate(${x} ${CHIP_Y})`}>
              <rect className={styles.chip} data-tone={tone} width={CHIP_W} height={CHIP_H} rx={6} />
              <text className={styles.chipText} x={CHIP_W / 2} y={17} textAnchor="middle">
                {label}
              </text>
            </g>
          );
        })}

      {Array.from({ length: filter.m }, (_, i) => {
        const col = i % COLS;
        const row = Math.floor(i / COLS);
        const x = GRID_LEFT + col * (CELL + CELL_GAP);
        const y = GRID_TOP + row * ROW_H;
        const bit = hiddenNew.includes(i) ? 0 : (filter.bits[i] ?? 0);
        return (
          <g key={i} transform={`translate(${x} ${y})`}>
            <rect className={styles.cell} data-bit={bit} data-hl={highlightFor(i)} width={CELL} height={CELL} rx={5} />
            <text className={styles.bitValue} data-bit={bit} x={CELL / 2} y={25} textAnchor="middle">
              {bit}
            </text>
            <text className={styles.bitIndex} x={CELL / 2} y={CELL + 11} textAnchor="middle">
              {i}
            </text>
          </g>
        );
      })}
    </SimCanvas>
  );

  const controls = (
    <>
      <form className={styles.entry} onSubmit={onSubmit}>
        <label className={labStyles.controlLabel} htmlFor={inputId}>
          Word
        </label>
        <input
          id={inputId}
          className={styles.input}
          type="text"
          value={text}
          maxLength={MAX_WORD_LENGTH}
          autoComplete="off"
          spellCheck={false}
          placeholder="e.g. papaya"
          aria-invalid={inputError ? true : undefined}
          aria-describedby={inputError ? errorId : undefined}
          onChange={(e) => {
            setText(e.target.value);
            if (inputError) setInputError(null);
          }}
        />
        {inputError && (
          <span id={errorId} className={styles.error} role="alert">
            {inputError}
          </span>
        )}
        <ButtonRow>
          <LabButton variant="primary" onClick={() => submit('add')}>
            Add
          </LabButton>
          <LabButton onClick={() => submit('check')}>Check</LabButton>
        </ButtonRow>
      </form>

      <div className={styles.presetGroup}>
        <span className={labStyles.controlLabel}>Quick add</span>
        <div className={styles.presetGrid}>
          {ADD_PRESETS.map((w) => (
            <button key={w} type="button" className={styles.preset} data-added={filter.has(w)} onClick={() => addWord(w)} aria-label={`Add ${w}`}>
              {w}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.presetGroup}>
        <span className={labStyles.controlLabel}>Quick check (never added unless you add them)</span>
        <div className={styles.presetGrid}>
          {CHECK_PRESETS.map((w) => (
            <button key={w} type="button" className={styles.preset} data-added={filter.has(w)} onClick={() => checkWord(w)} aria-label={`Check ${w}`}>
              {w}
            </button>
          ))}
        </div>
      </div>

      <LabButton onClick={fill}>Add {FILL_COUNT} random words</LabButton>

      <Slider label="Bits (m)" value={filter.m} min={MIN_BITS} max={MAX_BITS} step={BITS_STEP} onChange={changeM} />
      <Slider label="Hash functions (k)" value={filter.k} min={MIN_K} max={MAX_K} onChange={changeK} />
    </>
  );

  const n = filter.n;
  const theory = theoreticalFpRate(filter.m, filter.k, n);
  const observed = filter.observedFpRate();
  const kStar = optimalK(filter.m, n);
  const narration = describe(op, opDone, note, filter);

  const readout = (
    <>
      <StatRow>
        <Stat label="Items added (n)" value={String(n)} />
        <Stat label="Bits set" value={`${filter.bitsSet} / ${filter.m}`} hint={`${Math.round((filter.bitsSet / filter.m) * 100)}% of the array`} />
        <Stat label="Theoretical FP" value={formatRate(theory)} tone={rateTone(theory, n)} hint="(1 − e^(−kn/m))^k" />
        <Stat label="Observed FP" value={formatRate(observed)} tone={rateTone(observed, n)} hint={`${PROBE_WORDS.length} never-added test words`} />
        <Stat
          label="Best k here"
          value={n === 0 ? '—' : String(bestIntegerK(filter.m, n))}
          hint={n === 0 ? 'add words first' : `(m/n)·ln 2 ≈ ${kStar.toFixed(1)}${kStar > MAX_K ? `, capped at ${MAX_K}` : ''}`}
        />
      </StatRow>
      <StableHeight>
        <div className={styles.words}>
          <span className={styles.wordsTitle}>Words added ({n})</span>
          {n === 0 ? (
            <span className={styles.empty}>None yet. The filter only stores bits; this list is here so you can tell real answers from false positives.</span>
          ) : (
            <ul className={styles.wordList}>
              {filter.added.map((w) => (
                <li key={w}>{w}</li>
              ))}
            </ul>
          )}
        </div>
      </StableHeight>
      <Missions missions={(Object.keys(MISSION_TEXT) as MissionId[]).map<Mission>((id) => ({ id, text: MISSION_TEXT[id], done: done.has(id) }))} />
    </>
  );

  return (
    <div ref={rootRef}>
      <LabFrame
        title="Bloom Filter Explorer"
        goal="Add words to a tiny bit array, then check others. See why the answer is either definitely not or probably yes, and how size and hash count change the error rate."
        stage={stage}
        controls={controls}
        narration={<Narration tone={narration.tone}>{narration.text}</Narration>}
        readout={readout}
        onReset={reset}
      />
    </div>
  );
}

function chipX(index: number, count: number): number {
  const gap = 8;
  const total = count * CHIP_W + (count - 1) * gap;
  return (WIDTH - total) / 2 + index * (CHIP_W + gap);
}

function verdictFor(op: Op): { label: string; tone: StatTone } {
  if (op.kind === 'add') return { label: op.result.alreadyAdded ? 'already added' : 'added', tone: 'neutral' };
  if (op.result.verdict === 'definitely-not') return { label: 'definitely not present', tone: 'ok' };
  if (op.result.falsePositive) return { label: 'false positive', tone: 'error' };
  return { label: 'probably present', tone: 'warn' };
}

function listBits(positions: readonly number[]): string {
  const unique = [...new Set(positions)];
  const parts = unique.map(String);
  if (parts.length === 1) return `bit ${parts[0]}`;
  return `bits ${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}`;
}

function formatRate(rate: number): string {
  if (rate === 0) return '0%';
  if (rate < 0.001) return '<0.1%';
  return `${(rate * 100).toFixed(rate < 0.1 ? 1 : 0)}%`;
}

function rateTone(rate: number, n: number): StatTone {
  if (n === 0) return 'neutral';
  return rate < 0.05 ? 'ok' : rate < 0.2 ? 'warn' : 'error';
}

function describe(op: Op | null, opDone: boolean, note: Note | null, filter: BloomFilter): { text: string; tone: StatTone } {
  if (note?.kind === 'fill') {
    if (note.words.length === 0) return { text: 'The random word pool is used up. Reset to start again.', tone: 'neutral' };
    return {
      text: `Added ${note.words.length} random words (${note.words.join(', ')}). ${filter.bitsSet} of ${filter.m} bits are now 1, so a word that was never added is more likely to land only on 1s.`,
      tone: 'neutral',
    };
  }
  if (note?.kind === 'rebuild') {
    return {
      text: `Rebuilt the filter with ${filter.m} bits and ${filter.k} hash function${filter.k === 1 ? '' : 's'} by re-inserting all ${filter.n} words. A real Bloom filter cannot change its size or k in place: you rebuild it from the original data.`,
      tone: 'neutral',
    };
  }
  if (!op) {
    return {
      text: 'Add a word: the filter runs it through k hash functions and sets those k bits to 1. Then check words to see what the filter answers.',
      tone: 'neutral',
    };
  }
  const word = `"${op.result.word}"`;
  if (!opDone) {
    return { text: `Hashing ${word}. Each hash function picks one bit position between 0 and ${filter.m - 1}.`, tone: 'neutral' };
  }
  const repeats = new Set(op.result.positions).size < op.result.positions.length;
  const repeatNote = repeats ? ' Two hash functions picked the same bit this time; that is allowed.' : '';
  if (op.kind === 'add') {
    const r = op.result;
    if (r.alreadyAdded) {
      return { text: `${word} was already added. Its bits are already 1, so nothing changes: a plain Bloom filter does not count duplicates.`, tone: 'neutral' };
    }
    const unique = new Set(r.positions).size;
    const shared = unique - r.newlySet.length;
    const sharedNote =
      shared > 0
        ? ` ${shared === 1 ? 'One was' : `${shared} were`} already 1 because of earlier words. Bits are shared, which is why you cannot delete a word by clearing its bits.`
        : '';
    return {
      text: `Added ${word}. Its hash functions point at ${listBits(r.positions)}; ${r.newlySet.length} of them flipped from 0 to 1.${sharedNote}${repeatNote}`,
      tone: 'neutral',
    };
  }
  const r = op.result;
  if (r.verdict === 'definitely-not') {
    return {
      text: `${word} is definitely not present. ${capitalise(listBits(r.zeroPositions))} ${r.zeroPositions.length === 1 ? 'is' : 'are'} 0, and adding ${word} would have set ${r.zeroPositions.length === 1 ? 'it' : 'them'} to 1. This answer is never wrong.${repeatNote}`,
      tone: 'ok',
    };
  }
  if (r.falsePositive) {
    return {
      text: `False positive. ${word} was never added, but ${listBits(r.positions)} had all been set to 1 by other words, so the filter says "probably present". This small chance of error is the price of using so little memory.${repeatNote}`,
      tone: 'error',
    };
  }
  return {
    text: `${word} is probably present: all of its bits are 1. It really was added, but the filter alone cannot tell this apart from a false positive.${repeatNote}`,
    tone: 'warn',
  };
}

function capitalise(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}
