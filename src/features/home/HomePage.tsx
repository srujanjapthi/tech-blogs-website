import { useEffect, useRef } from 'react';
import { Link } from 'react-router';
import { DEFAULT_TRACK, flattenLessons, lessonPath, trackPath } from '@/content/registry';
import { DiagramPlayer } from '@/engine/diagram';
import { useRevealChildren } from '@/lib/reveal';
import { requestJourney } from './requestJourney';
import styles from './HomePage.module.css';

const PRINCIPLES = [
  {
    title: 'Watch it happen',
    text: 'Every concept is an animated diagram you step through at your own pace. Requests visibly travel, servers fill up, caches hit and miss.',
  },
  {
    title: 'Play with it',
    text: 'Labs let you push a system until it breaks: crank up traffic, crash a server, shrink a cache. You learn the limits by finding them.',
  },
  {
    title: 'Explain it',
    text: 'Each lesson ends with a short script to say out loud. If you can explain it to a teammate, you understand it.',
  },
];

export function HomePage() {
  const track = DEFAULT_TRACK;
  const lessons = flattenLessons(track);
  const first = lessons[0]?.lesson;
  const projects = track.modules.find((m) => m.id === 'projects');

  const sectionsRef = useRef<HTMLDivElement>(null);
  useRevealChildren(sectionsRef);

  useEffect(() => {
    document.title = 'Blueprint · Learn System Design Step by Step';
  }, []);

  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <div className={styles.heroText}>
          <h1 className={styles.title}>
            System design,
            <br />
            one small step at a time.
          </h1>
          <p className={styles.lead}>
            Start from what happens when you open a website. End by designing a deployment platform, a collaborative editor and an AI assistant. No big leaps along the way.
          </p>
          <div className={styles.actions}>
            {first && (
              <Link to={lessonPath(track.id, first.slug)} className={styles.primary}>
                Start learning
              </Link>
            )}
            <Link to={trackPath(track.id)} className={styles.secondary}>
              See all {lessons.length} lessons
            </Link>
          </div>
        </div>
        <div className={styles.heroDemo}>
          <DiagramPlayer spec={requestJourney} autoplay loop />
        </div>
      </section>

      <div ref={sectionsRef}>
      <section className={styles.section} aria-labelledby="how-heading">
        <h2 id="how-heading" className={styles.sectionTitle}>
          How you learn here
        </h2>
        <div className={styles.principles}>
          {PRINCIPLES.map((p, i) => (
            <div key={p.title} className={styles.principle}>
              <span className={styles.principleNumber}>{String(i + 1).padStart(2, '0')}</span>
              <h3>{p.title}</h3>
              <p>{p.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className={styles.section} aria-labelledby="path-heading">
        <div className={styles.sectionHead}>
          <h2 id="path-heading" className={styles.sectionTitle}>
            The path
          </h2>
          <p className={styles.sectionLead}>Nine modules. Each lesson assumes only what came before it.</p>
        </div>
        <ol className={styles.path}>
          {track.modules.map((module, i) => (
            <li key={module.id}>
              <Link to={lessonPath(track.id, module.lessons[0]!.slug)} className={styles.pathItem}>
                <span className={styles.pathNumber}>{String(i + 1).padStart(2, '0')}</span>
                <span className={styles.pathText}>
                  <span className={styles.pathTitle}>{module.title}</span>
                  <span className={styles.pathSummary}>{module.summary}</span>
                </span>
                <span className={styles.pathCount}>{module.lessons.length} lessons</span>
              </Link>
            </li>
          ))}
        </ol>
      </section>

      {projects && (
        <section className={styles.section} aria-labelledby="projects-heading">
          <div className={styles.sectionHead}>
            <h2 id="projects-heading" className={styles.sectionTitle}>
              Real projects, end to end
            </h2>
            <p className={styles.sectionLead}>Requirements, estimates, APIs, data models, architecture and the optimizations that matter.</p>
          </div>
          <ul className={styles.projects}>
            {projects.lessons
              .filter((l) => l.slug.startsWith('design-'))
              .map((lesson) => (
                <li key={lesson.slug}>
                  <Link to={lessonPath(track.id, lesson.slug)} className={styles.project}>
                    <span className={styles.projectTitle}>{lesson.title.replace(/^Project: /, '')}</span>
                    <span className={styles.projectSummary}>{lesson.summary}</span>
                  </Link>
                </li>
              ))}
          </ul>
        </section>
      )}

      </div>
    </div>
  );
}
