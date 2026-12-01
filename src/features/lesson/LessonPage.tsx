import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { Link, useParams } from 'react-router';
import { prefetchProps, prefetchWhenIdle } from '@/content/prefetch';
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
import { jumpToSection, readReadingPosition, saveReadingPosition, useSidebar } from './readingState';
import { usePrefersReducedMotion } from '@/lib/hooks';
import { OnThisPage } from './OnThisPage';
import { READING_TARGET_ATTR } from './useReadingProgress';
import { SelectionMenu } from './SelectionMenu';
import { SmoothSelection } from './SmoothSelection';
import { LessonActions } from './LessonActions';
import { useHighlightFromUrl } from './textHighlight';
import { EXPLAIN_SECTION_ID, REFERENCES_SECTION_ID, TAKEAWAYS_SECTION_ID, lessonOutline, useActiveSection } from './sections';
import { useLessonContent } from './useLessonContent';
import styles from './LessonPage.module.css';

export function LessonPage() {
  const { trackId, slug } = useParams();
  const articleRef = useRef<HTMLElement>(null);
  const track = getTrack(trackId);
  const location = track ? locateLesson(track, slug) : undefined;
  const lesson = location?.lesson;
  const loaded = useLessonContent(lesson);
  const outline = useMemo(() => (loaded.status === 'ready' ? lessonOutline(loaded.content) : null), [loaded]);
  const sectionIds = useMemo(() => outline?.sections.map((s) => s.id) ?? [], [outline]);
  const activeSection = useActiveSection(sectionIds);
  const sidebar = useSidebar();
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

  // Where the reader stopped last time in this lesson (unless they arrived with a link to a section).
  const [resumeId, setResumeId] = useState<string | null>(null);
  useEffect(() => {
    setResumeId(key && !window.location.hash ? readReadingPosition(key) : null);
  }, [key]);
  const resumeSection =
    resumeId && outline && resumeId !== outline.sections[0]?.id ? outline.sections.find((s) => s.id === resumeId) : undefined;

  // Remember the section being read, and stop offering to resume once the reader gets there.
  useEffect(() => {
    if (!key || !activeSection) return;
    saveReadingPosition(key, activeSection);
    if (activeSection === resumeId) setResumeId(null);
  }, [key, activeSection, resumeId]);
  // Opening a shared passage link scrolls to and selects that passage.
  useHighlightFromUrl(articleRef, loaded.status === 'ready', lesson?.slug ?? '');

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

  // Once this lesson is showing, quietly fetch the next one so "Next lesson" opens instantly.
  const nextLesson = location?.next ?? null;
  const ready = loaded.status === 'ready';
  useEffect(() => (ready ? prefetchWhenIdle(nextLesson) : undefined), [ready, nextLesson]);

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

      <article ref={articleRef} className={styles.article} {...{ [READING_TARGET_ATTR]: '' }}>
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
          <h1 className={styles.title}>{lesson.title}</h1>
          <p className={styles.summary}>{lesson.summary}</p>
          <div className={styles.meta}>
            <LevelTag level={lesson.level} />
            <span>{lesson.minutes} min</span>
            <span>
              Lesson {location.index + 1} of {total}
            </span>
            {loaded.status === 'ready' && key && (
              <LessonActions
                lesson={lesson}
                content={loaded.content}
                lessonKey={key}
                activeSection={activeSection}
                activeSectionTitle={outline?.sections.find((s) => s.id === activeSection)?.title}
              />
            )}
          </div>
          {resumeSection && (
            <button
              type="button"
              className={styles.resume}
              onClick={() => {
                jumpToSection(resumeSection.id, reducedMotion);
                setResumeId(null);
              }}
            >
              <span className={styles.resumeLabel}>Continue reading</span>
              <span className={styles.resumeTitle}>{resumeSection.title}</span>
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
          {loaded.status === 'ready' && outline && <LessonBody content={loaded.content} headingIds={outline.headingIds} />}
          {loaded.status === 'ready' && <ComesUpNext lessons={comesUpIn(track.id, lesson.slug)} />}
        </LessonLinkComponentContext.Provider>
        </LessonLinkContext.Provider>

        <div data-print-hide>
          <LessonFooter track={track} lesson={lesson} previous={location.previous} next={location.next} />
        </div>
      </article>

      <aside className={styles.rail} data-print-hide>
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
    <div className={styles.body}>
      {content.blocks.map((block, i) => (
        <BlockView key={i} block={block} anchorId={headingIds.get(i)} />
      ))}

      {content.explainIt && (
        <section className={styles.explain} aria-labelledby={EXPLAIN_SECTION_ID}>
          <h2 id={EXPLAIN_SECTION_ID} className={styles.sectionLabel}>
            Explain it out loud
          </h2>
          <p className={styles.explainHint}>Try saying this in your own words, as if to a teammate. If you can, you understand it.</p>
          <blockquote>
            {paragraphs(content.explainIt).map((p, i) => (
              <p key={i}>
                <Inline text={p} />
              </p>
            ))}
          </blockquote>
        </section>
      )}

      <section className={styles.takeaways} aria-labelledby={TAKEAWAYS_SECTION_ID}>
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
        <section className={styles.references} aria-labelledby={REFERENCES_SECTION_ID}>
          <h2 id={REFERENCES_SECTION_ID} className={styles.sectionLabel}>
            Go deeper
          </h2>
          <p className={styles.referencesHint}>Optional reading from the original sources, if you want more depth than this lesson.</p>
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

  return (
    <footer className={styles.footer}>
      <button
        type="button"
        className={styles.completeButton}
        data-complete={complete}
        aria-pressed={complete}
        onClick={() => setLessonComplete(key, !complete)}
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
            onClick={() => setLessonComplete(key, true)}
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
