import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
  type RefObject,
} from 'react';
import { CopyButton } from '@/components/CopyButton';
import { HighlightedCode, changedLineNumbers } from '@/components/HighlightedCode';
import { guessLanguage } from '@/lib/highlight';
import { Inline } from '@/lib/inline';
import { useInView, usePrefersReducedMotion } from '@/lib/hooks';
import { DiagramCanvas } from './DiagramCanvas';
import { cameraOffset, contentBounds, nodeRect, type Rect } from './geometry';
import { onRadioKeyDown } from './radioKeys';
import { SPEEDS, setDiagramSpeed, useDiagramSpeed } from './speed';
import { SNAP_CLOSED, resetStudySize, setStudyPlacement, setStudySize, useStudyLayout, type StudyPlacement } from './studyLayout';
import { resolveScene, type SceneState } from './timeline';
import type { DiagramSpec, DiagramStep } from './types';
import styles from './Diagram.module.css';

/**
 * Autoplay pacing at 1x: after a step's animation finishes, pause long enough
 * to read the caption, then move on. The pause grows a little with caption
 * length but is capped, so each speed setting feels consistent. The speed
 * selector changes only this pause (0.5x doubles it, 3x makes it a third):
 * the animation inside a step always plays at its natural pace.
 */
const BASE_PAUSE_MS = 1300;
/** Roughly a calm reading pace for the step title and caption. */
const PAUSE_MS_PER_CHAR = 13;
const MAX_CAPTION_CHARS = 320;
/** Horizontal swipe distance (px) that counts as "next" or "back" on touch screens. */
const SWIPE_PX = 48;
/**
 * The canvas never draws smaller than this share of its natural size (capped
 * at an 800-unit-wide diagram), so labels stay readable; a narrower column
 * scrolls sideways instead, and each step scrolls to where the action is.
 */
const MIN_SCALE = 0.9;
/** Component details float inside the canvas only when the canvas is at least this wide. */
const CARD_IN_STAGE_MIN_WIDTH = 520;

interface DiagramPlayerProps {
  spec: DiagramSpec;
  /** Start playing through the steps on its own (used for showcase diagrams). Never with reduced motion. */
  autoplay?: boolean;
  /** When autoplaying, start again from the first step after the last one. */
  loop?: boolean;
  /**
   * Shrink the diagram to fit the player's width on narrow screens instead of
   * keeping a readable size and scrolling sideways. For showcase diagrams
   * (the home page hero) where seeing the whole picture matters more.
   */
  fitWidth?: boolean;
}

