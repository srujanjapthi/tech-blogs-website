import { useCallback, useEffect, useId, useMemo, useRef, useState, type CSSProperties } from 'react';
import { Link, useLocation, useNavigationType, useParams } from 'react-router';
import { prefetchProps } from '@/content/prefetch';
import { getTrack, lessonKey, lessonPath, locateLesson, resolveLessonTarget, trackPath } from '@/content/registry';
import type { LessonContent, LessonMeta, Track } from '@/content/types';
import { recordVisit, setLessonComplete, useProgress } from '@/features/progress/progressStore';
import { NotFoundPage } from '@/features/misc/NotFoundPage';
import { LevelTag } from '@/components/LevelTag';
import { Inline, LessonLinkComponentContext, LessonLinkContext, paragraphs } from '@/lib/inline';
import { buildsOn, comesUpIn } from './lessonGraph';
import { LessonPreviewLink } from './LessonPreview';
import { BuildsOn, ComesUpNext } from './LessonConnections';
import { BlockView } from './blocks/Blocks';
import { CurriculumNav, PanelIcon, PinIcon } from './CurriculumNav';
import {
  jumpToSection,
  resumeCandidate,
  saveReadingPosition,
  setLessonCompleteByReader,
  useSidebar,
  wasUnmarkedByReader,
} from './readingState';
import { usePrefersReducedMotion } from '@/lib/hooks';
import { OnThisPage } from './OnThisPage';
import { ReadingBar } from './ReadingBar';
import { READING_TARGET_ATTR } from './useReadingProgress';
import { SelectionMenu } from './SelectionMenu';
import { SmoothSelection } from './SmoothSelection';
import { LessonActions } from './LessonActions';
import { useHighlightFromUrl } from './textHighlight';
import { EXPLAIN_SECTION_ID, REFERENCES_SECTION_ID, TAKEAWAYS_SECTION_ID, lessonOutline, useActiveSection } from './sections';
import { preloadLessonContent, useLessonContent } from './useLessonContent';
import { LESSON_BODY_ATTR, useLessonScroll, willRestorePosition } from './useLessonScroll';
import styles from './LessonPage.module.css';

/** The "Continue reading" offer for the lesson shown: which section, and whether it has been used up. */
interface ResumeState {
  key: string | null;
  id: string | null;
  dismissed: boolean;
}

