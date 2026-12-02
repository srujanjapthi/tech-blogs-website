import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router';
import { DEFAULT_TRACK, TRACKS, flattenLessons, getTrack, lessonPath, locateLesson, trackPath } from '@/content/registry';
import type { Level, Track } from '@/content/types';
import { CourseIcon } from '@/components/CourseIcon';
import { DiagramPlayer } from '@/engine/diagram';
import { LAB_IDS } from '@/labs/registry';
import { useRevealChildren } from '@/lib/reveal';
import { SectionLink } from '@/lib/sectionLink';
import { useProgress, type Progress } from '@/features/progress/progressStore';
import { courseResume, overallResume } from '@/features/progress/resume';
import { ConceptArt, PrincipleIcon, type ConceptArtName } from './ConceptArt';
import { requestJourney } from './requestJourney';
import styles from './HomePage.module.css';

const PRINCIPLES = [
  {
    icon: 'step',
    label: 'Step through it',
    text: 'Every concept is a diagram you move through one step at a time, forwards and back. Each step shows the real request, file or command at that moment.',
  },
  {
    icon: 'lab',
    label: 'Push it until it breaks',
    text: 'Labs let you change the inputs and watch the system react: add traffic, crash a server, reorder a Dockerfile, roll out a broken version.',
  },
  {
    icon: 'explain',
    label: 'Explain it back',
    text: 'Each lesson ends with the points to remember and a short script to say out loud. If you can explain it to a teammate, you understand it.',
  },
] as const;

/** A few concepts to show on the home page, each with a small drawing. Missing lessons are skipped. */
const FEATURED: { track: string; slug: string; art: ConceptArtName; text: string }[] = [
  { track: 'system-design', slug: 'load-balancers', art: 'load-balancing', text: 'Spread requests across servers, and keep going when one fails.' },
  { track: 'system-design', slug: 'caching-fundamentals', art: 'caching', text: 'Answer from memory first, and fall back to the database on a miss.' },
  { track: 'low-level-design', slug: 'strategy', art: 'strategy', text: 'Swap one way of doing a job for another without touching the code that uses it.' },
  { track: 'low-level-design', slug: 'observer', art: 'observer', text: 'One object changes, and everything that asked to know hears about it.' },
  { track: 'docker', slug: 'image-layers-and-storage', art: 'image-layers', text: 'Read-only layers shared between images, with a thin writable layer on top.' },
  { track: 'docker', slug: 'build-cache-and-layer-order', art: 'build-cache', text: 'Why one line in the wrong place turns a two-second build into two minutes.' },
  { track: 'kubernetes', slug: 'replicasets-and-deployments', art: 'self-healing', text: 'A Pod dies, a controller notices, and a replacement starts on its own.' },
  { track: 'kubernetes', slug: 'rolling-updates-and-rollbacks', art: 'rolling-update', text: 'Replace every Pod with a new version while the app keeps serving.' },
];

/** Course cards list this many modules, then "+N more", so long courses keep cards compact. */
const MODULES_SHOWN = 4;
/** Above this many courses, a category filter appears above the course grid. */
const FILTER_FROM = 5;

const LEVEL_NAMES: Record<Level, string> = { beginner: 'Beginner', intermediate: 'Intermediate', advanced: 'Advanced' };

const ALL_LESSONS = TRACKS.flatMap((track) => flattenLessons(track).map((entry) => ({ track, ...entry })));
const PROJECTS = ALL_LESSONS.filter(({ lesson }) => lesson.title.startsWith('Project: '));
const CATEGORIES = [...new Set(TRACKS.map((t) => t.category))];

function courseStats(track: Track) {
  const lessons = flattenLessons(track).map((e) => e.lesson);
  const minutes = lessons.reduce((sum, l) => sum + l.minutes, 0);
  const levels = (['beginner', 'intermediate', 'advanced'] as const).filter((lvl) => lessons.some((l) => l.level === lvl));
  const range =
    levels.length > 1
      ? `${LEVEL_NAMES[levels[0]!]} to ${LEVEL_NAMES[levels[levels.length - 1]!].toLowerCase()}`
      : LEVEL_NAMES[levels[0] ?? 'beginner'];
  return { lessons: lessons.length, hours: Math.max(1, Math.round(minutes / 60)), range };
}

