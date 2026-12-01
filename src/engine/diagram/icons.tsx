import type { NodeKind } from './types';

/**
 * Minimal line icons drawn on a 24x24 grid. Stroke colour comes from the
 * parent via `currentColor`, so icons follow node state and theme.
 */
const ICONS: Record<NodeKind, string[]> = {
  user: ['M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z', 'M4.5 20c1.2-3.5 4-5 7.5-5s6.3 1.5 7.5 5'],
  browser: ['M3.5 5.5h17v13h-17z', 'M3.5 9h17', 'M6.5 7.2h.01', 'M9 7.2h.01'],
  mobile: ['M7.5 3h9v18h-9z', 'M11 18h2'],
  server: ['M4 4.5h16v6H4z', 'M4 13.5h16v6H4z', 'M7.5 7.5h.01', 'M7.5 16.5h.01', 'M11 7.5h5', 'M11 16.5h5'],
  service: ['M12 3.5l7.5 4.25v8.5L12 20.5l-7.5-4.25v-8.5z', 'M12 12l7.5-4.25', 'M12 12v8.5', 'M12 12L4.5 7.75'],
  database: [
    'M5 6c0-1.4 3.1-2.5 7-2.5s7 1.1 7 2.5-3.1 2.5-7 2.5S5 7.4 5 6z',
    'M5 6v12c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5V6',
    'M5 12c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5',
  ],
  cache: ['M13 3L5 13.5h6L10 21l8-10.5h-6z'],
  queue: ['M3.5 8h17v8h-17z', 'M8 8v8', 'M12 8v8', 'M16 8v8'],
  loadbalancer: ['M12 4v5', 'M12 9L5.5 15', 'M12 9l6.5 6', 'M12 9v6', 'M10 3.5h4', 'M4 16.5h3v3H4z', 'M10.5 16.5h3v3h-3z', 'M17 16.5h3v3h-3z'],
  gateway: ['M4 20V9l8-5 8 5v11', 'M9 20v-6h6v6', 'M4 20h16'],
  cdn: [
    'M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17z',
    'M3.5 12h17',
    'M12 3.5c2.3 2.4 3.4 5.2 3.4 8.5s-1.1 6.1-3.4 8.5c-2.3-2.4-3.4-5.2-3.4-8.5S9.7 5.9 12 3.5z',
  ],
  storage: ['M4 7.5l8-4 8 4-8 4z', 'M4 7.5v9l8 4 8-4v-9', 'M12 11.5v9'],
  dns: ['M5 4.5h14v15H5z', 'M8.5 9h7', 'M8.5 12h7', 'M8.5 15h4'],
  worker: [
    'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
    'M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M5.6 18.4l1.8-1.8M16.6 7.4l1.8-1.8',
  ],
  function: ['M14.5 4.5c-2 0-2.8 1-3.2 3l-1.8 9c-.4 2-1.2 3-3.2 3', 'M8 10.5h7'],
  internet: [
    'M7 18.5h10.5a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.6 9.1 4.75 4.75 0 0 0 7 18.5z',
  ],
  llm: [
    'M12 3.5l1.9 5.1 5.1 1.9-5.1 1.9-1.9 5.1-1.9-5.1L5 10.5l5.1-1.9z',
    'M18 15.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z',
  ],
  vector: ['M5 19L19 5', 'M5 19l3-9', 'M5 19l10-3', 'M19 5h.01', 'M8 10h.01', 'M15 16h.01'],
  search: ['M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13z', 'M15.5 15.5L20 20'],
  monitor: ['M3.5 4.5h17v12h-17z', 'M9 20h6', 'M12 16.5V20', 'M6.5 12.5l3-3 2.5 2 4.5-4.5'],
  auth: ['M6 10.5h12v9.5H6z', 'M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5', 'M12 14.5v2'],
  git: [
    'M7 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
    'M7 21a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
    'M17 11a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
    'M7 7v10',
    'M17 11c0 3-4 3-8.5 6',
  ],
  container: ['M3.5 9.5h17v10h-17z', 'M3.5 9.5l2-5h13l2 5', 'M8 13v3', 'M12 13v3', 'M16 13v3'],
  file: ['M6 3.5h8l4 4v13H6z', 'M14 3.5v4h4', 'M9 12.5h6', 'M9 16h6'],
  clock: ['M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17z', 'M12 7.5V12l3 2'],
  class: ['M4.5 4.5h15v15h-15z', 'M4.5 9h15', 'M4.5 14h15'],
  object: ['M4.5 6.5h15v11h-15z', 'M8 12h8'],
  generic: ['M5 5h14v14H5z'],
};

interface NodeIconProps {
  kind: NodeKind;
  x: number;
  y: number;
  size?: number;
}

/** Renders a node icon inside an SVG at (x, y) — top-left corner. */
export function NodeIcon({ kind, x, y, size = 20 }: NodeIconProps) {
  const scale = size / 24;
  return (
    <g
      transform={`translate(${x} ${y}) scale(${scale})`}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {ICONS[kind].map((d) => (
        <path key={d} d={d} />
      ))}
    </g>
  );
}