export function LessonPage() {
  const { trackId, slug } = useParams();
  const articleRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const track = getTrack(trackId);
  const location = track ? locateLesson(track, slug) : undefined;
  const lesson = location?.lesson;
  const loaded = useLessonContent(lesson);
  const content = loaded.status === 'ready' ? loaded.content : null;
  const outline = useMemo(() => (content ? lessonOutline(content) : null), [content]);
  const sectionIds = useMemo(() => outline?.sections.map((s) => s.id) ?? [], [outline]);
  const activeSection = useActiveSection(sectionIds);
  const sidebar = useSidebar();
  const progress = useProgress();
  const routerLocation = useLocation();
  const navigationType = useNavigationType();
  const [resizing, setResizing] = useState(false);
  // While collapsed, hovering the "show sidebar" button slides the outline out over the page (a peek).
  const [peek, setPeek] = useState(false);
  const peekTimer = useRef(0);
  const schedulePeek = useCallback((open: boolean, delay: number) => {
    window.clearTimeout(peekTimer.current);
    peekTimer.current = window.setTimeout(() => setPeek(open), delay);
  }, []);
  useEffect(() => () => window.clearTimeout(peekTimer.current), []);
  useEffect(() => {
    if (!sidebar.collapsed) setPeek(false);
  }, [sidebar.collapsed]);
  useEffect(() => {
    if (!peek) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setPeek(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [peek]);
  const reducedMotion = usePrefersReducedMotion();
  const key = track && lesson ? lessonKey(track.id, lesson.slug) : null;
  const ready = loaded.status === 'ready';

  // Where the page lands (Back/Forward, links to a section) and focus on the new lesson's title.
  useLessonScroll({ ready, lessonId: key, titleRef });

  /*
   * "Continue reading": decided once per lesson, in the first frame, so its
   * space is part of the page from the start. Once used (clicked, or the reader
   * gets there by scrolling) it fades out but keeps its space: removing it
   * would pull everything below it up while the reader is reading.
   */
  const initialResume = (k: string | null): ResumeState => ({
    key: k,
    id: k && !window.location.hash ? resumeCandidate(k, progress.completed.includes(k)) : null,
    dismissed: false,
  });
  const [resume, setResume] = useState<ResumeState>(() => initialResume(key));
  if (resume.key !== key) setResume(initialResume(key));
  const resumeSection = resume.id && outline ? outline.sections.find((s) => s.id === resume.id) : undefined;
  const resumeUsable = resumeSection !== undefined && resumeSection.id !== outline?.sections[0]?.id;

  // Remember the section being read (not the first one: that is just "the start"), and stop
  // offering to resume once the reader gets there.
  useEffect(() => {
    if (!key || !activeSection || !outline) return;
    saveReadingPosition(key, activeSection === outline.sections[0]?.id ? null : activeSection);
    if (activeSection === resume.id && !resume.dismissed) setResume((r) => ({ ...r, dismissed: true }));
  }, [key, activeSection, outline, resume.id, resume.dismissed]);

  // Opening a shared passage link scrolls to and selects that passage (not when Back returns to a remembered position).
  const restoring = willRestorePosition(routerLocation.key, routerLocation.pathname, navigationType);
  useHighlightFromUrl(articleRef, ready && !restoring, lesson?.slug ?? '');

  const resolveLesson = useCallback(
    (target: string) => (track ? resolveLessonTarget(track, target) : null),
    [track],
  );

  useEffect(() => {
    if (track && lesson) recordVisit(lessonKey(track.id, lesson.slug));
  }, [track, lesson]);

  useEffect(() => {
    if (lesson) document.title = `${lesson.title} · Blueprint`;
  }, [lesson]);

  // Printing always uses the light palette (dark text on white paper), whatever the theme on screen.
  useEffect(() => {
    const root = document.documentElement;
    let previous: string | undefined;
    let switched = false;
    const before = () => {
      previous = root.dataset.theme;
      switched = true;
      root.dataset.theme = 'light';
    };
    const after = () => {
      if (!switched) return;
      switched = false;
      if (previous === undefined) delete root.dataset.theme;
      else root.dataset.theme = previous;
    };
    window.addEventListener('beforeprint', before);
    window.addEventListener('afterprint', after);
    return () => {
      after();
      window.removeEventListener('beforeprint', before);
      window.removeEventListener('afterprint', after);
    };
  }, []);

  // Once this lesson is showing, quietly fetch the next one so "Next lesson" opens complete and instantly.
  const nextLesson = location?.next ?? null;
  useEffect(() => (ready ? preloadLessonContent(nextLesson) : undefined), [ready, nextLesson]);

  if (!track || !location || !lesson) return <NotFoundPage />;

  const total = track.modules.reduce((n, m) => n + m.lessons.length, 0);

  return (
    <div
      className={styles.layout}
      data-collapsed={sidebar.collapsed}
      data-resizing={resizing}
      style={{ '--sidebar-width': `${sidebar.width}px` } as CSSProperties}
    >
      {/* While the sidebar is collapsed, this stays pinned to the left edge so it can always be brought back. */}
      {sidebar.collapsed && (
        <button
          type="button"
          data-print-hide
          className={styles.sidebarTab}
          data-peek={peek}
          onClick={() => sidebar.setCollapsed(false)}
          onPointerEnter={(e) => e.pointerType === 'mouse' && schedulePeek(true, 120)}
          onPointerLeave={(e) => e.pointerType === 'mouse' && schedulePeek(false, 260)}
          aria-label={`Show sidebar. You are on lesson ${location.index + 1}, ${lesson.title}, in ${location.module.title}.`}
          title={peek ? 'Click to keep the sidebar open (Ctrl+\\)' : `${location.module.title} · ${lesson.title}. Hover to look, click to pin (Ctrl+\\).`}
        >
          {/* While the sidebar peeks out, this same button sits on top of it: one click pins it. */}
          {peek ? <PinIcon /> : <PanelIcon />}
          <span className={styles.sidebarTabLabel}>{peek ? 'Pin sidebar' : 'Lessons'}</span>
        </button>
      )}
      <CurriculumNav
        track={track}
        currentSlug={lesson.slug}
        width={sidebar.width}
        collapsed={sidebar.collapsed}
        onWidthChange={sidebar.setWidth}
        onCollapse={() => sidebar.setCollapsed(true)}
        onResizing={setResizing}
        peek={sidebar.collapsed && peek}
        onPeekHover={(inside) => schedulePeek(inside, inside ? 0 : 260)}
      />

      <ReadingBar
        sections={outline?.sections ?? null}
        activeSection={activeSection}
        minutes={lesson.minutes}
        track={track}
        currentSlug={lesson.slug}
      />

      <article
        ref={articleRef}
        id="lesson-content"
        tabIndex={-1}
        aria-labelledby="lesson-title"
        className={styles.article}
        {...{ [READING_TARGET_ATTR]: '' }}
      >
        <SelectionMenu containerRef={articleRef} />
        <SmoothSelection containerRef={articleRef} />
        <header className={styles.header}>
          <div className={styles.headerTop}>
          <nav className={styles.breadcrumb} aria-label="Breadcrumb">
            <Link viewTransition to={trackPath(track.id)}>{track.title}</Link>
            <span aria-hidden="true">/</span>
            <span>{location.module.title}</span>
          </nav>
          </div>
          <h1 ref={titleRef} id="lesson-title" tabIndex={-1} className={styles.title}>
            {lesson.title}
          </h1>
          <p className={styles.summary}>{lesson.summary}</p>
          <div className={styles.meta}>
            <LevelTag level={lesson.level} />
            <span>{lesson.minutes} min</span>
            <span>
              Lesson {location.index + 1} of {total}
            </span>
            {/* Present from the first frame (copying waits for the text), so the row never grows. */}
            {key && (
              <LessonActions
                lesson={lesson}
                content={content}
                lessonKey={key}
                activeSection={activeSection}
                activeSectionTitle={outline?.sections.find((s) => s.id === activeSection)?.title}
              />
            )}
          </div>
          {resume.id && (
            <button
              type="button"
              className={styles.resume}
              data-shown={resumeUsable && !resume.dismissed}
              tabIndex={resumeUsable && !resume.dismissed ? undefined : -1}
              aria-hidden={resumeUsable && !resume.dismissed ? undefined : true}
              onClick={() => {
                if (!resumeSection) return;
                setResume((r) => ({ ...r, dismissed: true }));
                jumpToSection(resumeSection.id, reducedMotion);
              }}
            >
              <span className={styles.resumeLabel}>Continue reading</span>
              <span className={styles.resumeTitle}>{resumeSection?.title ?? ' '}</span>
              <span aria-hidden="true">↓</span>
            </button>
          )}
          <BuildsOn lessons={buildsOn(track.id, lesson.slug)} currentTrackId={track.id} />
        </header>

        <LessonLinkContext.Provider value={resolveLesson}>
        <LessonLinkComponentContext.Provider value={LessonPreviewLink}>
          {loaded.status === 'loading' && <LessonSkeleton />}
          {loaded.status === 'error' && (
            <div className={styles.status} role="alert">
              This lesson couldn’t load. Check your connection and refresh the page.
            </div>
          )}
          {content && outline && <LessonBody content={content} headingIds={outline.headingIds} />}
          {content && <ComesUpNext lessons={comesUpIn(track.id, lesson.slug)} />}
        </LessonLinkComponentContext.Provider>
        </LessonLinkContext.Provider>

        {/* Only once the lesson is there: shown under a loading placeholder, it would flash and then be pushed away. */}
        {content && (
          <div data-print-hide>
            <LessonFooter track={track} lesson={lesson} previous={location.previous} next={location.next} />
          </div>
        )}
      </article>

      <aside className={styles.rail} aria-label="On this page" data-print-hide>
        {outline && <OnThisPage sections={outline.sections} activeSection={activeSection} minutes={lesson.minutes} />}
      </aside>
    </div>
  );
}

/** Placeholder shown only if a lesson takes a moment to load; it fades in after a short delay so fast loads never flash. */
function LessonSkeleton() {
  return (
    <div className={styles.skeleton} aria-busy="true" aria-label="Loading lesson">
      <span style={{ width: '92%' }} />
      <span style={{ width: '86%' }} />
      <span style={{ width: '64%' }} />
      <span className={styles.skeletonBlock} />
      <span style={{ width: '88%' }} />
      <span style={{ width: '72%' }} />
    </div>
  );
}

function LessonBody({ content, headingIds }: { content: LessonContent; headingIds: ReadonlyMap<number, string> }) {
  if (content.blocks.length === 0) {
    return (
      <div className={styles.status}>
        This lesson is still being written. The rest of the curriculum is available from the menu.
      </div>
    );
  }
  // Lesson content is never hidden behind scroll animations: the body fades in once, as a whole.
  return (
    <div className={styles.body} {...LESSON_BODY_ATTR}>
      {content.blocks.map((block, i) => (
        <BlockView key={i} block={block} anchorId={headingIds.get(i)} />
      ))}

      {/* The closing part of every lesson: the same label style and position for each section. */}
      {content.explainIt && (
        <section className={`${styles.closing} ${styles.closingFirst} ${styles.explain}`} aria-labelledby={EXPLAIN_SECTION_ID}>
          <h2 id={EXPLAIN_SECTION_ID} className={styles.sectionLabel}>
            Explain it out loud
          </h2>
          <p className={styles.closingHint}>Try saying this in your own words, as if to a teammate. If you can, you understand it.</p>
          <blockquote>
            {paragraphs(content.explainIt).map((p, i) => (
              <p key={i}>
                <Inline text={p} />
              </p>
            ))}
          </blockquote>
        </section>
      )}

      <section
        className={`${styles.closing} ${content.explainIt ? '' : styles.closingFirst} ${styles.takeaways}`}
        aria-labelledby={TAKEAWAYS_SECTION_ID}
      >
        <h2 id={TAKEAWAYS_SECTION_ID} className={styles.sectionLabel}>
          Remember this
        </h2>
        <ul>
          {content.takeaways.map((t, i) => (
            <li key={i}>
              <Inline text={t} />
            </li>
          ))}
        </ul>
      </section>

      {content.references && content.references.length > 0 && (
        <section className={`${styles.closing} ${styles.references}`} aria-labelledby={REFERENCES_SECTION_ID}>
          <h2 id={REFERENCES_SECTION_ID} className={styles.sectionLabel}>
            Go deeper
          </h2>
          <p className={styles.closingHint}>Optional reading from the original sources, if you want more depth than this lesson.</p>
          <ul>
            {content.references.map((ref) => (
              <li key={ref.url}>
                <a href={ref.url} target="_blank" rel="noopener noreferrer" className={styles.referenceLink}>
                  {ref.title}
                  <ExternalIcon />
                </a>
                <span className={styles.referenceMeta}>
                  {ref.source}
                  {ref.note && (
                    <>
                      {' · '}
                      <Inline text={ref.note} />
                    </>
                  )}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function ExternalIcon() {
  return (
    <svg width="11" height="11" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 3H3v10h10v-3M9 3h4v4M13 3L7 9" />
    </svg>
  );
}

interface LessonFooterProps {
  track: Track;
  lesson: LessonMeta;
  previous: LessonMeta | null;
  next: LessonMeta | null;
}

function LessonFooter({ track, lesson, previous, next }: LessonFooterProps) {
  const progress = useProgress();
  const key = lessonKey(track.id, lesson.slug);
  const complete = progress.completed.includes(key);
  // "Next lesson" marks this lesson complete, and says so, unless the reader deliberately marked it not done.
  const autoComplete = next !== null && !complete && !wasUnmarkedByReader(key);
  const hintId = useId();

  return (
    <footer className={styles.footer}>
      <div className={styles.completeRow}>
        <button
          type="button"
          className={styles.completeButton}
          data-complete={complete}
          aria-pressed={complete}
          onClick={() => setLessonCompleteByReader(key, !complete)}
        >
          <span className={styles.check} aria-hidden="true">
            {complete && (
              <svg viewBox="0 0 16 16" width="12" height="12">
                <path className={styles.tick} pathLength={1} d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </span>
          {complete ? 'Completed' : 'Mark as complete'}
        </button>
        <p id={hintId} className={styles.completeHint}>
          {autoComplete ? 'Going on to the next lesson also marks this one complete.' : ''}
        </p>
      </div>

      <div className={styles.pager}>
        {previous ? (
          <Link viewTransition to={lessonPath(track.id, previous.slug)} className={styles.pagerLink} {...prefetchProps(previous)}>
            <span className={styles.pagerLabel}>Previous</span>
            <span>{previous.title}</span>
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link viewTransition
            to={lessonPath(track.id, next.slug)}
            className={`${styles.pagerLink} ${styles.pagerNext}`}
            aria-describedby={autoComplete ? hintId : undefined}
            onClick={() => {
              if (autoComplete) setLessonComplete(key, true);
            }}
            {...prefetchProps(next)}
          >
            <span className={styles.pagerLabel}>Next lesson</span>
            <span>{next.title}</span>
          </Link>
        )}
      </div>
    </footer>
  );
}