/** Every course by name ("System Design, Low-Level Design, Docker and Kubernetes"); beyond four, "and N more". */
function courseList(): string {
  const names = TRACKS.map((t) => t.title);
  if (names.length <= 4) return names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}` : (names[0] ?? '');
  return `${names.slice(0, 4).join(', ')} and ${names.length - 4} more`;
}

/** Projects listed before "Show all", so the home page stays a page and not a catalogue. */
const PROJECTS_SHOWN = 6;

export function HomePage() {
  const progress = useProgress();
  const sectionsRef = useRef<HTMLDivElement>(null);
  useRevealChildren(sectionsRef);

  useEffect(() => {
    document.title = 'Blueprint · Learn to Build Software Systems, Step by Step';
  }, []);

  const resume = useMemo(() => overallResume(progress), [progress]);

  const first = DEFAULT_TRACK.modules[0]?.lessons[0];

  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <div className={styles.heroText}>
          <p className={styles.eyebrow}>
            <span className={styles.eyebrowDot} aria-hidden="true" />
            Interactive courses
          </p>
          <h1 className={styles.title}>
            Learn to build software systems, <em>one small step at a time.</em>
          </h1>
          <p className={styles.lead}>
            Animated diagrams you step through, labs you can break, and plain explanations. Courses on {courseList()}.
          </p>
          <div className={styles.actions}>
            {resume ? (
              <Link to={lessonPath(resume.track.id, resume.lesson.slug)} className={styles.primary} viewTransition>
                <span className={styles.primaryLabel}>{resume.kind === 'start' ? `Start ${resume.track.title}` : 'Continue'}</span>
                <span className={styles.primaryDetail}>
                  {resume.kind === 'start' ? resume.lesson.title : `${resume.track.title} · ${resume.number} ${resume.lesson.title}`}
                </span>
              </Link>
            ) : (
              first && (
                <Link to={lessonPath(DEFAULT_TRACK.id, first.slug)} className={styles.primary} viewTransition>
                  Start with {DEFAULT_TRACK.title}
                </Link>
              )
            )}
            <SectionLink to="#courses" className={styles.secondary}>
              Browse courses
            </SectionLink>
          </div>
          <dl className={styles.facts}>
            <div>
              <dt>Courses</dt>
              <dd>{TRACKS.length}</dd>
            </div>
            <div>
              <dt>Lessons</dt>
              <dd>{ALL_LESSONS.length}</dd>
            </div>
            <div>
              <dt>Labs</dt>
              <dd>{LAB_IDS.length}</dd>
            </div>
          </dl>
        </div>
        <div className={styles.heroDemo}>
          <DiagramPlayer spec={requestJourney} autoplay loop />
        </div>
      </section>

      <div ref={sectionsRef}>
        <Courses progress={progress} />

        <section id="concepts" className={styles.section} aria-labelledby="concepts-heading">
          <div className={styles.sectionHead}>
            <h2 id="concepts-heading" className={styles.sectionTitle}>
              Concepts you will explore
            </h2>
            <p className={styles.sectionLead}>A few of the ideas the courses take apart, one step at a time.</p>
          </div>
          <ul className={styles.concepts}>
            {FEATURED.flatMap((f) => {
              const track = getTrack(f.track);
              const found = track && locateLesson(track, f.slug);
              if (!track || !found) return [];
              return [
                <li key={`${f.track}/${f.slug}`}>
                  <Link to={lessonPath(track.id, f.slug)} className={styles.concept} viewTransition>
                    <span className={styles.conceptArt}>
                      <ConceptArt name={f.art} />
                    </span>
                    <span className={styles.conceptCourse}>{track.title}</span>
                    <span className={styles.conceptTitle}>{found.lesson.title}</span>
                    <span className={styles.conceptText}>{f.text}</span>
                  </Link>
                </li>,
              ];
            })}
          </ul>
        </section>

        <section id="how-it-works" className={styles.section} aria-labelledby="how-heading">
          <div className={styles.sectionHead}>
            <h2 id="how-heading" className={styles.sectionTitle}>
              How you learn here
            </h2>
          </div>
          <ol className={styles.principles}>
            {PRINCIPLES.map((p, i) => (
              <li key={p.label} className={styles.principle}>
                <div className={styles.principleTop}>
                  <PrincipleIcon name={p.icon} />
                  <span className={styles.principleNumber}>{String(i + 1).padStart(2, '0')}</span>
                </div>
                <h3>{p.label}</h3>
                <p>{p.text}</p>
              </li>
            ))}
          </ol>
        </section>

        {PROJECTS.length > 0 && <Projects />}
      </div>
    </div>
  );
}

function Courses({ progress }: { progress: Progress }) {
  const [category, setCategory] = useState('all');
  const [filtered, setFiltered] = useState(false);
  const showFilter = TRACKS.length >= FILTER_FROM && CATEGORIES.length > 1;
  const shown = category === 'all' ? TRACKS : TRACKS.filter((t) => t.category === category);

  return (
    <section id="courses" className={styles.section} aria-labelledby="courses-heading">
      <div className={styles.sectionHead}>
        <h2 id="courses-heading" className={styles.sectionTitle}>
          Courses
        </h2>
        {showFilter ? (
          <Filter
            label="Show courses in"
            options={[{ id: 'all', title: 'All' }, ...CATEGORIES.map((c) => ({ id: c, title: c }))]}
            value={category}
            onChange={(id) => {
              setCategory(id);
              setFiltered(true);
            }}
          />
        ) : (
          <p className={styles.sectionLead}>Each course stands on its own, and each lesson builds only on the ones before it.</p>
        )}
      </div>
      <ul className={styles.courses} key={category} data-filtered={filtered || undefined}>
        {shown.map((track) => (
          <li key={track.id}>
            <CourseCard track={track} progress={progress} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function CourseCard({ track, progress }: { track: Track; progress: Progress }) {
  const stats = courseStats(track);
  const resume = courseResume(track, progress);
  const done = resume?.done ?? 0;
  const percent = stats.lessons > 0 ? Math.round((done / stats.lessons) * 100) : 0;
  const hidden = track.modules.length - MODULES_SHOWN;

  return (
    <article className={styles.course}>
      <div className={styles.courseTop}>
        <CourseIcon icon={track.icon} />
        <span className={styles.courseCategory}>{track.category}</span>
      </div>
      <h3 className={styles.courseTitle}>
        <Link to={trackPath(track.id)} className={styles.courseLink} viewTransition>
          {track.title}
        </Link>
      </h3>
      <p className={styles.courseTagline}>{track.tagline}</p>
      <p className={styles.courseMeta}>
        {stats.lessons} lessons <span aria-hidden="true">·</span> about {stats.hours} hours <span aria-hidden="true">·</span>{' '}
        {stats.range}
      </p>
      <ol className={styles.courseModules}>
        {track.modules.slice(0, MODULES_SHOWN).map((m, mi) => (
          <li key={m.id}>
            <span className={styles.courseModuleNumber}>{String(mi + 1).padStart(2, '0')}</span>
            {m.title}
          </li>
        ))}
        {hidden > 0 && (
          <li className={styles.courseMore}>
            <span className={styles.courseModuleNumber} aria-hidden="true" />+ {hidden} more {hidden === 1 ? 'module' : 'modules'}
          </li>
        )}
      </ol>
      <div className={styles.courseFooter}>
        {done > 0 ? (
          <div className={styles.courseProgress}>
            <span>{done === stats.lessons ? 'Finished' : `${done} of ${stats.lessons} done`}</span>
            <span className={styles.courseBar} aria-hidden="true">
              <span style={{ width: `${percent}%` }} />
            </span>
          </div>
        ) : (
          <span className={styles.courseHint}>{track.modules.length} modules</span>
        )}
        {resume && (
          <Link
            to={resume.kind === 'finished' ? trackPath(track.id) : lessonPath(track.id, resume.lesson.slug)}
            className={styles.courseStart}
            viewTransition
          >
            {resume.kind === 'finished' ? 'Review course' : resume.kind === 'continue' ? 'Continue' : 'Start'}
            <span aria-hidden="true"> →</span>
          </Link>
        )}
      </div>
    </article>
  );
}

function Filter({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { id: string; title: string; count?: number }[];
  value: string;
  onChange: (id: string) => void;
}) {
  return (
    <div className={styles.filter} role="group" aria-label={label}>
      {options.map((o) => (
        <button key={o.id} type="button" className={styles.filterButton} aria-pressed={value === o.id} onClick={() => onChange(o.id)}>
          {o.title}
          {o.count !== undefined && <span className={styles.filterCount}>{o.count}</span>}
        </button>
      ))}
    </div>
  );
}

function Projects() {
  const [course, setCourse] = useState('all');
  const [expanded, setExpanded] = useState(false);
  const [filtered, setFiltered] = useState(false);
  const matching = course === 'all' ? PROJECTS : PROJECTS.filter((p) => p.track.id === course);
  const shown = expanded ? matching : matching.slice(0, PROJECTS_SHOWN);
  const coursesWithProjects = TRACKS.filter((t) => PROJECTS.some((p) => p.track.id === t.id));
  const countFor = (id: string) => PROJECTS.filter((p) => p.track.id === id).length;

  return (
    <section id="projects" className={styles.section} aria-labelledby="projects-heading">
      <div className={styles.sectionHead}>
        <h2 id="projects-heading" className={styles.sectionTitle}>
          Real projects, end to end
        </h2>
        {coursesWithProjects.length > 1 && (
          <Filter
            label="Show projects from"
            options={[
              { id: 'all', title: 'All', count: PROJECTS.length },
              ...coursesWithProjects.map((t) => ({ id: t.id, title: t.shortTitle, count: countFor(t.id) })),
            ]}
            value={course}
            onChange={(id) => {
              setCourse(id);
              setExpanded(false);
              setFiltered(true);
            }}
          />
        )}
      </div>
      <ul className={styles.projects} key={course} data-filtered={filtered || undefined}>
        {shown.map(({ track, lesson }) => (
          <li key={`${track.id}/${lesson.slug}`}>
            <Link to={lessonPath(track.id, lesson.slug)} className={styles.project} viewTransition>
              <span className={styles.projectCourse}>{track.title}</span>
              <span className={styles.projectTitle}>{lesson.title.replace(/^Project: /, '')}</span>
              <span className={styles.projectSummary}>{lesson.summary}</span>
              <span className={styles.projectArrow} aria-hidden="true">
                →
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {matching.length > shown.length && (
        <button type="button" className={styles.showAll} onClick={() => setExpanded(true)}>
          Show all {matching.length} projects
        </button>
      )}
    </section>
  );
}
