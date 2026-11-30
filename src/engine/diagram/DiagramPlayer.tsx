import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { CopyButton } from '@/components/CopyButton';
import { Inline } from '@/lib/inline';
import { useInView, usePrefersReducedMotion } from '@/lib/hooks';
import { DiagramCanvas } from './DiagramCanvas';
import { SPEEDS, setDiagramSpeed, useDiagramSpeed } from './speed';
import { resolveScene } from './timeline';
import type { DiagramSpec, DiagramStep } from './types';
import styles from './Diagram.module.css';

/**
 * Autoplay pacing at 1x: after a step's animation finishes, pause long enough
 * to read the caption, then move on. The pause grows a little with caption
 * length but is capped, so each speed setting feels consistent. The speed
 * selector divides the whole pause (0.5x doubles it, 3x makes it a third).
 */
const BASE_PAUSE_MS = 630;
const PAUSE_MS_PER_CHAR = 4;
const MAX_CAPTION_CHARS = 260;
/** Horizontal swipe distance (px) that counts as "next" or "back" on touch screens. */
const SWIPE_PX = 48;

interface DiagramPlayerProps {
  spec: DiagramSpec;
  /** Start playing through the steps on its own (used for showcase diagrams). */
  autoplay?: boolean;
  /** When autoplaying, start again from the first step after the last one. */
  loop?: boolean;
}

/**
 * Plays a DiagramSpec step by step. Packets animate on entering each step;
 * autoplay advances once the animation finishes and the caption has had
 * time to be read.
 *
 * Layout is deliberately stable: the controls sit directly under the canvas,
 * and every step's caption and data panels are stacked in the same space, so
 * stepping never moves the controls or the page below.
 */
