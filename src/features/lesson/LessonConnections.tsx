import { lessonPath } from '@/content/registry';
import type { LessonRef } from './lessonGraph';
import { LessonPreviewLink } from './LessonPreview';
import styles from './LessonConnections.module.css';

/** "Builds on": earlier lessons this one relies on, as small links with hover previews. */
export function BuildsOn({ lessons, currentTrackId }: { lessons: LessonRef[]; currentTrackId: string }) {
  if (lessons.length === 0) return null;
  return (
    <div className={styles.buildsOn}>
      <span className={styles.buildsLabel}>Builds on</span>
      <ul className={styles.chips}>
        {lessons.map(({ track, lesson }) => (
          <li key={`${track.id}/${lesson.slug}`}>
            <LessonPreviewLink href={lessonPath(track.id, lesson.slug)} className={styles.chip}>
              {lesson.title}
              {track.id !== currentTrackId && <span className={styles.chipCourse}> · {track.shortTitle}</span>}
            </LessonPreviewLink>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** "Where this comes up next": later lessons in the course that use this idea. */
export function ComesUpNext({ lessons }: { lessons: LessonRef[] }) {
  if (lessons.length === 0) return null;
  return (
    <section className={styles.next} aria-labelledby="comes-up-next">
      <h2 id="comes-up-next" className={styles.nextLabel}>
        Where this comes up next
      </h2>
      <ul className={styles.nextList}>
        {lessons.map(({ track, lesson, index }) => (
          <li key={`${track.id}/${lesson.slug}`}>
            <LessonPreviewLink href={lessonPath(track.id, lesson.slug)} className={styles.nextItem}>
              <span className={styles.nextNumber}>{index + 1}</span>
              <span className={styles.nextText}>
                <span className={styles.nextTitle}>{lesson.title}</span>
                <span className={styles.nextSummary}>{lesson.summary}</span>
              </span>
            </LessonPreviewLink>
          </li>
        ))}
      </ul>
    </section>
  );
}
