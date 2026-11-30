import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent, type RefObject, type CSSProperties } from 'react';
import { CopyButton } from '@/components/CopyButton';
import { HighlightedCode, changedLineNumbers } from '@/components/HighlightedCode';
import { guessLanguage } from '@/lib/highlight';
import { Inline } from '@/lib/inline';
import { useInView, usePrefersReducedMotion } from '@/lib/hooks';
import { DiagramCanvas } from './DiagramCanvas';
import { SPEEDS, setDiagramSpeed, useDiagramSpeed } from './speed';
import { SNAP_CLOSED, resetStudySize, setStudyPlacement, setStudySize, useStudyLayout, type StudyPlacement } from './studyLayout';
import { resolveScene } from './timeline';
import type { DiagramSpec, DiagramStep } from './types';
import styles from './Diagram.module.css';

/**
 * Autoplay pacing at 1x: after a step's animation finishes, pause long enough
 * to read the caption, then move on. The pause grows a little with caption
 * length but is capped, so each speed setting feels consistent. The speed
 * selector divides the whole pause (0.5x doubles it, 3x makes it a third).
 */
const BASE_PAUSE_MS = 1300;
/** Roughly a calm reading pace for the step title and caption. */
const PAUSE_MS_PER_CHAR = 13;
const MAX_CAPTION_CHARS = 320;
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
  // Components that appeared or changed state since the step before (they pulse once on arrival).
  const changedIds = useMemo(() => {
    const changed = new Set<string>();
    if (index === 0) return changed;
    const before = resolveScene(spec, index - 1);
    for (const n of spec.nodes) {
      if (!scene.visible.has(n.id)) continue;
      const was = before.step.nodeState?.[n.id];
      const now = scene.step.nodeState?.[n.id];
      const appeared = !before.visible.has(n.id);
      const stateChanged = (now?.badge ?? '') !== (was?.badge ?? '') || (now?.tone ?? 'neutral') !== (was?.tone ?? 'neutral');
      if (appeared || (stateChanged && now !== undefined)) changed.add(n.id);
    }
    return changed;
  }, [spec, index, scene]);
  const [hoveredDot, setHoveredDot] = useState<{ index: number; x: number } | null>(null);
  const study = useStudyLayout();
  const [dragging, setDraggingState] = useState(false);
  // A ref as well as state: pointer moves can arrive before React re-renders with the new state.
  const draggingRef = useRef(false);
  const setDragging = (value: boolean) => {
    draggingRef.current = value;
    setDraggingState(value);
  };
  const panelSize = study.placement === 'bottom' ? study.bottom : study.side;

  // Dragging the divider resizes the explanation; dragging it nearly shut hides it ("Diagram only").
  const onDividerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.preventDefault();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* capture is a nicety; dragging still works without it */
    }
    setDragging(true);
  };
  const onDividerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current || !rootRef.current) return;
    const rect = rootRef.current.getBoundingClientRect();
    // In narrow windows the side layout stacks, so the divider resizes vertically there.
    const side = study.placement === 'side' && !window.matchMedia('(max-width: 900px)').matches;
    const size = side ? rect.right - e.clientX : rect.bottom - e.clientY;
    if (size < SNAP_CLOSED) {
      setDragging(false);
      setStudyPlacement('hidden');
      return;
    }
    setStudySize(size, side ? rect.width : rect.height);
  };
  const onDividerKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!rootRef.current) return;
    const rect = rootRef.current.getBoundingClientRect();
    // In narrow windows the side layout stacks, so the divider resizes vertically there.
    const side = study.placement === 'side' && !window.matchMedia('(max-width: 900px)').matches;
    const available = side ? rect.width : rect.height;
    const grow = side ? 'ArrowLeft' : 'ArrowUp';
    const shrink = side ? 'ArrowRight' : 'ArrowDown';
    const step = e.shiftKey ? 96 : 32;
    if (e.key === grow) setStudySize(panelSize + step, available);
    else if (e.key === shrink) setStudySize(panelSize - step, available);
    else return;
    e.preventDefault();
    e.stopPropagation();
  };
  // On narrow screens the canvas keeps a readable size and scrolls sideways instead of shrinking.
  const scrollRef = useRef<HTMLDivElement>(null);
  const overflow = useHorizontalOverflow(scrollRef);
  const [scrollHinted, setScrollHinted] = useState(false);
  useEffect(() => {
    if (overflow.left) setScrollHinted(true);
  }, [overflow.left]);
  // Diagrams whose data panels have long lines keep the explanation above the data in every step,
  // so the layout is the same from the first step to the last.
  const widePanels = useMemo(
    () => spec.steps.some((st) => (st.inspect ?? []).some((p) => p.content.split('\n').some((line) => line.length > SIDE_PANEL_CHARS))),
    [spec.steps],
  );
  // Packet colours used anywhere in this diagram, for the colour key.
  const tonesUsed = useMemo(() => {
    const used = new Set<string>();
    for (const st of spec.steps) for (const p of st.packets ?? []) used.add(p.tone ?? 'request');
    return TONE_ORDER.filter((t) => used.has(t));
  }, [spec.steps]);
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
    } else if (e.key === 'Home') {
      e.preventDefault();
      goTo(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      goTo(lastIndex);
    } else if (e.key === ' ' && !(e.target as HTMLElement).closest('button, a, [role="button"]')) {
      // Space plays or pauses, unless a button has focus (then Space presses that button).
      e.preventDefault();
      toggleAutoplay();
    }
  };

  // Swipe left/right on the diagram to step (touch and pen only, so mouse clicks on nodes are unaffected).
  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    // When the diagram is wider than the screen, a sideways swipe scrolls it instead of changing step.
    if (e.pointerType === 'mouse' || overflow.left || overflow.right) return;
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
    <div
      ref={rootRef}
      className={styles.player}
      data-fullscreen={fullscreen}
      data-layout={fullscreen ? study.placement : undefined}
      data-dragging={dragging}
      style={fullscreen ? ({ '--panel-size': `${panelSize}px` } as CSSProperties) : undefined}
      tabIndex={-1}
      onKeyDown={onKeyDown}
    >
      <div className={styles.header}>
        <div className={styles.headerText}>
          <span className={styles.title}>{spec.title ?? 'Step-by-step diagram'}</span>
          {hasClickableNodes && (
            <span className={styles.hint}>
              <span className={styles.hintMouse}>Click</span>
              <span className={styles.hintTouch}>Tap</span> a component to learn what it does
            </span>
          )}
          {tonesUsed.length > 1 && (
            <span className={styles.legend} aria-label="Colour key">
              {tonesUsed.map((tone) => (
                <span key={tone} className={styles.legendItem}>
                  <span className={styles.legendDot} data-tone={tone} aria-hidden="true" />
                  {TONE_NAMES[tone]}
                </span>
              ))}
            </span>
          )}
        </div>
        <div className={styles.headerActions}>
          {fullscreen && (
            <div className={styles.layoutSwitch} role="radiogroup" aria-label="Where the explanation goes">
              {STUDY_PLACEMENTS.map(({ value, label }) => (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={study.placement === value}
                  className={styles.layoutOption}
                  data-active={study.placement === value}
                  onClick={() => setStudyPlacement(value)}
                  title={label}
                >
                  <LayoutIcon placement={value} />
                  <span className={styles.layoutLabel}>{label}</span>
                </button>
              ))}
            </div>
          )}
          <button type="button" className={styles.outlineToggle} aria-expanded={outlineOpen} onClick={() => setOutlineOpen((o) => !o)}>
            {outlineOpen ? 'Hide steps' : `All ${spec.steps.length} steps`}
          </button>
          {canFullscreen && (
            <button
              type="button"
              className={styles.iconButton}
              onClick={toggleFullscreen}
              aria-label={fullscreen ? 'Exit study mode' : 'Open study mode (full screen)'}
              title={fullscreen ? 'Exit study mode (Esc)' : 'Study mode: diagram and explanation side by side'}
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

      <div className={styles.stageWrap} data-more-left={overflow.left} data-more-right={overflow.right}>
      <div ref={scrollRef} className={styles.stage} onPointerDown={onPointerDown} onPointerUp={onPointerUp}>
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
          changedIds={changedIds}
        />
      </div>

        {/* "Diagram only" hides the explanation, so keep the step title on the canvas. */}
        {fullscreen && study.placement === 'hidden' && (
          <div className={styles.stepChip} aria-hidden="true">
            <span className={styles.stepChipNumber}>
              Step {index + 1} of {spec.steps.length}
            </span>
            {scene.step.title}
          </div>
        )}

        {overflow.right && !scrollHinted && (
          <button
            type="button"
            className={styles.scrollHint}
            onClick={() => {
              const el = scrollRef.current;
              el?.scrollTo({ left: el.scrollWidth, behavior: 'smooth' });
              setScrollHinted(true);
            }}
          >
            Swipe to see the whole diagram <span aria-hidden="true">→</span>
          </button>
        )}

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
        {index === lastIndex ? (
          <button type="button" className={`${styles.button} ${styles.primary}`} onClick={() => goTo(0)} title="Back to the first step">
            <ReplayIcon />
            Start again
          </button>
        ) : (
          <button type="button" className={`${styles.button} ${styles.primary}`} onClick={() => goTo(index + 1)}>
            Next
            <ChevronIcon direction="right" />
          </button>
        )}

        <div className={styles.dots} role="group" aria-label="Jump to step" onPointerLeave={() => setHoveredDot(null)}>
          {spec.steps.map((s, i) => (
            <button
              key={i}
              type="button"
              className={styles.dot}
              data-state={i === index ? 'current' : i < index ? 'done' : 'todo'}
              onClick={() => goTo(i)}
              onPointerEnter={(e) => e.pointerType === 'mouse' && setHoveredDot({ index: i, x: dotCenter(e.currentTarget) })}
              onFocus={(e) => e.currentTarget.matches(':focus-visible') && setHoveredDot({ index: i, x: dotCenter(e.currentTarget) })}
              onBlur={() => setHoveredDot(null)}
              aria-label={`Step ${i + 1}: ${s.title}`}
              aria-current={i === index ? 'step' : undefined}
            />
          ))}
          {/* Preview of a step's title while hovering its dot, so learners can scan ahead and jump. */}
          {hoveredDot !== null && spec.steps[hoveredDot.index] && (
            <span className={styles.dotPreview} aria-hidden="true" style={{ left: hoveredDot.x }}>
              <span className={styles.dotPreviewNumber}>Step {hoveredDot.index + 1}</span>
              {spec.steps[hoveredDot.index]!.title}
            </span>
          )}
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

      {fullscreen && study.placement !== 'hidden' && (
        <div
          className={styles.divider}
          role="separator"
          aria-orientation={study.placement === 'side' ? 'vertical' : 'horizontal'}
          aria-label="Resize the explanation"
          aria-valuenow={panelSize}
          tabIndex={0}
          title="Drag to resize. Double-click to reset."
          onPointerDown={onDividerDown}
          onPointerMove={onDividerMove}
          onPointerUp={() => setDragging(false)}
          onPointerCancel={() => setDragging(false)}
          onLostPointerCapture={() => setDragging(false)}
          onDoubleClick={resetStudySize}
          onKeyDown={onDividerKey}
        />
      )}

      <div className={styles.footer}>
        {/* Announces each step change; inactive panes below are `inert`, so only the current one is readable. */}
        <p className="visually-hidden" aria-live="polite">
          Step {index + 1} of {spec.steps.length}: {scene.step.title}
        </p>
        <div className={styles.stepStack} data-panels={widePanels ? 'wide' : 'narrow'}>
          {spec.steps.map((step, i) => (
            <StepPane key={i} step={step} previous={spec.steps[i - 1]} number={i + 1} total={spec.steps.length} current={i === index} />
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
function StepPane({
  step,
  previous,
  number,
  total,
  current,
}: {
  step: DiagramStep;
  previous: DiagramStep | undefined;
  number: number;
  total: number;
  current: boolean;
}) {
  return (
    <div className={styles.stepPane} data-current={current} inert={!current}>
      <div className={styles.caption}>
        <span className={styles.stepLabel}>
          Step {number} of {total}
          <span className={styles.keyHint}> · ← → to step, Space to play</span>
        </span>
        <p className={styles.stepTitle}>{step.title}</p>
        <p className={styles.stepText}>
          <Inline text={step.caption} />
        </p>
      </div>
      {step.inspect && step.inspect.length > 0 && (
        <div className={styles.inspect}>
          {step.inspect.map((panel, i) => {
            // Compare with the same panel in the previous step, so what this step changed stands out.
            const before = previous?.inspect?.find((p) => p.label === panel.label)?.content;
            const changed = changedLineNumbers(panel.content, before);
            return (
              <figure key={i} className={styles.inspectPanel}>
                <figcaption>
                  <span>{panel.label}</span>
                  <span className={styles.panelActions}>
                    {changed.size > 0 && <span className={styles.changedChip}>Changed</span>}
                    <CopyButton text={panel.content} label={panel.label} />
                  </span>
                </figcaption>
                <pre>
                  <HighlightedCode
                    code={panel.content}
                    language={panel.language ?? guessLanguage(panel.label, panel.content)}
                    changedLines={changed}
                  />
                </pre>
              </figure>
            );
          })}
        </div>
      )}
    </div>
  );
}

/** Data lines up to this long fit the side column next to the explanation. */
const SIDE_PANEL_CHARS = 58;

const STUDY_PLACEMENTS: { value: StudyPlacement; label: string }[] = [
  { value: 'side', label: 'Side' },
  { value: 'bottom', label: 'Bottom' },
  { value: 'hidden', label: 'Diagram only' },
];

function LayoutIcon({ placement }: { placement: StudyPlacement }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
      <rect x="1.75" y="2.75" width="12.5" height="10.5" rx="2" />
      {placement === 'side' && <path d="M10 2.75v10.5" />}
      {placement === 'bottom' && <path d="M1.75 9.5h12.5" />}
    </svg>
  );
}

const TONE_ORDER = ['request', 'response', 'data', 'event', 'error'] as const;
const TONE_NAMES: Record<string, string> = { request: 'Request', response: 'Response', data: 'Data', event: 'Event', error: 'Error' };

/** Whether a scroll container has more content to the left or right. */
function useHorizontalOverflow(ref: RefObject<HTMLDivElement | null>) {
  const [more, setMore] = useState({ left: false, right: false });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      const max = el.scrollWidth - el.clientWidth;
      setMore((prev) => {
        const next = { left: el.scrollLeft > 4, right: max > 4 && el.scrollLeft < max - 4 };
        return prev.left === next.left && prev.right === next.right ? prev : next;
      });
    };
    update();
    el.addEventListener('scroll', update, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => {
      el.removeEventListener('scroll', update);
      observer.disconnect();
    };
  }, [ref]);
  return more;
}

/** Horizontal centre of a step dot, relative to the dots row. */
function dotCenter(dot: HTMLElement): number {
  return dot.offsetLeft + dot.offsetWidth / 2;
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