export function DiagramPlayer({ spec, autoplay: autoplayInitially = false, loop = false }: DiagramPlayerProps) {
  const [index, setIndex] = useState(0);
  const [autoplay, setAutoplay] = useState(autoplayInitially);
  const [runKey, setRunKey] = useState(0);
  const [animationDone, setAnimationDone] = useState(false);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [outlineOpen, setOutlineOpen] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const swipeStart = useRef<{ x: number; y: number } | null>(null);
  const inView = useInView(rootRef);
  const reducedMotion = usePrefersReducedMotion();

  const speed = useDiagramSpeed();
  const lastIndex = spec.steps.length - 1;
  const scene = useMemo(() => resolveScene(spec, index), [spec, index]);
  const selectedNode = selectedNodeId ? spec.nodes.find((n) => n.id === selectedNodeId) : undefined;
  const hasClickableNodes = spec.nodes.some((n) => n.info);
  const canFullscreen = typeof document !== 'undefined' && document.fullscreenEnabled;

  const goTo = useCallback(
    (next: number) => {
      const clamped = Math.max(0, Math.min(next, lastIndex));
      setIndex(clamped);
      setAnimationDone(false);
      setRunKey((k) => k + 1);
    },
    [lastIndex],
  );

  const replay = () => {
    setAnimationDone(false);
    setRunKey((k) => k + 1);
  };

  const toggleAutoplay = () => {
    if (autoplay) {
      setAutoplay(false);
      return;
    }
    if (index === lastIndex) goTo(0);
    setAutoplay(true);
  };

  // Autoplay: move on once the packets have landed and the caption has been read.
  useEffect(() => {
    if (!autoplay || !animationDone || !inView) return;
    if (index >= lastIndex && !loop) {
      setAutoplay(false);
      return;
    }
    const chars = Math.min(scene.step.caption.length + scene.step.title.length, MAX_CAPTION_CHARS);
    const delay = (BASE_PAUSE_MS + chars * PAUSE_MS_PER_CHAR) / speed;
    const timer = window.setTimeout(() => goTo(index >= lastIndex ? 0 : index + 1), delay);
    return () => window.clearTimeout(timer);
  }, [autoplay, animationDone, inView, index, lastIndex, loop, scene.step, speed, goTo]);

  // Track full-screen state (it can also be left with the Esc key).
  useEffect(() => {
    const onChange = () => setFullscreen(document.fullscreenElement === rootRef.current);
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  const toggleFullscreen = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void rootRef.current?.requestFullscreen().catch(() => {});
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    // Arrow keys step through the diagram from anywhere inside the player, including
    // right after clicking Back/Next. Only form fields keep their own arrow-key behaviour.
    const tag = (e.target as HTMLElement).tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      goTo(index + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goTo(index - 1);
    }
  };

  // Swipe left/right on the diagram to step (touch and pen only, so mouse clicks on nodes are unaffected).
  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse') return;
    swipeStart.current = { x: e.clientX, y: e.clientY };
  };
  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    const start = swipeStart.current;
    swipeStart.current = null;
    if (!start) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (Math.abs(dx) < SWIPE_PX || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    goTo(dx < 0 ? index + 1 : index - 1);
  };

  const label = spec.title ?? 'Animated system diagram';

  return (
    <div ref={rootRef} className={styles.player} data-fullscreen={fullscreen} tabIndex={-1} onKeyDown={onKeyDown}>
      <div className={styles.header}>
        <div className={styles.headerText}>
          <span className={styles.title}>{spec.title ?? 'Step-by-step diagram'}</span>
          {hasClickableNodes && <span className={styles.hint}>Click a component to learn what it does</span>}
        </div>
        <div className={styles.headerActions}>
          <button type="button" className={styles.outlineToggle} aria-expanded={outlineOpen} onClick={() => setOutlineOpen((o) => !o)}>
            {outlineOpen ? 'Hide steps' : `All ${spec.steps.length} steps`}
          </button>
          {canFullscreen && (
            <button
              type="button"
              className={styles.iconButton}
              onClick={toggleFullscreen}
              aria-label={fullscreen ? 'Exit full screen' : 'View full screen'}
              title={fullscreen ? 'Exit full screen (Esc)' : 'Full screen'}
            >
              <FullscreenIcon exit={fullscreen} />
            </button>
          )}
        </div>
      </div>

      {outlineOpen && (
        <ol className={styles.outline} aria-label="All steps">
          {spec.steps.map((s, i) => (
            <li key={i}>
              <button
                type="button"
                className={styles.outlineItem}
                data-state={i === index ? 'current' : i < index ? 'done' : 'todo'}
                aria-current={i === index ? 'step' : undefined}
                onClick={() => goTo(i)}
              >
                <span className={styles.outlineNumber}>{i + 1}</span>
                <span>{s.title}</span>
              </button>
            </li>
          ))}
        </ol>
      )}

      <div className={styles.stage} onPointerDown={onPointerDown} onPointerUp={onPointerUp}>
        <DiagramCanvas
          spec={spec}
          scene={scene}
          runKey={runKey}
          playing={inView}
          speed={speed}
          reducedMotion={reducedMotion}
          onAnimationDone={() => setAnimationDone(true)}
          label={label}
          selectedNodeId={selectedNodeId}
          onNodeSelect={(id) => setSelectedNodeId((current) => (current === id ? null : id))}
        />

        {/* Component details float over the canvas so opening them never shifts the layout. */}
        {selectedNode?.info && (
          <div className={styles.info} role="note">
            <span className={styles.infoTitle}>{selectedNode.label}</span>
            <button type="button" className={styles.closeButton} onClick={() => setSelectedNodeId(null)} aria-label="Close component details">
              <CloseIcon />
            </button>
            <p className={styles.infoText}>
              <Inline text={selectedNode.info} />
            </p>
          </div>
        )}
      </div>

      <div className={styles.controls}>
        <span className={styles.counter} aria-hidden="true">
          {index + 1}/{spec.steps.length}
        </span>
        <button type="button" className={styles.button} onClick={() => goTo(index - 1)} disabled={index === 0} aria-label="Previous step">
          <ChevronIcon direction="left" />
          Back
        </button>
        <button type="button" className={`${styles.button} ${styles.primary}`} onClick={() => goTo(index + 1)} disabled={index === lastIndex}>
          Next
          <ChevronIcon direction="right" />
        </button>

        <div className={styles.dots} role="group" aria-label="Jump to step">
          {spec.steps.map((s, i) => (
            <button
              key={i}
              type="button"
              className={styles.dot}
              data-state={i === index ? 'current' : i < index ? 'done' : 'todo'}
              onClick={() => goTo(i)}
              aria-label={`Step ${i + 1}: ${s.title}`}
              aria-current={i === index ? 'step' : undefined}
              title={`${i + 1}. ${s.title}`}
            />
          ))}
        </div>

        <button type="button" className={styles.button} onClick={replay} aria-label="Replay this step" title="Replay this step">
          <ReplayIcon />
        </button>
        <button
          type="button"
          className={`${styles.button} ${styles.playButton}`}
          onClick={toggleAutoplay}
          aria-pressed={autoplay}
          aria-label={autoplay ? 'Pause autoplay' : 'Play all steps automatically'}
          title={autoplay ? 'Pause' : 'Play all steps automatically'}
        >
          {autoplay ? <PauseIcon /> : <PlayIcon />}
          {autoplay ? 'Pause' : 'Play'}
        </button>
        <div className={styles.speedGroup} role="radiogroup" aria-label="Playback speed" title="How fast steps play and move on">
          {SPEEDS.map((value) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={value === speed}
              className={styles.speedOption}
              data-active={value === speed}
              onClick={() => setDiagramSpeed(value)}
              title={value < 1 ? 'Slower' : value > 1 ? 'Faster' : 'Normal speed'}
            >
              {value}×
            </button>
          ))}
        </div>
      </div>

      <div className={styles.footer}>
        {/* Announces each step change; inactive panes below are `inert`, so only the current one is readable. */}
        <p className="visually-hidden" aria-live="polite">
          Step {index + 1} of {spec.steps.length}: {scene.step.title}
        </p>
        <div className={styles.stepStack}>
          {spec.steps.map((step, i) => (
            <StepPane key={i} step={step} number={i + 1} total={spec.steps.length} current={i === index} />
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * One step's caption and data panels. All panes share one grid cell; only the
 * current one is visible, so the area is always as tall as the tallest step.
 */
function StepPane({ step, number, total, current }: { step: DiagramStep; number: number; total: number; current: boolean }) {
  return (
    <div className={styles.stepPane} data-current={current} inert={!current}>
      <div className={styles.caption}>
        <span className={styles.stepLabel}>
          Step {number} of {total}
          <span className={styles.keyHint}> · use ← → keys to step</span>
        </span>
        <p className={styles.stepTitle}>{step.title}</p>
        <p className={styles.stepText}>
          <Inline text={step.caption} />
        </p>
      </div>
      {step.inspect && step.inspect.length > 0 && (
        <div className={styles.inspect}>
          {step.inspect.map((panel, i) => (
            <figure key={i} className={styles.inspectPanel}>
              <figcaption>
                <span>{panel.label}</span>
                <CopyButton text={panel.content} label={panel.label} />
              </figcaption>
              <pre>{panel.content}</pre>
            </figure>
          ))}
        </div>
      )}
    </div>
  );
}

function ChevronIcon({ direction }: { direction: 'left' | 'right' }) {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d={direction === 'left' ? 'M10 3L5 8l5 5' : 'M6 3l5 5-5 5'} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function PlayIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
      <path d="M4.5 3v10l8.5-5z" fill="currentColor" />
    </svg>
  );
}

function PauseIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
      <path d="M4 3h3v10H4zM9 3h3v10H9z" fill="currentColor" />
    </svg>
  );
}

function ReplayIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <path d="M3 8a5 5 0 1 0 1.5-3.5" strokeLinecap="round" />
      <path d="M3 2.5V5h2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
      <path d="M4 4l8 8M12 4l-8 8" />
    </svg>
  );
}

function FullscreenIcon({ exit }: { exit: boolean }) {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {exit ? <path d="M6 2v4H2M10 2v4h4M6 14v-4H2M10 14v-4h4" /> : <path d="M2 6V2h4M14 6V2h-4M2 10v4h4M14 10v4h-4" />}
    </svg>
  );
}
