import { useEffect, useRef } from 'react';
import { Link, useParams } from 'react-router';
import { prefetchProps } from '@/content/prefetch';
import { flattenLessons, getTrack, lessonKey, lessonPath } from '@/content/registry';
import { CourseIcon } from '@/components/CourseIcon';
import { LevelTag } from '@/components/LevelTag';
import { useRevealChildren } from '@/lib/reveal';
import { useProgress } from '@/features/progress/progressStore';
import { NotFoundPage } from '@/features/misc/NotFoundPage';
import styles from './TrackPage.module.css';

export function TrackPage() {
  const { trackId } = useParams();
  const track = getTrack(trackId);
  const progress = useProgress();
  const modulesRef = useRef<HTMLOListElement>(null);
  useRevealChildren(modulesRef, [track?.id]);

  useEffect(() => {
    if (track) document.title = `${track.title} · Blueprint`;
  }, [track]);

  if (!track) return <NotFoundPage />;

  const lessons = flattenLessons(track);
  const completed = lessons.filter(({ lesson }) => progress.completed.includes(lessonKey(track.id, lesson.slug))).length;
  const resume =
    lessons.find(({ lesson }) => lessonKey(track.id, lesson.slug) === progress.lastVisited) ??
    lessons.find(({ lesson }) => !progress.completed.includes(lessonKey(track.id, lesson.slug))) ??
    lessons[0];
  const totalMinutes = lessons.reduce((n, { lesson }) => n + lesson.minutes, 0);

  return (
    <div className={styles.page}>
      <header className={styles.hero}>
        <div className={styles.heroTop}>
          <CourseIcon icon={track.icon} />
          <span className={styles.eyebrow}>Course · {track.category}</span>
        </div>
        <h1 className={styles.title}>{track.title}</h1>
        <p className={styles.description}>{track.description}</p>

        {track.status === 'available' ? (
          <div className={styles.heroRow}>
            {resume && (
              <Link viewTransition to={lessonPath(track.id, resume.lesson.slug)} className={styles.primary}>
                {completed > 0 || lessonKey(track.id, resume.lesson.slug) === progress.lastVisited ? 'Continue' : 'Start the first lesson'}
                <span className={styles.resumeTitle}>{resume.lesson.title}</span>
              </Link>
            )}
            <dl className={styles.facts}>
              <div>
                <dt>Modules</dt>
                <dd>{track.modules.length}</dd>
              </div>
              <div>
                <dt>Lessons</dt>
                <dd>{lessons.length}</dd>
              </div>
              <div>
                <dt>Hours</dt>
                <dd>{Math.round(totalMinutes / 60)}</dd>
              </div>
              <div>
                <dt>Completed</dt>
                <dd>
                  {completed}/{lessons.length}
                </dd>
              </div>
            </dl>
          </div>
        ) : (
          <p className={styles.soon}>This course is being written and will be available soon.</p>
        )}
      </header>

      <ol ref={modulesRef} className={styles.modules}>
        {track.modules.map((module, mi) => {
          const done = module.lessons.filter((l) => progress.completed.includes(lessonKey(track.id, l.slug))).length;
          return (
            <li key={module.id} className={styles.module}>
              <div className={styles.moduleHead}>
                <span className={styles.moduleNumber}>Module {String(mi + 1).padStart(2, '0')}</span>
                <h2 className={styles.moduleTitle}>{module.title}</h2>
                <p className={styles.moduleSummary}>{module.summary}</p>
                <div className={styles.moduleProgress} aria-label={`${done} of ${module.lessons.length} lessons completed`}>
                  <span style={{ width: `${(done / module.lessons.length) * 100}%` }} />
                </div>
              </div>
              <ol className={styles.lessons}>
                {module.lessons.map((lesson, li) => {
                  const complete = progress.completed.includes(lessonKey(track.id, lesson.slug));
                  return (
                    <li key={lesson.slug}>
                      <Link viewTransition to={lessonPath(track.id, lesson.slug)} className={styles.lesson} {...prefetchProps(lesson)}>
                        <span className={styles.lessonNumber} data-complete={complete}>
                          {mi + 1}.{li + 1}
                        </span>
                        <span className={styles.lessonText}>
                          <span className={styles.lessonTitle}>
                            {lesson.title}
                            {complete && <span className="visually-hidden"> (completed)</span>}
                          </span>
                          <span className={styles.lessonSummary}>{lesson.summary}</span>
                        </span>
                        <span className={styles.lessonMeta}>
                          <LevelTag level={lesson.level} />
                          <span>{lesson.minutes} min</span>
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ol>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
