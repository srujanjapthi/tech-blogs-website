import { useRef, useState } from 'react';
import { useInView, usePrefersReducedMotion } from '@/lib/hooks';
import {
  ButtonRow,
  LabButton,
  LabFrame,
  Missions,
  Narration,
  Segmented,
  SimCanvas,
  SimDot,
  SimLine,
  SimNode,
  Slider,
  Sparkline,
  Stat,
  StatRow,
  Toggle,
  createRandom,
  labStyles,
  lerp,
  useSimulationClock,
  type Mission,
  type SimTone,
  type StatTone,
} from '../kit';
import { LoadBalancerSim, routableServers, serverLatencyMs, type Algorithm, type LbConfig, type RouteOutcome, type WindowMetrics } from './simulation';

const WIDTH = 700;
const HEIGHT = 340;
const USERS = { x: 76, y: HEIGHT / 2 };
const LB = { x: 288, y: HEIGHT / 2 };
const SERVER_X = 522;
const SERVER_W = 160;
const MAX_SERVERS = 5;
const LEG1_MS = 350;
const LEG2_MS = 450;
/** Animate at most this many request dots per second, whatever the real rate. */
const MAX_DOTS_PER_SECOND = 16;
const HISTORY = 40;

const ALGORITHMS = [
  { value: 'round-robin', label: 'Round robin' },
  { value: 'least-connections', label: 'Least busy' },
  { value: 'random', label: 'Random' },
] as const satisfies readonly { value: Algorithm; label: string }[];

interface Dot {
  age: number;
  outcome: RouteOutcome;
}

type MissionId = 'overload' | 'scale' | 'crash' | 'heal' | 'slow';

const MISSION_TEXT: Record<MissionId, string> = {
  overload: 'With one server, raise traffic until requests start failing.',
  scale: 'Serve 500+ requests per second with zero errors.',
  crash: 'Turn health checks off, then click a server to crash it. Watch what happens.',
  heal: 'Turn health checks back on and watch traffic route around the dead server.',
  slow: 'Make one server slow at 300 req/s. Find the algorithm that brings errors back to zero.',
};

function serverY(index: number, count: number): number {
  const gap = count > 4 ? 60 : 68;
  return HEIGHT / 2 + (index - (count - 1) / 2) * gap;
}

function initialConfig(): LbConfig {
  return { rps: 80, algorithm: 'round-robin', healthChecks: true, slowServer: false };
}

