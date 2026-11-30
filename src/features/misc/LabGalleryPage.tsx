import { Link, useSearchParams } from 'react-router';
import { LabBlock } from '@/features/lesson/blocks/LabBlock';
import { LAB_IDS, isLabId } from '@/labs/registry';

/**
 * Development-only page that renders registered labs, so they can be built
 * and checked without opening the lesson that uses them.
 * `/dev/labs` shows all labs; `/dev/labs?lab=<id>` shows one.
 * Only routed when `import.meta.env.DEV` is true; never shipped to production.
 */
export default function LabGalleryPage() {
  const [params] = useSearchParams();
  const requested = params.get('lab');
  const ids = requested && isLabId(requested) ? [requested] : LAB_IDS;

  return (
    <div style={{ maxWidth: 1000, margin: '0 auto', padding: '40px 24px', display: 'grid', gap: 40 }}>
      <h1>Lab gallery (dev only)</h1>
      <nav style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
        <Link to="/dev/labs">All</Link>
        {LAB_IDS.map((id) => (
          <Link key={id} to={`/dev/labs?lab=${id}`}>
            {id}
          </Link>
        ))}
      </nav>
      {ids.map((id) => (
        <section key={id} style={{ display: 'grid', gap: 8 }}>
          <code>{id}</code>
          <LabBlock id={id} />
        </section>
      ))}
    </div>
  );
}
