import { Component, Suspense, type ReactNode } from 'react';
import { getLabComponent, type LabId } from '@/labs/registry';
import styles from './Blocks.module.css';

/** Loads a lab on demand and isolates its failures from the rest of the lesson. */
export function LabBlock({ id }: { id: LabId }) {
  const Lab = getLabComponent(id);
  return (
    <LabErrorBoundary>
      <Suspense fallback={<div className={styles.labPlaceholder}>Loading interactive lab…</div>}>
        <Lab />
      </Suspense>
    </LabErrorBoundary>
  );
}

class LabErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (this.state.failed) {
      return (
        <div className={styles.labPlaceholder} role="alert">
          This lab couldn’t load. Check your connection and refresh the page.
        </div>
      );
    }
    return this.props.children;
  }
}