export default function LoadBalancerLab() {
  const simRef = useRef<LoadBalancerSim>(null);
  if (!simRef.current) simRef.current = new LoadBalancerSim(1, createRandom(7));
  const sim = simRef.current;

  const [config, setConfig] = useState<LbConfig>(initialConfig);
  const [serverCount, setServerCount] = useState(1);
  const [metrics, setMetrics] = useState<WindowMetrics | null>(null);
  const [history, setHistory] = useState<{ latency: number[]; errors: number[] }>({ latency: [], errors: [] });
  const [done, setDone] = useState<ReadonlySet<MissionId>>(new Set());
  const [, setFrame] = useState(0);

  const dots = useRef<Dot[]>([]);
  const dotBudget = useRef(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const inView = useInView(rootRef, 0.2);
  const reducedMotion = usePrefersReducedMotion();

  const complete = (...ids: MissionId[]) => {
    setDone((prev) => (ids.every((id) => prev.has(id)) ? prev : new Set([...prev, ...ids])));
  };

  const checkMissions = (m: WindowMetrics) => {
    const dead = sim.servers.some((s) => !s.alive);
    const earned: MissionId[] = [];
    if (serverCount === 1 && m.overloadErrors > 0) earned.push('overload');
    if (config.rps >= 500 && m.errorRate === 0 && m.throughput >= 450) earned.push('scale');
    if (!config.healthChecks && m.deadServerErrors > 0) earned.push('crash');
    if (done.has('crash') && config.healthChecks && dead && m.errorRate === 0) earned.push('heal');
    if (config.slowServer && config.rps >= 300 && config.algorithm === 'least-connections' && m.errorRate === 0 && serverCount >= 3) {
      earned.push('slow');
    }
    if (earned.length) complete(...earned);
  };

  useSimulationClock((dt) => {
    const { outcomes, metrics: closed } = sim.step(dt, config);

    if (!reducedMotion) {
      dotBudget.current += (Math.min(config.rps, MAX_DOTS_PER_SECOND) * dt) / 1000;
      const stride = Math.max(1, Math.floor(outcomes.length / Math.max(1, Math.floor(dotBudget.current))));
      for (let i = 0; i < outcomes.length && dotBudget.current >= 1; i += stride) {
        dots.current.push({ age: 0, outcome: outcomes[i]! });
        dotBudget.current -= 1;
      }
      for (const d of dots.current) d.age += dt;
      dots.current = dots.current.filter((d) => d.age < LEG1_MS + LEG2_MS);
    }

    if (closed) {
      setMetrics(closed);
      setHistory((h) => ({
        latency: [...h.latency, closed.avgLatencyMs].slice(-HISTORY),
        errors: [...h.errors, closed.errorRate * 100].slice(-HISTORY),
      }));
      checkMissions(closed);
    }
    setFrame((f) => (f + 1) % 1_000_000);
  }, inView);

  const update = (patch: Partial<LbConfig>) => {
    setConfig((c) => {
      const next = { ...c, ...patch };
      if (patch.slowServer !== undefined) sim.applySlowServer(next.slowServer);
      return next;
    });
  };

  const changeServers = (count: number) => {
    const clamped = Math.max(1, Math.min(MAX_SERVERS, count));
    sim.setServerCount(clamped, config.slowServer);
    setServerCount(clamped);
  };

  const reset = () => {
    simRef.current = new LoadBalancerSim(1, createRandom(7));
    dots.current = [];
    setConfig(initialConfig());
    setServerCount(1);
    setMetrics(null);
    setHistory({ latency: [], errors: [] });
    setDone(new Set());
  };

  const missions: Mission[] = (Object.keys(MISSION_TEXT) as MissionId[]).map((id) => ({
    id,
    text: MISSION_TEXT[id],
    done: done.has(id),
  }));

  const stage = (
    <SimCanvas width={WIDTH} height={HEIGHT} label="Users sending requests through a load balancer to a pool of servers">
      <SimLine x1={USERS.x + 66} y1={USERS.y} x2={LB.x - 70} y2={LB.y} active={config.rps > 0} />
      {sim.servers.map((s, i) => (
        <SimLine
          key={s.id}
          x1={LB.x + 70}
          y1={LB.y}
          x2={SERVER_X - SERVER_W / 2 - 6}
          y2={serverY(i, serverCount)}
          dashed={!routableServers(sim.servers, config, sim.now).includes(s)}
        />
      ))}

      <SimNode x={USERS.x} y={USERS.y} kind="user" label="Users" sublabel={`${config.rps} req/s`} />
      <SimNode x={LB.x} y={LB.y} w={140} kind="loadbalancer" label="Load balancer" sublabel={ALGORITHMS.find((a) => a.value === config.algorithm)?.label} />

      {sim.servers.map((s, i) => (
        <ServerNode key={s.id} index={i} count={serverCount} server={s} slow={config.slowServer && i === 0} onToggle={() => sim.toggleServer(s.id)} />
      ))}

      {dots.current.map((d, i) => (
        <RequestDot key={i} dot={d} serverCount={serverCount} />
      ))}
    </SimCanvas>
  );

  const controls = (
    <>
      <Slider label="Incoming traffic" value={config.rps} min={20} max={800} step={10} format={(v) => `${v} req/s`} onChange={(rps) => update({ rps })} />
      <div>
        <span className={labStyles.controlLabel}>Servers: {serverCount}</span>
        <ButtonRow>
          <LabButton onClick={() => changeServers(sim.servers.length - 1)} disabled={serverCount <= 1} ariaLabel="Remove a server">
            − Remove
          </LabButton>
          <LabButton onClick={() => changeServers(sim.servers.length + 1)} disabled={serverCount >= MAX_SERVERS} variant="primary" ariaLabel="Add a server">
            + Add
          </LabButton>
        </ButtonRow>
      </div>
      <Segmented label="Algorithm" value={config.algorithm} options={ALGORITHMS} onChange={(algorithm) => update({ algorithm })} />
      <Toggle label="Health checks" hint="Detect dead servers and stop sending them traffic." checked={config.healthChecks} onChange={(healthChecks) => update({ healthChecks })} />
      <Toggle label="Make server 1 slow" hint="Like an older machine: 60 req/s instead of 150." checked={config.slowServer} onChange={(slowServer) => update({ slowServer })} />
    </>
  );

  const narration = describe(sim.servers.length, metrics, config, sim);

  const readout = (
    <>
      <StatRow>
        <Stat label="Throughput" value={metrics ? `${Math.round(metrics.throughput)}/s` : '—'} />
        <Stat label="Avg latency" value={metrics ? `${Math.round(metrics.avgLatencyMs)} ms` : '—'} tone={latencyTone(metrics?.avgLatencyMs)} />
        <Stat label="Error rate" value={metrics ? `${(metrics.errorRate * 100).toFixed(1)}%` : '—'} tone={errorTone(metrics?.errorRate)} />
        <Stat label="Capacity" value={`${sim.servers.reduce((sum, s) => sum + (s.alive ? s.capacity : 0), 0)}/s`} hint="sum of healthy servers" />
      </StatRow>
      <StatRow>
        <Sparkline label="Latency (ms)" values={history.latency} threshold={200} />
        <Sparkline label="Errors (%)" values={history.errors} max={100} />
      </StatRow>
      <Narration tone={narration.tone}>{narration.text}</Narration>
      <Missions missions={missions} />
    </>
  );

  return (
    <div ref={rootRef}>
      <LabFrame
        title="Load Balancer Playground"
        goal="Push traffic up, add servers, crash one, and see how the load balancer keeps users happy, or doesn't. Click a server to crash or restart it."
        stage={stage}
        controls={controls}
        readout={readout}
        onReset={reset}
      />
    </div>
  );
}

function ServerNode({ index, count, server, slow, onToggle }: { index: number; count: number; server: LoadBalancerSim['servers'][number]; slow: boolean; onToggle: () => void }) {
  const y = serverY(index, count);
  const util = server.utilization;
  const tone: SimTone = !server.alive ? 'error' : util >= 1 ? 'error' : util >= 0.8 ? 'busy' : util > 0.05 ? 'ok' : 'neutral';
  const barTone = util >= 1 ? 'error' : util >= 0.8 ? 'warn' : 'ok';
  const sublabel = server.alive ? `${Math.round(util * 100)}% busy${slow ? ' · slow' : ''}` : 'down';
  const barWidth = SERVER_W - 52;
  return (
    <SimNode
      x={SERVER_X}
      y={y}
      w={SERVER_W}
      h={50}
      kind="server"
      label={`Server ${index + 1}`}
      sublabel={sublabel}
      tone={tone}
      onClick={onToggle}
      ariaLabel={`Server ${index + 1}, ${sublabel}. ${server.alive ? 'Crash' : 'Restart'} this server.`}
    >
      {server.alive && (
        <>
          <rect className={labStyles.svgBarTrack} x={40} y={42} width={barWidth} height={3} rx={1.5} />
          <rect className={labStyles.svgBarFill} data-tone={barTone} x={40} y={42} width={barWidth * Math.min(1, util)} height={3} rx={1.5} />
        </>
      )}
      {server.alive && server.queue > 0 && (
        <text className={labStyles.svgMono} x={SERVER_W + 8} y={29}>
          {Math.round(server.queue)} queued
        </text>
      )}
      {!server.alive && (
        <text className={labStyles.svgText} x={SERVER_W + 8} y={29}>
          click to restart
        </text>
      )}
    </SimNode>
  );
}

function RequestDot({ dot, serverCount }: { dot: Dot; serverCount: number }) {
  if (dot.age < LEG1_MS) {
    const t = dot.age / LEG1_MS;
    return <SimDot x={lerp(USERS.x + 66, LB.x - 70, t)} y={USERS.y} />;
  }
  const t = (dot.age - LEG1_MS) / LEG2_MS;
  const { outcome } = dot;
  if (outcome.kind === 'none') {
    // Nowhere to go: the request bounces at the load balancer.
    return <SimDot x={LB.x - 70 - t * 30} y={LB.y + 14} tone="error" />;
  }
  const targetY = serverY(outcome.server, serverCount);
  const failed = outcome.kind !== 'ok';
  const endX = SERVER_X - SERVER_W / 2 - 6;
  // Rejected requests stop short of the server, showing they were turned away.
  const reach = failed ? 0.85 : 1;
  return <SimDot x={lerp(LB.x + 70, endX, t * reach)} y={lerp(LB.y, targetY, t * reach)} tone={failed ? 'error' : 'request'} />;
}

function latencyTone(ms: number | undefined): StatTone {
  if (ms === undefined) return 'neutral';
  return ms > 250 ? 'error' : ms > 120 ? 'warn' : 'ok';
}

function errorTone(rate: number | undefined): StatTone {
  if (rate === undefined) return 'neutral';
  return rate > 0.05 ? 'error' : rate > 0 ? 'warn' : 'ok';
}

function describe(count: number, m: WindowMetrics | null, config: LbConfig, sim: LoadBalancerSim): { text: string; tone: StatTone } {
  if (!m) return { text: 'Traffic is starting to flow…', tone: 'neutral' };
  if (m.noServerErrors > 0) {
    return { text: 'Every server is down or marked unhealthy. The load balancer has nowhere to send requests, so users get errors.', tone: 'error' };
  }
  if (m.deadServerErrors > 0) {
    return {
      text: config.healthChecks
        ? 'A server just died. Health checks take a moment to notice, so a few requests fail before traffic is rerouted.'
        : 'A server is down, but without health checks the load balancer has no idea. It keeps sending its share of requests into the void.',
      tone: 'error',
    };
  }
  if (m.overloadErrors > 0) {
    const slowOverloaded = config.slowServer && (sim.servers[0]?.utilization ?? 0) >= 1 && sim.servers.slice(1).some((s) => s.utilization < 0.9);
    if (slowOverloaded && config.algorithm !== 'least-connections') {
      return { text: `${config.algorithm === 'round-robin' ? 'Round robin' : 'Random'} gives every server an equal share, but server 1 is slow. Its queue overflows while the others have spare room.`, tone: 'error' };
    }
    return {
      text: count === 1 ? 'One server can only do so much. Its queue is full, so new requests are rejected (HTTP 503). Add servers to scale out.' : 'Total traffic is above what the pool can handle. Queues are full and requests are being rejected.',
      tone: 'error',
    };
  }
  const busiest = Math.max(...sim.servers.map((s) => s.utilization));
  if (busiest >= 0.8) {
    const latency = Math.round(Math.max(...sim.servers.map(serverLatencyMs)));
    return { text: `Getting close to the limit. Requests wait in queues before being processed, and the slowest server is taking ~${latency} ms.`, tone: 'warn' };
  }
  return { text: 'Healthy: every request is answered quickly and servers have room to spare.', tone: 'ok' };
}