function prefersReducedMotionNow(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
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
export function DiagramPlayer({ spec, autoplay: autoplayInitially = false, loop = false, fitWidth = false }: DiagramPlayerProps) {
  const [index, setIndex] = useState(0);
  const [autoplay, setAutoplay] = useState(() => autoplayInitially && !prefersReducedMotionNow());
  const [runKey, setRunKey] = useState(0);
  const [animationDone, setAnimationDone] = useState(false);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [outlineOpen, setOutlineOpen] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const swipeStart = useRef<{ x: number; y: number } | null>(null);
  const inView = useInView(rootRef);
  const reducedMotion = usePrefersReducedMotion();
  const smooth: ScrollBehavior = reducedMotion ? 'auto' : 'smooth';

  // Turning on reduced motion stops a showcase that started playing by itself.
  useEffect(() => {
    if (reducedMotion) setAutoplay(false);
  }, [reducedMotion]);

  const speed = useDiagramSpeed();
  const lastIndex = spec.steps.length - 1;
  const scene = useMemo(() => resolveScene(spec, index), [spec, index]);
  const bounds = useMemo(() => contentBounds(spec), [spec]);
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
  const footerRef = useRef<HTMLDivElement>(null);
  const dotsRef = useRef<HTMLDivElement>(null);
  const overflow = useHorizontalOverflow(scrollRef);
  const scrollable = overflow.left || overflow.right;
  // Data panels sit beside the explanation; the column is as wide as their longest line needs.
  const panelChars = useMemo(
    () => Math.max(0, ...spec.steps.flatMap((st) => (st.inspect ?? []).flatMap((p) => p.content.split('\n').map((line) => line.length)))),
    [spec.steps],
  );
  // Diagrams whose data panels have long lines keep the explanation above the data in every step,
  // so the layout is the same from the first step to the last.
  const widePanels = panelChars > SIDE_PANEL_CHARS;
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
      // Component details belong to the moment they were opened in.
      setSelectedNodeId(null);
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
    const onChange = () => {
      const on = document.fullscreenElement === rootRef.current;
      setFullscreen(on);
      if (!on) unlockOrientation();
    };
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  const toggleFullscreen = () => {
    if (document.fullscreenElement) {
      void document.exitFullscreen();
      return;
    }
    const root = rootRef.current;
    if (!root) return;
    void root
      .requestFullscreen()
      // Phones held upright: ask for landscape, where the diagram has room. Browsers that can't, refuse quietly.
      .then(() => {
        if (window.matchMedia('(pointer: coarse) and (max-width: 900px)').matches) lockLandscape();
      })
      .catch(() => {});
  };

  // Each step scrolls the canvas (only the canvas, never the page) to where its action is,
  // when the diagram is wider than the screen.
  const followed = useRef(false);
  useLayoutEffect(() => {
    const stage = scrollRef.current;
    const svg = stage?.querySelector('svg');
    if (!stage || !svg) return;
    const first = !followed.current;
    followed.current = true;
    const max = stage.scrollWidth - stage.clientWidth;
    if (max <= 4) return;
    const span = actionSpan(spec, scene, changedIds, bounds);
    if (!span) return;
    const svgRect = svg.getBoundingClientRect();
    const stageRect = stage.getBoundingClientRect();
    const scale = Math.min(svgRect.width / bounds.w, svgRect.height / bounds.h);
    const inset = (svgRect.width - bounds.w * scale) / 2;
    const origin = svgRect.left - stageRect.left + stage.scrollLeft + inset;
    const toPx = (x: number) => origin + (x - bounds.x) * scale;
    // Show everything involved if it fits; otherwise centre where the packets land.
    const fits = (toPx(span.all.right) - toPx(span.all.left)) <= stage.clientWidth - 24;
    const part = fits || !span.landing ? span.all : span.landing;
    const centre = (toPx(part.left) + toPx(part.right)) / 2;
    const left = Math.max(0, Math.min(max, centre - stage.clientWidth / 2));
    if (Math.abs(left - stage.scrollLeft) < 8) return;
    stage.scrollTo({ left, behavior: first ? 'auto' : smooth });
    // Only a step change triggers this, not every render.
  }, [index, spec]);

  const scrollStage = (direction: 1 | -1) => {
    const stage = scrollRef.current;
    stage?.scrollBy({ left: direction * stage.clientWidth * 0.7, behavior: smooth });
  };

  // When the step changes while a step dot has focus, focus follows to the new current dot.
  useEffect(() => {
    const dots = dotsRef.current;
    if (!dots || !dots.contains(document.activeElement)) return;
    dots.querySelectorAll<HTMLButtonElement>('button')[index]?.focus({ preventScroll: true });
  }, [index]);

  /* ---------- Component details card ---------- */

  const cardRef = useRef<HTMLDivElement>(null);
  const [card, setCard] = useState<{ top: number; left: number; width: number } | null>(null);
  const nodeElement = (id: string) => scrollRef.current?.querySelector<SVGGElement>(`[data-node-id="${CSS.escape(id)}"]`) ?? null;

  // Place the card where it covers the least: inside the canvas on the side away from the
  // component, or, when the canvas is too small for it, over the top of the explanation.
  // It always floats, so opening it never moves anything.
  const placeCard = useCallback(() => {
    const root = rootRef.current;
    const stage = scrollRef.current;
    const el = cardRef.current;
    if (!root || !stage || !el || !selectedNodeId) return;
    const rootRect = root.getBoundingClientRect();
    const stageRect = stage.getBoundingClientRect();
    const node = nodeElement(selectedNodeId)?.getBoundingClientRect();
    const stageTop = stageRect.top - rootRect.top;
    const stageLeft = stageRect.left - rootRect.left;
    let width = Math.min(340, stageRect.width * 0.48);
    el.style.width = `${width}px`;
    let height = el.offsetHeight;
    if (stageRect.width >= CARD_IN_STAGE_MIN_WIDTH && stageRect.height >= height + 24) {
      const nodeX = node ? node.left + node.width / 2 - stageRect.left : 0;
      const nodeY = node ? node.top + node.height / 2 - stageRect.top : stageRect.height;
      setCard({
        width,
        left: nodeX < stageRect.width / 2 ? stageLeft + stageRect.width - 12 - width : stageLeft + 12,
        top: nodeY < stageRect.height / 2 ? stageTop + stageRect.height - 12 - height : stageTop + 12,
      });
      return;
    }
    width = Math.min(420, rootRect.width - 24);
    el.style.width = `${width}px`;
    height = el.offsetHeight;
    const footer = footerRef.current;
    const footerTop = footer && footer.offsetParent !== null ? footer.getBoundingClientRect().top - rootRect.top : stageTop + stageRect.height;
    setCard({ width, left: 12, top: Math.max(8, Math.min(footerTop + 8, rootRect.height - 8 - height)) });
  }, [selectedNodeId]);

  useLayoutEffect(() => {
    if (!selectedNodeId) {
      setCard(null);
      return;
    }
    placeCard();
    window.addEventListener('resize', placeCard);
    return () => window.removeEventListener('resize', placeCard);
  }, [selectedNodeId, placeCard, fullscreen, study.placement, panelSize]);

  const closeCard = (refocus: boolean) => {
    const id = selectedNodeId;
    setSelectedNodeId(null);
    if (refocus && id) nodeElement(id)?.focus({ preventScroll: true });
  };

  /* ---------- Keyboard and pointer ---------- */

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape' && selectedNodeId) {
      e.preventDefault();
      closeCard(true);
      return;
    }
    // Arrow keys step through the diagram from anywhere inside the player, including
    // right after clicking Back/Next. Form fields and focused scrolling areas keep their own arrow keys.
    const target = e.target as HTMLElement;
    const tag = target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (target.getAttribute('role') === 'region') return;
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
    } else if (e.key === ' ' && !target.closest('button, a, [role="button"]')) {
      // Space plays or pauses, unless a button has focus (then Space presses that button).
      e.preventDefault();
      toggleAutoplay();
    }
  };

  // A click anywhere on the player (outside its buttons and text) gives it keyboard focus, so ← → step right away.
  const onRootPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    const target = e.target as Element;
    if (target.closest('button, a, input, select, textarea, [role="button"], [role="radio"], [role="separator"]')) return;
    // On the canvas, keep the browser from focusing the scrollable stage instead (there ← → would scroll it).
    if (e.pointerType === 'mouse' && scrollRef.current?.contains(target)) e.preventDefault();
    rootRef.current?.focus({ preventScroll: true });
  };

  // Swipe left/right on the diagram to step (touch and pen only, so mouse clicks on nodes are unaffected).
  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    // When the diagram is wider than the screen, a sideways swipe scrolls it instead of changing step.
    if (e.pointerType === 'mouse' || scrollable) return;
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
  // A click on empty canvas closes the component details.
  const onStageClick = (e: MouseEvent<HTMLDivElement>) => {
    if (selectedNodeId && !(e.target as Element).closest('[data-node-id]')) closeCard(false);
  };

  const title = spec.title ?? 'Step-by-step diagram';
  const label = (spec.title ?? 'Animated system diagram').replace(/`/g, '');
  const rootStyle = {
    '--canvas-min': `${Math.round(Math.min(bounds.w, 800) * MIN_SCALE)}px`,
    ...(fullscreen && { '--panel-size': `${panelSize}px` }),
  } as CSSProperties;

  return (
    <div
      ref={rootRef}
      className={styles.player}
      data-fullscreen={fullscreen}
      data-layout={fullscreen ? study.placement : undefined}
      data-dragging={dragging}
      data-fit={fitWidth || undefined}
      style={rootStyle}
      tabIndex={-1}
      onKeyDown={onKeyDown}
      onPointerDown={onRootPointerDown}
    >
      <div className={styles.header}>
        <div className={styles.headerText}>
          <span className={styles.title}>
            <Inline text={title} />
          </span>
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
              {STUDY_PLACEMENTS.map(({ value, label: placementLabel }) => (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={study.placement === value}
                  tabIndex={study.placement === value ? 0 : -1}
                  className={styles.layoutOption}
                  data-active={study.placement === value}
                  onClick={() => setStudyPlacement(value)}
                  onKeyDown={(e) =>
                    onRadioKeyDown(
                      e,
                      STUDY_PLACEMENTS.map((p) => p.value),
                      study.placement,
                      setStudyPlacement,
                    )
                  }
                  title={placementLabel}
                >
                  <LayoutIcon placement={value} />
                  <span className={styles.layoutLabel}>{placementLabel}</span>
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
                <span>
                  <Inline text={s.title} />
                </span>
              </button>
            </li>
          ))}
        </ol>
      )}

      <div className={styles.stageWrap} data-more-left={overflow.left} data-more-right={overflow.right}>
        <div
          ref={scrollRef}
          className={styles.stage}
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          onClick={onStageClick}
          // A canvas that scrolls sideways can be scrolled from the keyboard too.
          {...(scrollable && { tabIndex: 0, role: 'region', 'aria-label': `${label} (scrolls sideways)` })}
        >
          <DiagramCanvas
            spec={spec}
            scene={scene}
            runKey={runKey}
            playing={inView}
            reducedMotion={reducedMotion}
            onAnimationDone={() => setAnimationDone(true)}
            label={label}
            selectedNodeId={selectedNodeId}
            onNodeSelect={(id) => setSelectedNodeId((current) => (current === id ? null : id))}
            changedIds={changedIds}
            previousStep={index > 0 ? spec.steps[index - 1] : undefined}
          />
        </div>

        {/* "Diagram only" hides the explanation, so keep the step title on the canvas. */}
        {fullscreen && study.placement === 'hidden' && (
          <div className={styles.stepChip} aria-hidden="true">
            <span className={styles.stepChipNumber}>
              Step {index + 1} of {spec.steps.length}
            </span>
            <Inline text={scene.step.title} />
          </div>
        )}

        {/* Under the canvas, never over it: the diagram is wider than the screen and can be scrolled. */}
        {scrollable && (
          <div className={styles.scrollCaption}>
            <button type="button" className={styles.scrollNudge} onClick={() => scrollStage(-1)} disabled={!overflow.left} aria-label="Scroll the diagram left">
              <ChevronIcon direction="left" />
            </button>
            <span>
              <span className={styles.hintTouch}>Swipe</span>
              <span className={styles.hintMouse}>Scroll</span> sideways to see the whole diagram
            </span>
            <button type="button" className={styles.scrollNudge} onClick={() => scrollStage(1)} disabled={!overflow.right} aria-label="Scroll the diagram right">
              <ChevronIcon direction="right" />
            </button>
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

        <div ref={dotsRef} className={styles.dots} role="group" aria-label="Jump to step" onPointerLeave={() => setHoveredDot(null)}>
          {spec.steps.map((s, i) => (
            <button
              key={i}
              type="button"
              className={styles.dot}
              data-state={i === index ? 'current' : i < index ? 'done' : 'todo'}
              // One Tab stop for the whole row (the current step); ← → move between steps.
              tabIndex={i === index ? 0 : -1}
              onClick={() => goTo(i)}
              onPointerEnter={(e) => e.pointerType === 'mouse' && setHoveredDot({ index: i, x: dotCenter(e.currentTarget) })}
              onFocus={(e) => e.currentTarget.matches(':focus-visible') && setHoveredDot({ index: i, x: dotCenter(e.currentTarget) })}
              onBlur={() => setHoveredDot(null)}
              aria-label={`Step ${i + 1}: ${s.title.replace(/`/g, '')}`}
              aria-current={i === index ? 'step' : undefined}
            />
          ))}
          {/* Preview of a step's title while hovering its dot, so learners can scan ahead and jump. */}
          {hoveredDot !== null && spec.steps[hoveredDot.index] && (
            <span className={styles.dotPreview} aria-hidden="true" style={{ left: hoveredDot.x }}>
              <span className={styles.dotPreviewNumber}>Step {hoveredDot.index + 1}</span>
              <Inline text={spec.steps[hoveredDot.index]!.title} />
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
        <div className={styles.speedGroup} role="radiogroup" aria-label="Playback speed" title="How soon autoplay moves on to the next step">
          {SPEEDS.map((value) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={value === speed}
              tabIndex={value === speed ? 0 : -1}
              className={styles.speedOption}
              data-active={value === speed}
              onClick={() => setDiagramSpeed(value)}
              onKeyDown={(e) => onRadioKeyDown(e, SPEEDS, speed, setDiagramSpeed)}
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

      <div ref={footerRef} className={styles.footer}>
        {/* Announces each step change; inactive panes below are `inert`, so only the current one is readable. */}
        <p className="visually-hidden" aria-live="polite">
          Step {index + 1} of {spec.steps.length}: {scene.step.title.replace(/`/g, '')}
        </p>
        <div
          className={styles.stepStack}
          data-panels={widePanels ? 'wide' : 'narrow'}
          style={{ '--panel-col': `${Math.max(PANEL_MIN_PX, Math.ceil(panelChars * PANEL_CHAR_PX + PANEL_PAD_PX))}px` } as CSSProperties}
        >
          {spec.steps.map((step, i) => (
            <StepPane key={i} step={step} previous={spec.steps[i - 1]} number={i + 1} total={spec.steps.length} current={i === index} />
          ))}
        </div>
      </div>

      {/* Component details float over the player (never pushing anything), placed by placeCard(). */}
      {selectedNode?.info && (
        <div
          ref={cardRef}
          className={styles.info}
          role="note"
          aria-label={`${selectedNode.label} details`}
          style={card ? { top: card.top, left: card.left, width: card.width } : { top: 0, left: 0, visibility: 'hidden' }}
        >
          <span className={styles.infoTitle}>{selectedNode.label}</span>
          <button type="button" className={styles.closeButton} onClick={() => closeCard(true)} aria-label="Close component details">
            <CloseIcon />
          </button>
          <p className={styles.infoText}>
            <Inline text={selectedNode.info} />
          </p>
        </div>
      )}
    </div>
  );
}

/**
 * The horizontal extent (in diagram units, camera included) of everything a
 * step is about: its focus, the nodes its packets visit and the nodes that
 * changed. `landing` is just where packets end up and what changed.
 */
function actionSpan(
  spec: DiagramSpec,
  scene: SceneState,
  changedIds: ReadonlySet<string>,
  bounds: Rect,
): { all: { left: number; right: number }; landing: { left: number; right: number } | null } | null {
  const camera = cameraOffset(spec, scene.visible, bounds);
  const packets = scene.step.packets ?? [];
  const all = new Set<string>([...(scene.step.focus ?? []), ...packets.flatMap((p) => p.path), ...changedIds]);
  const landing = new Set<string>([...packets.map((p) => p.path[p.path.length - 1] ?? ''), ...changedIds]);
  const extent = (ids: Set<string>) => {
    let left = Infinity;
    let right = -Infinity;
    for (const n of spec.nodes) {
      if (!ids.has(n.id) || !scene.visible.has(n.id)) continue;
      const r = nodeRect(n);
      left = Math.min(left, r.x + camera.x);
      right = Math.max(right, r.x + r.w + camera.x);
    }
    return Number.isFinite(left) ? { left, right } : null;
  };
  const whole = extent(all);
  return whole ? { all: whole, landing: extent(landing) } : null;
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
          {/* Once, on the first step: the keys work the same on every step. Hidden on touch screens. */}
          {number === 1 && <span className={styles.keyHint}> · ← → to step, Space to play</span>}
        </span>
        <p className={styles.stepTitle}>
          <Inline text={step.title} />
        </p>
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
                <ScrollingPre label={panel.label}>
                  <HighlightedCode code={panel.content} language={panel.language ?? guessLanguage(panel.label, panel.content)} changedLines={changed} />
                </ScrollingPre>
              </figure>
            );
          })}
        </div>
      )}
    </div>
  );
}

/** A data panel's code. When its lines are wider than the panel, it becomes a focusable region so the keyboard can scroll it. */
function ScrollingPre({ label, children }: { label: string; children: ReactNode }) {
  const ref = useRef<HTMLPreElement>(null);
  const [scrolls, setScrolls] = useState(false);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => setScrolls(el.scrollWidth > el.clientWidth + 1);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return (
    <pre ref={ref} {...(scrolls && { tabIndex: 0, role: 'region', 'aria-label': `${label} (scrolls sideways)` })}>
      {children}
    </pre>
  );
}

/** Data lines up to this long fit the side column next to the explanation. */
const SIDE_PANEL_CHARS = 58;
/** Side column width for data panels: about one monospace character (0.72rem) per data character, plus padding. */
const PANEL_CHAR_PX = 6.95;
const PANEL_PAD_PX = 30;
const PANEL_MIN_PX = 260;

const STUDY_PLACEMENTS: { value: StudyPlacement; label: string }[] = [
  { value: 'side', label: 'Side' },
  { value: 'bottom', label: 'Bottom' },
  { value: 'hidden', label: 'Diagram only' },
];

function LayoutIcon({ placement }: { placement: StudyPlacement }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <rect x="1.75" y="2.75" width="12.5" height="10.5" rx="2" />
      {placement === 'side' && <path d="M10 2.75v10.5" />}
      {placement === 'bottom' && <path d="M1.75 9.5h12.5" />}
    </svg>
  );
}

const TONE_ORDER = ['request', 'response', 'data', 'event', 'error'] as const;
const TONE_NAMES: Record<string, string> = { request: 'Request', response: 'Response', data: 'Data', event: 'Event', error: 'Error' };

/** Screen orientation lock is not in every browser (or every TypeScript DOM library), so it is reached carefully. */
type LockableOrientation = { lock?: (orientation: string) => Promise<void>; unlock?: () => void };

function lockLandscape(): void {
  const orientation = (typeof screen !== 'undefined' ? screen.orientation : undefined) as LockableOrientation | undefined;
  orientation?.lock?.('landscape').catch(() => {});
}

function unlockOrientation(): void {
  const orientation = (typeof screen !== 'undefined' ? screen.orientation : undefined) as LockableOrientation | undefined;
  try {
    orientation?.unlock?.();
  } catch {
    /* nothing was locked */
  }
}

/**
 * Whether a scroll container has more content to the left or right. Measured
 * before the first paint, so anything that depends on it (the caption row
 * under the canvas) is there from the start and never pops in.
 */
function useHorizontalOverflow(ref: RefObject<HTMLDivElement | null>) {
  const [more, setMore] = useState({ left: false, right: false });
  useLayoutEffect(() => {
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
    if (el.firstElementChild) observer.observe(el.firstElementChild);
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
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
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
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <path d="M3 8a5 5 0 1 0 1.5-3.5" strokeLinecap="round" />
      <path d="M3 2.5V5h2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
      <path d="M4 4l8 8M12 4l-8 8" />
    </svg>
  );
}

function FullscreenIcon({ exit }: { exit: boolean }) {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {exit ? <path d="M6 2v4H2M10 2v4h4M6 14v-4H2M10 14v-4h4" /> : <path d="M2 6V2h4M14 6V2h-4M2 10v4h4M14 10v4h-4" />}
    </svg>
  );
}
