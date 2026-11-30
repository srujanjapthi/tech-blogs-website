import { useEffect, useRef, useState, type ReactNode } from 'react';
import styles from './ShareDialog.module.css';

/** Length of the close animation; keep in sync with `share-out` in the CSS. */
const CLOSE_MS = 160;
/** X counts a link as 23 characters; keep the text well inside its 280 limit. */
const X_TEXT_LIMIT = 240;

/** The message used wherever a lesson is shared as text: title, one-line summary, link. */
export function shareMessage(title: string, summary: string, link: string): string {
  return `${title} | Blueprint\n${summary}\n${link}`;
}

/** Shortens text to a limit at a word boundary, with an ellipsis. */
function fitText(text: string, limit: number): string {
  if (text.length <= limit) return text;
  const cut = text.slice(0, limit - 1);
  return `${cut.slice(0, Math.max(cut.lastIndexOf(' '), limit - 20))}…`;
}

async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Older or locked-down browsers: a hidden text field and the copy command.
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
}

interface ShareDialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  summary: string;
  url: string;
}

/**
 * Share a lesson: the link with a copy button, the ready-made message, and a
 * grid of places to share it. Each site option is a plain link to that site's
 * own share page (no scripts or trackers). A centred dialog on desktop, a
 * bottom sheet on phones.
 */
export function ShareDialog({ open, onClose, title, summary, url }: ShareDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [copied, setCopied] = useState<'link' | 'message' | null>(null);
  const copiedTimer = useRef(0);
  const canNativeShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  // Open and close the native dialog (which handles focus and Esc), with a short exit animation.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      delete dialog.dataset.closing;
      dialog.showModal();
    } else if (!open && dialog.open && !dialog.dataset.closing) {
      dialog.dataset.closing = '';
      const timer = window.setTimeout(() => {
        delete dialog.dataset.closing;
        dialog.close();
      }, CLOSE_MS);
      return () => window.clearTimeout(timer);
    }
  }, [open]);

  useEffect(() => () => window.clearTimeout(copiedTimer.current), []);

  const copy = async (what: 'link' | 'message') => {
    const ok = await copyToClipboard(what === 'link' ? url : shareMessage(title, summary, url));
    if (!ok) return;
    setCopied(what);
    window.clearTimeout(copiedTimer.current);
    copiedTimer.current = window.setTimeout(() => setCopied(null), 1800);
  };

  const headline = `${title} | Blueprint`;
  const message = shareMessage(title, summary, url);
  const enc = encodeURIComponent;
  const sites: { label: string; href: string; icon: ReactNode; brand?: string }[] = [
    {
      label: 'X',
      brand: 'x',
      href: `https://x.com/intent/post?text=${enc(fitText(`${headline}\n${summary}`, X_TEXT_LIMIT))}&url=${enc(url)}`,
      icon: <XLogo />,
    },
    { label: 'LinkedIn', brand: 'linkedin', href: `https://www.linkedin.com/sharing/share-offsite/?url=${enc(url)}`, icon: <LinkedInLogo /> },
    { label: 'WhatsApp', brand: 'whatsapp', href: `https://wa.me/?text=${enc(message)}`, icon: <WhatsAppLogo /> },
    { label: 'Reddit', brand: 'reddit', href: `https://www.reddit.com/submit?url=${enc(url)}&title=${enc(headline)}`, icon: <RedditLogo /> },
    { label: 'Hacker News', brand: 'hackernews', href: `https://news.ycombinator.com/submitlink?u=${enc(url)}&t=${enc(title)}`, icon: <HackerNewsLogo /> },
    { label: 'Email', href: `mailto:?subject=${enc(headline)}&body=${enc(message)}`, icon: <MailIcon /> },
  ];

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby="share-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        // A click on the backdrop lands on the dialog element itself.
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className={styles.panel}>
        <header className={styles.header}>
          <h2 id="share-title" className={styles.title}>
            Share this lesson
          </h2>
          <button type="button" className={styles.close} onClick={onClose} aria-label="Close">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
              <path d="M4 4l8 8M12 4l-8 8" />
            </svg>
          </button>
        </header>

        <div className={styles.preview}>
          <span className={styles.previewTitle}>{headline}</span>
          <span className={styles.previewSummary}>{summary}</span>
        </div>

        <div className={styles.linkRow}>
          <input
            className={styles.linkField}
            value={url}
            readOnly
            aria-label="Lesson link"
            onFocus={(e) => e.currentTarget.select()}
          />
          <button type="button" className={styles.copyButton} data-copied={copied === 'link'} onClick={() => copy('link')}>
            {copied === 'link' ? 'Copied' : 'Copy link'}
          </button>
        </div>

        <div className={styles.grid}>
          <button type="button" className={styles.tile} data-copied={copied === 'message'} onClick={() => copy('message')}>
            <span className={styles.tileIcon}>
              <MessageIcon />
            </span>
            <span className={styles.tileLabel}>{copied === 'message' ? 'Copied' : 'Copy message'}</span>
          </button>
          {sites.map((s) => (
            <a
              key={s.label}
              className={styles.tile}
              href={s.href}
              target={s.href.startsWith('mailto:') ? undefined : '_blank'}
              rel="noopener noreferrer"
              onClick={onClose}
            >
              <span className={styles.tileIcon} data-brand={s.brand}>
                {s.icon}
              </span>
              <span className={styles.tileLabel}>{s.label}</span>
            </a>
          ))}
          {canNativeShare && (
            <button
              type="button"
              className={styles.tile}
              onClick={async () => {
                try {
                  await navigator.share({ title: headline, text: summary, url });
                  onClose();
                } catch {
                  /* The reader closed the device's share sheet; keep this dialog open. */
                }
              }}
            >
              <span className={styles.tileIcon}>
                <MoreIcon />
              </span>
              <span className={styles.tileLabel}>More</span>
            </button>
          )}
        </div>

        <p className={styles.note}>The message reads: “{headline}”, the summary above, then the link.</p>
      </div>
    </dialog>
  );
}

