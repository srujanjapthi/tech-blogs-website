import { useEffect, useRef, useState } from 'react';
import styles from './CopyButton.module.css';

interface CopyButtonProps {
  text: string;
  /** What is being copied, for screen readers, e.g. "code" or "HTTP request". */
  label: string;
}

/** Small "Copy" button that confirms with a tick for a moment after copying. */
export function CopyButton({ text, label }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 1400);
    } catch {
      /* Clipboard unavailable: the text can still be selected and copied by hand. */
    }
  };

  return (
    <button type="button" className={styles.button} data-copied={copied} onClick={copy} aria-label={copied ? `${label} copied` : `Copy ${label}`}>
      {copied ? (
        <svg key="check" width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3.5 8.5l3 3 6-7" />
        </svg>
      ) : (
        <svg key="copy" width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true">
          <rect x="5.5" y="5.5" width="8" height="8" rx="1.5" />
          <path d="M10.5 5.5V3.5a1 1 0 0 0-1-1h-6a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2" />
        </svg>
      )}
      <span>{copied ? 'Copied' : 'Copy'}</span>
    </button>
  );
}
