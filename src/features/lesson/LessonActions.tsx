import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import type { LessonContent, LessonMeta } from '@/content/types';
import { setLessonComplete, useProgress } from '@/features/progress/progressStore';
import { CopyLessonButton } from './CopyLessonButton';
import styles from './LessonActions.module.css';

interface LessonActionsProps {
  lesson: LessonMeta;
  content: LessonContent;
  /** "track/slug", for marking the lesson done. */
  lessonKey: string;
  /** The section being read, for "Copy link to this section". */
  activeSection: string | null;
  activeSectionTitle: string | undefined;
}

/** The lesson's action group: copy the lesson, share it, and a small menu of extras. */
export function LessonActions({ lesson, content, lessonKey, activeSection, activeSectionTitle }: LessonActionsProps) {
  const [status, setStatus] = useState<string | null>(null);
  const statusTimer = useRef(0);
  useEffect(() => () => window.clearTimeout(statusTimer.current), []);

  const announce = (text: string) => {
    setStatus(text);
    window.clearTimeout(statusTimer.current);
    statusTimer.current = window.setTimeout(() => setStatus(null), 1800);
  };

  const lessonUrl = () => `${window.location.origin}${window.location.pathname}`;

  const copyText = async (text: string, done: string) => {
    try {
      await navigator.clipboard.writeText(text);
      announce(done);
    } catch {
      // Older or locked-down browsers: fall back to a hidden text field and the copy command.
      announce(legacyCopy(text) ? done : 'Copying is not available here');
    }
  };

  // On phones and tablets, the device's share sheet; on desktops, copy the link (what people expect there).
  const share = async () => {
    const data = { title: `${lesson.title} · Blueprint`, text: lesson.summary, url: lessonUrl() };
    const touch = window.matchMedia('(pointer: coarse)').matches;
    if (touch && typeof navigator.share === 'function' && (!navigator.canShare || navigator.canShare(data))) {
      try {
        await navigator.share(data);
      } catch {
        /* The reader closed the share sheet; nothing to do. */
      }
      return;
    }
    await copyText(data.url, 'Link copied');
  };

  return (
    <div className={styles.actions} data-print-hide>
      <span className={styles.status} role="status" aria-live="polite">
        {status}
      </span>
      <CopyLessonButton lesson={lesson} content={content} />
      <button type="button" className={styles.button} onClick={share} title="Share this lesson (copies the link)">
        <ShareIcon />
        Share
      </button>
      <MoreMenu
        lessonKey={lessonKey}
        onCopySectionLink={
          activeSection
            ? () => copyText(`${lessonUrl()}#${activeSection}`, 'Section link copied')
            : () => copyText(lessonUrl(), 'Link copied')
        }
        sectionTitle={activeSection ? activeSectionTitle : undefined}
      />
    </div>
  );
}

function MoreMenu({
  lessonKey,
  onCopySectionLink,
  sectionTitle,
}: {
  lessonKey: string;
  onCopySectionLink: () => void;
  sectionTitle: string | undefined;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();
  const progress = useProgress();
  const complete = progress.completed.includes(lessonKey);

  useEffect(() => {
    if (!open) return;
    // Focus the first item when the menu opens, for keyboard users.
    rootRef.current?.querySelector<HTMLButtonElement>('[role="menuitem"]')?.focus();
    const onPointer = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onPointer);
    return () => document.removeEventListener('pointerdown', onPointer);
  }, [open]);

  const close = (refocus = true) => {
    setOpen(false);
    if (refocus) buttonRef.current?.focus();
  };

  const onMenuKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const items = [...(rootRef.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]') ?? [])];
    const at = items.indexOf(document.activeElement as HTMLButtonElement);
    if (e.key === 'Escape') {
      e.preventDefault();
      close();
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const next = (at + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
      items[next]?.focus();
    } else if (e.key === 'Tab') {
      close(false);
    }
  };

  const run = (action: () => void) => {
    close();
    action();
  };

  return (
    <div className={styles.more} ref={rootRef} onKeyDown={open ? onMenuKey : undefined}>
      <button
        ref={buttonRef}
        type="button"
        className={`${styles.button} ${styles.iconOnly}`}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label="More lesson options"
        title="More options"
        onClick={() => setOpen((o) => !o)}
      >
        <DotsIcon />
      </button>
      {open && (
        <div id={menuId} role="menu" className={styles.menu} aria-label="Lesson options">
          <button type="button" role="menuitem" className={styles.item} onClick={() => run(onCopySectionLink)}>
            <LinkIcon />
            <span className={styles.itemText}>
              {sectionTitle ? 'Copy link to this section' : 'Copy link to this lesson'}
              {sectionTitle && <span className={styles.itemHint}>{sectionTitle}</span>}
            </span>
          </button>
          <button type="button" role="menuitem" className={styles.item} onClick={() => run(() => window.print())}>
            <PrintIcon />
            <span className={styles.itemText}>
              Print or save as PDF
              <span className={styles.itemHint}>Includes every diagram step</span>
            </span>
          </button>
          <button type="button" role="menuitem" className={styles.item} onClick={() => run(() => setLessonComplete(lessonKey, !complete))}>
            <CheckIcon done={complete} />
            <span className={styles.itemText}>{complete ? 'Mark as not done' : 'Mark as done'}</span>
          </button>
        </div>
      )}
    </div>
  );
}

const iconProps = {
  width: 14,
  height: 14,
  viewBox: '0 0 16 16',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.6,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
};

function ShareIcon() {
  return (
    <svg {...iconProps}>
      <path d="M8 2.5v8M5 5.5l3-3 3 3" />
      <path d="M3.5 8.5v4a1 1 0 0 0 1 1h7a1 1 0 0 0 1-1v-4" />
    </svg>
  );
}

function DotsIcon() {
  return (
    <svg {...iconProps} strokeWidth={2.4}>
      <path d="M3.5 8h.01M8 8h.01M12.5 8h.01" />
    </svg>
  );
}

function LinkIcon() {
  return (
    <svg {...iconProps}>
      <path d="M6.5 9.5l3-3" />
      <path d="M7 4.5l1-1a2.8 2.8 0 0 1 4 4l-1 1M9 11.5l-1 1a2.8 2.8 0 0 1-4-4l1-1" />
    </svg>
  );
}

function PrintIcon() {
  return (
    <svg {...iconProps}>
      <path d="M4.5 6V2.5h7V6" />
      <rect x="2.5" y="6" width="11" height="5.5" rx="1" />
      <path d="M4.5 9.5h7v4h-7z" />
    </svg>
  );
}

function CheckIcon({ done }: { done: boolean }) {
  return (
    <svg {...iconProps}>
      <circle cx="8" cy="8" r="5.5" />
      {!done && <path d="M5.8 8.2l1.5 1.5 3-3.2" />}
      {done && <path d="M5.5 8h5" />}
    </svg>
  );
}

function legacyCopy(text: string): boolean {
  const field = document.createElement('textarea');
  field.value = text;
  field.setAttribute('readonly', '');
  field.style.position = 'fixed';
  field.style.opacity = '0';
  document.body.appendChild(field);
  field.select();
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch {
    ok = false;
  }
  field.remove();
  return ok;
}