const iconProps = {
  width: 18,
  height: 18,
  viewBox: '0 0 16 16',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.5,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
};

/* Platform logos, drawn in white on a circle of the platform's colour (see .tileIcon[data-brand]). */
const logoProps = { width: 22, height: 22, viewBox: '0 0 24 24', 'aria-hidden': true, fill: 'currentColor' };

function XLogo() {
  return (
    <svg {...logoProps} width={18} height={18}>
      <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z" />
    </svg>
  );
}

function LinkedInLogo() {
  return (
    <svg {...logoProps} width={19} height={19}>
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 1 1 0-4.125 2.062 2.062 0 0 1 0 4.125zM7.119 20.452H3.555V9h3.564v11.452z" />
    </svg>
  );
}

function WhatsAppLogo() {
  return (
    <svg {...logoProps}>
      {/* Speech bubble outline with a tail, and a phone handset inside. */}
      <path
        d="M12 2.6a9.4 9.4 0 0 0-8.1 14.1L2.7 21.3l4.7-1.2A9.4 9.4 0 1 0 12 2.6Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path d="M9.1 7.3c-.2-.5-.4-.5-.6-.5h-.5c-.2 0-.5.1-.7.3-.3.3-.9.9-.9 2.2s1 2.6 1.1 2.7c.1.2 1.9 3 4.7 4.1 2.3.9 2.8.7 3.3.7.5-.1 1.6-.7 1.9-1.3.2-.6.2-1.2.2-1.3-.1-.1-.3-.2-.6-.3l-1.9-.9c-.3-.1-.4-.1-.6.1l-.8 1c-.2.2-.3.2-.6.1-.3-.1-1.2-.4-2.2-1.4-.8-.7-1.4-1.6-1.5-1.9-.2-.3 0-.4.1-.6l.4-.5.3-.5c.1-.2 0-.4 0-.5l-.9-2.1Z" />
    </svg>
  );
}

function RedditLogo() {
  return (
    <svg {...logoProps} width={24} height={24}>
      {/* The Reddit alien: head, eyes, smile, ears and antenna. */}
      <ellipse cx="12" cy="14.2" rx="6.6" ry="4.7" />
      <circle cx="5.6" cy="11.4" r="1.6" />
      <circle cx="18.4" cy="11.4" r="1.6" />
      <circle cx="16.6" cy="5" r="1.4" />
      <path d="M12 9.6 13.1 4.8l3.4.6" fill="none" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="9.6" cy="13.4" r="1.15" fill="var(--brand-reddit)" />
      <circle cx="14.4" cy="13.4" r="1.15" fill="var(--brand-reddit)" />
      <path d="M9.4 16.2c1.5 1.1 3.7 1.1 5.2 0" fill="none" stroke="var(--brand-reddit)" strokeWidth="0.9" strokeLinecap="round" />
    </svg>
  );
}

function HackerNewsLogo() {
  return (
    <svg {...logoProps} width={18} height={18}>
      {/* The "Y" from Y Combinator's mark. */}
      <path d="M5.5 4h2.6L12 11.2 15.9 4h2.6l-5.2 9.3V20h-2.6v-6.7Z" />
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


function MoreIcon() {
  return (
    <svg {...iconProps} strokeWidth={2.4}>
      <path d="M3.5 8h.01M8 8h.01M12.5 8h.01" />
    </svg>
  );
}
