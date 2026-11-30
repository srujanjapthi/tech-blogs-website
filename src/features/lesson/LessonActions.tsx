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

  return (
    <div className={styles.actions} data-print-hide>
      <span className={styles.status} role="status" aria-live="polite">
        {status}
      </span>
      <CopyLessonButton lesson={lesson} content={content} />
      <ShareMenu
        title={lesson.title}
        summary={lesson.summary}
        url={lessonUrl}
        onCopyLink={() => copyText(lessonUrl(), 'Link copied')}
        onCopyMessage={() => copyText(shareMessage(lesson.title, lesson.summary, lessonUrl()), 'Message copied')}
      />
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

/**
 * Share menu: copy the link, email it, or open a site's own share page with the
 * lesson filled in. Plain links only: no scripts or trackers from those sites.
 * "More options" opens the device's share sheet where the browser has one.
 */
function ShareMenu({
  title,
  summary,
  url,
  onCopyLink,
  onCopyMessage,
}: {
  title: string;
  summary: string;
  url: () => string;
  onCopyLink: () => void;
  onCopyMessage: () => void;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();
  const canNativeShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  useEffect(() => {
    if (!open) return;
    rootRef.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus();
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
    const items = [...(rootRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [])];
    const at = items.indexOf(document.activeElement as HTMLElement);
    if (e.key === 'Escape') {
      e.preventDefault();
      close();
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      items[(at + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length]?.focus();
    } else if (e.key === 'Tab') {
      close(false);
    }
  };

  const link = url();
  const headline = `${title} | Blueprint`;
  const message = shareMessage(title, summary, link);
  const enc = encodeURIComponent;
  const targets = [
    { label: 'Email', href: `mailto:?subject=${enc(headline)}&body=${enc(message)}`, icon: <MailIcon />, external: false },
    // X adds the link itself; keep title and summary within its length limit.
    { label: 'X', href: `https://x.com/intent/post?text=${enc(fitText(`${headline}\n${summary}`, X_TEXT_LIMIT))}&url=${enc(link)}`, icon: <ExternalIcon />, external: true },
    { label: 'LinkedIn', href: `https://www.linkedin.com/sharing/share-offsite/?url=${enc(link)}`, icon: <ExternalIcon />, external: true },
    { label: 'Reddit', href: `https://www.reddit.com/submit?url=${enc(link)}&title=${enc(headline)}`, icon: <ExternalIcon />, external: true },
    { label: 'Hacker News', href: `https://news.ycombinator.com/submitlink?u=${enc(link)}&t=${enc(title)}`, icon: <ExternalIcon />, external: true },
    { label: 'WhatsApp', href: `https://wa.me/?text=${enc(message)}`, icon: <ExternalIcon />, external: true },
  ];

  return (
    <div className={styles.more} ref={rootRef} onKeyDown={open ? onMenuKey : undefined}>
      <button
        ref={buttonRef}
        type="button"
        className={styles.button}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((o) => !o)}
      >
        <ShareIcon />
        Share
      </button>
      {open && (
        <div id={menuId} role="menu" className={`${styles.menu} ${styles.shareMenu}`} aria-label="Share this lesson">
          {/* Exactly what gets shared. */}
          <div className={styles.preview} aria-hidden="true">
            <span className={styles.previewLabel}>You are sharing</span>
            <span className={styles.previewTitle}>{headline}</span>
            <span className={styles.previewSummary}>{summary}</span>
            <span className={styles.previewLink}>{link.replace(/^https?:\/\//, '')}</span>
          </div>
          <button
            type="button"
            role="menuitem"
            className={styles.item}
            onClick={() => {
              close();
              onCopyLink();
            }}
          >
            <LinkIcon />
            <span className={styles.itemText}>
              Copy link
              <span className={styles.itemHint}>Just the address</span>
            </span>
          </button>
          <button
            type="button"
            role="menuitem"
            className={styles.item}
            onClick={() => {
              close();
              onCopyMessage();
            }}
          >
            <MessageIcon />
            <span className={styles.itemText}>
              Copy message
              <span className={styles.itemHint}>Title, summary and link, ready to paste</span>
            </span>
          </button>
          <div className={styles.separator} role="separator" />
          {targets.map((t) => (
            <a
              key={t.label}
              role="menuitem"
              className={styles.item}
              href={t.href}
              target={t.external ? '_blank' : undefined}
              rel={t.external ? 'noopener noreferrer' : undefined}
              onClick={() => close(false)}
            >
              {t.icon}
              <span className={styles.itemText}>{t.label}</span>
            </a>
          ))}
          {canNativeShare && (
            <>
              <div className={styles.separator} role="separator" />
              <button
                type="button"
                role="menuitem"
                className={styles.item}
                onClick={async () => {
                  close();
                  try {
                    await navigator.share({ title: headline, text: summary, url: link });
                  } catch {
                    /* The reader closed the share sheet; nothing to do. */
                  }
                }}
              >
                <ShareIcon />
                <span className={styles.itemText}>
                  More options…
                  <span className={styles.itemHint}>Your device's share menu</span>
                </span>
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}

/** X counts a link as 23 characters; keep the text well inside its 280 limit. */
const X_TEXT_LIMIT = 240;

/** The message used wherever a lesson is shared as text: title, one-line summary, link. */
function shareMessage(title: string, summary: string, link: string): string {
  return `${title} | Blueprint\n${summary}\n${link}`;
}

/** Shortens text to a limit at a word boundary, with an ellipsis. */
function fitText(text: string, limit: number): string {
  if (text.length <= limit) return text;
  const cut = text.slice(0, limit - 1);
  return `${cut.slice(0, Math.max(cut.lastIndexOf(' '), limit - 20))}…`;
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

function MessageIcon() {
  return (
    <svg {...iconProps}>
      <path d="M3 3.5h10a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1H7l-3 2.5v-2.5H3a1 1 0 0 1-1-1v-6a1 1 0 0 1 1-1Z" />
      <path d="M5 6.5h6M5 8.5h4" />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg {...iconProps}>
      <rect x="2" y="3.5" width="12" height="9" rx="1.5" />
      <path d="M2.5 4.5l5.5 4 5.5-4" />
    </svg>
  );
}

function ExternalIcon() {
  return (
    <svg {...iconProps}>
      <path d="M9 2.5h4.5V7M13.5 2.5L7.5 8.5" />
      <path d="M11.5 9.5v3a1 1 0 0 1-1 1h-7a1 1 0 0 1-1-1v-7a1 1 0 0 1 1-1h3" />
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
