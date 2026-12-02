import { describe, expect, it } from 'vitest';
import { CLASS_BOX, boundaryPoint, curveBetween, nodeSize, pointOnSegment, rectsOverlap, segmentBetween } from './geometry';
import { planLabels } from './PacketLayer';
import { deferredStates, resolveVisibility, stepDurationInHops } from './timeline';
import type { DiagramNode, DiagramSpec } from './types';

const a: DiagramNode = { id: 'a', label: 'A', kind: 'server', x: 100, y: 100 };
const b: DiagramNode = { id: 'b', label: 'B', kind: 'server', x: 400, y: 100 };

describe('geometry', () => {
  it('clips edges at the node border plus a gap', () => {
    const p = boundaryPoint(a, b);
    expect(p.y).toBe(100);
    expect(p.x).toBeCloseTo(100 + 66 + 6);
  });

  it('builds straight and curved segments', () => {
    const straight = segmentBetween(a, b);
    expect(straight.control).toBeUndefined();
    expect(pointOnSegment(straight, 0.5).y).toBe(100);
    const curved = segmentBetween(a, b, 40);
    expect(curved.control?.y).toBeCloseTo(140);
  });

  it('flips the curve when travelling an edge backwards', () => {
    const edges = [{ id: 'e', from: 'a', to: 'b', curve: 30 }];
    expect(curveBetween(edges, 'a', 'b')).toBe(30);
    expect(curveBetween(edges, 'b', 'a')).toBe(-30);
    expect(curveBetween(edges, 'a', 'c')).toBe(0);
  });

  it('detects overlap with a margin', () => {
    expect(rectsOverlap({ x: 0, y: 0, w: 10, h: 10 }, { x: 15, y: 0, w: 10, h: 10 })).toBe(false);
    expect(rectsOverlap({ x: 0, y: 0, w: 10, h: 10 }, { x: 15, y: 0, w: 10, h: 10 }, 6)).toBe(true);
  });
});

describe('timeline', () => {
  const spec: DiagramSpec = {
    width: 600,
    height: 300,
    nodes: [a, { ...b, hidden: true }],
    edges: [{ id: 'ab', from: 'a', to: 'b', hidden: true }],
    steps: [
      { title: 'one', caption: 'x' },
      { title: 'two', caption: 'x', show: ['b', 'ab'] },
      { title: 'three', caption: 'x', hide: ['a'] },
    ],
  };

  it('replays show/hide cumulatively', () => {
    expect([...resolveVisibility(spec, 0)]).toEqual(['a']);
    expect(resolveVisibility(spec, 1).has('b')).toBe(true);
    expect(resolveVisibility(spec, 2).has('a')).toBe(false);
    expect(resolveVisibility(spec, 2).has('b')).toBe(true);
  });

  it('measures step length in hops including delays', () => {
    expect(
      stepDurationInHops({
        title: '',
        caption: '',
        packets: [{ path: ['a', 'b', 'a'] }, { path: ['a', 'b'], delay: 2 }],
      }),
    ).toBe(3);
  });
});

describe('UML class boxes', () => {
  const spot: DiagramNode = {
    id: 'spot',
    label: 'ParkingSpot',
    kind: 'class',
    x: 200,
    y: 200,
    members: ['- id: string', '- size: SpotSize', '---', '+ fits(v: Vehicle): boolean'],
  };

  it('sizes itself from its members', () => {
    const { w, h } = nodeSize(spot);
    // Header, three member lines, two compartments with padding above and below.
    expect(h).toBe(CLASS_BOX.header + 3 * CLASS_BOX.line + 2 * 2 * CLASS_BOX.pad);
    expect(w).toBeGreaterThanOrEqual('+ fits(v: Vehicle): boolean'.length * CLASS_BOX.memberCharWidth);
  });

  it('makes room for a stereotype and respects explicit sizes', () => {
    const iface = { ...spot, stereotype: 'interface' };
    expect(nodeSize(iface).h - nodeSize(spot).h).toBe(CLASS_BOX.headerWithStereotype - CLASS_BOX.header);
    expect(nodeSize({ ...spot, w: 300, h: 140 })).toEqual({ w: 300, h: 140 });
  });

  it('draws a name-only box when there are no members', () => {
    expect(nodeSize({ ...spot, members: [] }).h).toBe(CLASS_BOX.header);
  });
});

describe('state changes wait for the packet that causes them', () => {
  it('defers a destination until its last packet lands, but not an initiator that is just waiting', () => {
    const step = {
      title: 't',
      caption: 'c',
      nodeState: { client: { tone: 'ok' as const, badge: 'write OK' }, r1: { tone: 'ok' as const, badge: 'v7' }, browser: { badge: 'waiting' } },
      packets: [
        { path: ['r1', 'client'] },
        { path: ['r2', 'client'], delay: 0.5 },
        { path: ['browser', 'server', 'browser'] },
      ],
    };
    const deferred = deferredStates(step);
    expect(deferred.get('client')).toBe(1.5);
    // r1 sends the ack: its own state is immediate.
    expect(deferred.has('r1')).toBe(false);
    // The browser starts the exchange and shows what it is doing now.
    expect(deferred.has('browser')).toBe(false);
  });

  it('defers an outcome on a node that only sends a failing packet', () => {
    const step = {
      title: 't',
      caption: 'c',
      nodeState: { mon: { tone: 'warn' as const, badge: 'db-1 down' } },
      packets: [{ path: ['mon', 'db1'], tone: 'error' as const }],
    };
    expect(deferredStates(step).get('mon')).toBe(1);
  });
});

describe('packet labels', () => {
  it('puts simultaneous labels heading to the same place on different sides', () => {
    const nodes = new Map<string, DiagramNode>([
      ['c', { id: 'c', label: 'C', kind: 'server', x: 100, y: 200 }],
      ['r1', { id: 'r1', label: 'R1', kind: 'server', x: 500, y: 190 }],
      ['r2', { id: 'r2', label: 'R2', kind: 'server', x: 500, y: 210 }],
    ]);
    const plans = planLabels(
      [
        { path: ['r1', 'c'], label: 'ack' },
        { path: ['r2', 'c'], label: 'ack' },
      ],
      nodes,
      new Set(nodes.keys()),
      [],
      false,
    );
    expect(plans[0]).not.toEqual(plans[1]);
  });
});
