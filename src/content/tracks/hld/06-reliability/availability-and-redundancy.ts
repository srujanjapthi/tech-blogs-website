import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: where the nines go ---------- */

const chainUsers: DiagramNode = {
  id: 'users',
  label: 'Users',
  kind: 'user',
  x: 70,
  y: 170,
  w: 100,
  info: 'Everyone using the product. From their point of view the system is "up" only if every component on the request path works.',
};

const chainLb: DiagramNode = {
  id: 'lb',
  label: 'Load balancer',
  sublabel: '99.99%',
  kind: 'loadbalancer',
  x: 245,
  y: 170,
  w: 150,
  info: 'Spreads requests across app servers and stops sending traffic to servers that fail health checks. Here we give it an availability of 99.99%.',
};

const chainApp1: DiagramNode = {
  id: 'app1',
  label: 'App server 1',
  sublabel: '99.9%',
  kind: 'server',
  x: 445,
  y: 110,
  w: 150,
  info: 'Runs the application code. On its own we say it is available 99.9% of the time (crashes, deploys, hardware faults).',
};

const chainApp2: DiagramNode = {
  id: 'app2',
  label: 'App server 2',
  sublabel: '99.9%',
  kind: 'server',
  x: 445,
  y: 230,
  w: 150,
  hidden: true,
  info: 'An identical copy of app server 1. Because the load balancer can use either one, the app tier only fails if both are down at the same time.',
};

const chainDb: DiagramNode = {
  id: 'db',
  label: 'Primary DB',
  sublabel: '99.9%',
  kind: 'database',
  x: 680,
  y: 110,
  w: 140,
  info: 'The database that holds the data. At first there is only one, so every request that needs data depends on it.',
};

const chainStandby: DiagramNode = {
  id: 'standby',
  label: 'Standby DB',
  sublabel: '99.9%',
  kind: 'database',
  x: 680,
  y: 230,
  w: 140,
  hidden: true,
  info: 'A replica kept up to date and ready to take over if the primary fails (see [Database replication](lesson:database-replication)).',
};

/* ---------- Diagram 2: failover ---------- */

const foUsers: DiagramNode = {
  id: 'users',
  label: 'Users',
  kind: 'user',
  x: 90,
  y: 170,
  w: 110,
  info: 'Clients sending requests. They only see the load balancer’s address. A failover behind it looks to them like a short blip at most.',
};

const foLb: DiagramNode = {
  id: 'lb',
  label: 'Load balancer',
  sublabel: 'runs health checks',
  kind: 'loadbalancer',
  x: 300,
  y: 170,
  w: 170,
  info: 'Sends traffic to the active server and probes each server with a **health check** every few seconds. It decides when to fail over.',
};

const foPrimary: DiagramNode = {
  id: 'primary',
  label: 'Primary',
  sublabel: 'active',
  kind: 'server',
  x: 600,
  y: 90,
  w: 150,
  info: 'The server currently handling all traffic in this **active-passive** pair.',
};

const foStandby: DiagramNode = {
  id: 'standby',
  label: 'Standby',
  sublabel: 'passive',
  kind: 'server',
  x: 600,
  y: 250,
  w: 150,
  info: 'An identical server. It is running and kept up to date, but it gets no user traffic until the primary fails.',
};

const healthCheckConfig =
  'interval:            5 s\ntimeout:             2 s\nunhealthy threshold: 3 failed checks\nhealthy threshold:   2 passed checks';

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Hardware breaks, processes crash, networks drop packets and deploys go wrong. A deploy is a release of new code. In a system with hundreds of parts, something is failing almost all the time. Users do not care which part failed. They only notice whether the product works when they need it.\n\n**Availability** is the share of time a system is working for its users. This lesson shows how to measure it and how to calculate it for a chain of components. It also covers the main tool for raising it: **redundancy**. Redundancy means having more than one of everything that matters, plus a way to switch over when one copy fails.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      text: 'A plane with two engines is designed to keep flying if one engine fails. A plane with one engine has a single point of failure. Redundancy is the second engine. Failover is the pilot and the plane’s systems noticing the failure and flying on with the remaining engine.',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Availability', meaning: 'The fraction of time (or of requests) for which the system works correctly, usually written as a percentage such as 99.9%.' },
        { term: 'Redundancy', meaning: 'Running extra copies of a component so that one failing does not take the system down.' },
        { term: 'Single point of failure (SPOF)', meaning: 'A component with no backup: if it fails, the whole system or a whole feature fails.' },
        { term: 'Failover', meaning: 'Detecting that a component has failed and moving its work to a healthy copy.' },
        { term: 'SLO', meaning: 'Service level objective: an internal target for reliability, such as "99.9% of requests succeed over 30 days".' },
      ],
    },
    { kind: 'heading', text: 'Counting the nines' },
    {
      kind: 'text',
      text: 'Availability is usually quoted as a number of "nines". 99.9% is "three nines", 99.99% is "four nines". Each extra nine cuts the allowed downtime by a factor of ten. It also usually takes a lot more engineering effort to reach.\n\nThe simplest way to compute it is **uptime ÷ total time**. Many teams prefer a version based on requests: **successful requests ÷ total requests**. It counts what users actually experienced.',
    },
    {
      kind: 'table',
      caption: 'Allowed downtime, based on a 365-day year and a 30-day month. Values are rounded.',
      columns: ['Availability', 'Per year', 'Per month', 'Per day'],
      rows: [
        ['99% (two nines)', '~3.65 days', '~7.2 hours', '~14.4 minutes'],
        ['99.9% (three nines)', '~8.76 hours', '~43.2 minutes', '~1.44 minutes'],
        ['99.95%', '~4.38 hours', '~21.6 minutes', '~43.2 seconds'],
        ['99.99% (four nines)', '~52.6 minutes', '~4.32 minutes', '~8.64 seconds'],
        ['99.999% (five nines)', '~5.26 minutes', '~25.9 seconds', '~0.86 seconds'],
      ],
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Do the arithmetic yourself',
      text: 'Downtime = (1 − availability) × period. For 99.9% per year: 0.001 × 8,760 hours = 8.76 hours. For 99.99% per month: 0.0001 × 43,200 minutes = 4.32 minutes. Knowing the formula is more useful than memorizing the table.',
    },
    { kind: 'heading', text: 'Chains multiply, copies add nines' },
    {
      kind: 'text',
      text: 'A request usually passes through several components: a load balancer, an app server, a database. If **any** of them is down, the request fails. Components in a chain like this are **in series**, and their availabilities **multiply**:\n\n`A(total) = A1 × A2 × A3 …`\n\nTwo dependencies that are each 99.9% available give 0.999 × 0.999 ≈ 0.998, about **99.8%**. Every component you add in series makes the whole system *less* available than its weakest part.\n\nRedundant copies are **in parallel**: the tier only fails if *all* copies fail at once. If each copy has availability `a` and failures are independent, two copies give:\n\n`A(pair) = 1 − (1 − a)²`\n\nTwo 99% servers give 1 − 0.01² = 0.9999, which is **99.99%**. Two 99.9% servers give 1 − 0.001² = 99.9999%. Step through the diagram to see both rules applied to a small system.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Where the nines go',
        width: 800,
        height: 300,
        nodes: [chainUsers, chainLb, chainApp1, chainApp2, chainDb, chainStandby],
        edges: [
          { id: 'u-lb', from: 'users', to: 'lb' },
          { id: 'lb-a1', from: 'lb', to: 'app1' },
          { id: 'lb-a2', from: 'lb', to: 'app2', hidden: true },
          { id: 'a1-db', from: 'app1', to: 'db' },
          { id: 'a2-db', from: 'app2', to: 'db', hidden: true },
          { id: 'db-sb', from: 'db', to: 'standby', dashed: true, hidden: true },
        ],
        steps: [
          {
            title: 'A simple chain',
            caption: 'Every request goes through one load balancer, one app server and one database. Each box shows how available it is on its own.',
            focus: ['users', 'lb', 'app1', 'db'],
            activeEdges: ['u-lb', 'lb-a1', 'a1-db'],
            packets: [{ path: ['users', 'lb', 'app1', 'db'], label: 'GET /orders' }],
          },
          {
            title: 'Series: multiply',
            caption: 'The request needs all three boxes. Multiply: 0.9999 × 0.999 × 0.999 ≈ **99.79%**. That is roughly 18 hours of downtime a year, worse than any single box.',
            focus: ['lb', 'app1', 'db'],
            nodeState: {
              lb: { badge: '99.99%' },
              app1: { tone: 'warn', badge: '99.9%', note: 'single point of failure' },
              db: { tone: 'warn', badge: '99.9%', note: 'single point of failure' },
            },
            inspect: [{ label: 'Calculation', content: 'A = A(lb) × A(app) × A(db)\n  = 0.9999 × 0.999 × 0.999\n  ≈ 0.99790  (99.79%)\n\ndowntime ≈ 0.0021 × 8,760 h ≈ 18.4 h/year' }],
          },
          {
            title: 'Add a second app server',
            caption: 'We add an identical app server behind the load balancer. If one crashes, health checks take it out and the other keeps serving.',
            show: ['app2', 'lb-a2', 'a2-db'],
            focus: ['lb', 'app1', 'app2'],
            activeEdges: ['lb-a1', 'lb-a2'],
            packets: [
              { path: ['lb', 'app1'], label: 'req A' },
              { path: ['lb', 'app2'], label: 'req B' },
            ],
          },
          {
            title: 'Parallel: the app tier gains nines',
            caption: 'The app tier now fails only if both servers are down at once: 1 − 0.001² = 99.9999%. The whole system rises to about **99.89%**. The database is now the weakest link.',
            focus: ['lb', 'app1', 'app2', 'db'],
            nodeState: {
              app1: { tone: 'ok', badge: 'pair 99.9999%' },
              app2: { tone: 'ok', badge: 'pair 99.9999%' },
              db: { tone: 'warn', badge: '99.9%', note: 'still a single point of failure' },
            },
            inspect: [{ label: 'Calculation', content: 'A(app pair) = 1 − (1 − 0.999)²\n            = 1 − 0.000001 = 0.999999\n\nA = 0.9999 × 0.999999 × 0.999\n  ≈ 0.99890  (99.89%, ~9.6 h/year)' }],
          },
          {
            title: 'Add a standby database',
            caption: 'A standby database receives a copy of every change from the primary. If the primary fails, the standby can be promoted to take its place.',
            show: ['standby', 'db-sb'],
            focus: ['db', 'standby'],
            activeEdges: ['db-sb'],
            packets: [{ path: ['db', 'standby'], label: 'replicate', tone: 'data' }],
          },
          {
            title: 'The load balancer is now the limit',
            caption: 'With both data tiers doubled, the total is about **99.99%**: roughly 53 minutes a year. Now the single load balancer limits us. Real setups run load balancers in pairs too.',
            focus: ['lb', 'app1', 'app2', 'db', 'standby'],
            nodeState: {
              lb: { tone: 'warn', badge: '99.99%', note: 'now the weakest link' },
              db: { tone: 'ok', badge: 'pair 99.9999%' },
              standby: { tone: 'ok', badge: 'pair 99.9999%' },
            },
            inspect: [{ label: 'Calculation', content: 'A = 0.9999 × 0.999999 × 0.999999\n  ≈ 0.99990  (about 99.99%)\n\nSimplified: assumes failures are independent\nand failover is instant. Neither is fully true.' }],
          },
        ],
      },
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'The parallel formula is optimistic',
      text: 'It assumes the copies fail **independently**. In practice they often fail together. Both servers might get the same bad deploy. They might share the same power supply, rack or network switch. Or they might both run out of memory in the same traffic spike. Failover also takes time, and the switching logic can fail too.\n\nTreat the formula as an upper bound. Spread copies across machines, racks and zones so their failures really are independent. A **rack** is a cabinet of servers that share power and a network switch. An **availability zone** is one or more separate data centers inside a cloud region. Each zone has its own power and networking and sits physically apart from the others, so a fire or power cut in one zone should not reach the next. A region is one geographic area of a cloud provider, such as US-East. Regions are covered in [Multi-region architecture](lesson:multi-region-architecture).',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'AWS S3, February 2017: a hidden shared dependency',
      text: 'On February 28, 2017, S3 had a disruption in the US-EAST-1 region. In its public summary, AWS wrote that a member of the S3 team ran a command meant to remove a small number of servers. But "one of the inputs to the command was entered incorrectly and a larger set of servers was removed than intended."\n\nThe AWS Service Health Dashboard is the page customers check during outages. Its administration console itself depended on S3. So for a while AWS could not update the status of individual services there. It used its Twitter account and a banner on the dashboard instead. AWS changed the tool to remove capacity more slowly. It also added safeguards against dropping below minimum capacity. Source: [AWS post-event summary](https://aws.amazon.com/message/41926/).',
    },
    {
      kind: 'think',
      question: 'Your service calls five internal services in series for every request. Each one meets a 99.9% target. What is the best availability your service can promise, and what does that suggest?',
      answer: '0.999⁵ ≈ 0.995, about **99.5%**, which is roughly 3.6 hours of downtime a month. You cannot promise more than your dependencies give you combined. It suggests taking some dependencies off the path that every request waits for. You could call some of them asynchronously, in the background. You could cache their answers. Or you could degrade gracefully: when an optional one is down, carry on without it so the whole request does not fail.',
    },
    { kind: 'heading', text: 'Active-passive and active-active' },
    {
      kind: 'text',
      text: 'There are two common ways to run redundant copies.\n\nIn **active-passive**, one copy handles all the work. The other waits, kept up to date and ready to take over. This setup is also called primary-standby. It is common for databases, where only one copy should accept writes at a time.\n\nIn **active-active**, every copy handles live traffic all the time, like the two app servers behind the load balancer above. There is no separate "switch over" moment. When one copy fails, the others simply take its share.',
    },
    {
      kind: 'table',
      columns: ['', 'Active-passive', 'Active-active'],
      rows: [
        ['Normal operation', 'One copy works, one waits', 'All copies share the load'],
        ['On failure', 'Detect, then promote the standby', 'Remaining copies absorb the traffic'],
        ['Failover time', 'Seconds to minutes (detection + promotion)', 'Near zero for stateless tiers, once health checks remove the failed copy'],
        ['Cost', 'Standby capacity sits idle', 'All capacity is used, but you need headroom to absorb a lost copy'],
        ['Typical use', 'Databases with a single writer, legacy apps', 'Stateless app servers, caches, load balancer pairs'],
        ['Main risk', 'The standby may be stale or untested', 'Copies that share state must coordinate writes'],
      ],
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Keep headroom',
      text: 'Active-active only works if the survivors can carry the extra load. Three servers each running at 80% cannot absorb a lost peer: the remaining two would need 120% each. A common rule is to size for **N+1**: enough capacity to lose any one copy and still serve peak traffic.',
    },
    { kind: 'heading', text: 'Failover, step by step' },
    {
      kind: 'text',
      text: 'Here is an active-passive pair behind a load balancer. Watch how long each phase takes: the outage users see is **detection time + switch time**, not zero.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The primary fails and the standby takes over',
        width: 800,
        height: 330,
        nodes: [foUsers, foLb, foPrimary, foStandby],
        edges: [
          { id: 'u-lb', from: 'users', to: 'lb' },
          { id: 'lb-p', from: 'lb', to: 'primary' },
          { id: 'lb-s', from: 'lb', to: 'standby', dashed: true },
          { id: 'p-s', from: 'primary', to: 'standby', dashed: true },
        ],
        steps: [
          {
            title: 'Normal operation',
            caption: 'All traffic goes to the primary. The standby is running and receives a copy of the state it needs, but serves no users.',
            focus: ['users', 'lb', 'primary', 'standby'],
            activeEdges: ['u-lb', 'lb-p', 'p-s'],
            nodeState: { primary: { tone: 'ok', badge: 'active' }, standby: { badge: 'passive' } },
            packets: [
              { path: ['users', 'lb', 'primary'], label: 'requests' },
              { path: ['primary', 'standby'], label: 'state sync', tone: 'data', delay: 1 },
            ],
            loop: true,
          },
          {
            title: 'Health checks pass',
            caption: 'Every 5 seconds the load balancer calls a lightweight health endpoint on each server. A quick `200 OK` means "I can serve traffic".',
            focus: ['lb', 'primary'],
            activeEdges: ['lb-p'],
            nodeState: { primary: { tone: 'ok', badge: 'healthy' } },
            packets: [
              { path: ['lb', 'primary'], label: 'GET /healthz' },
              { path: ['primary', 'lb'], label: '200 OK', tone: 'response', delay: 1 },
            ],
            inspect: [
              { label: 'Health check', content: 'GET /healthz HTTP/1.1\nHost: 10.0.1.12\n\nHTTP/1.1 200 OK\nContent-Type: application/json\n\n{ "status": "ok" }' },
              { label: 'Health check settings', content: healthCheckConfig },
            ],
          },
          {
            title: 'The primary crashes',
            caption: 'At 10:00:00 the primary’s process dies. Requests already in flight fail, and new requests sent to it time out. The load balancer does not know yet.',
            focus: ['users', 'lb', 'primary'],
            activeEdges: ['u-lb', 'lb-p'],
            nodeState: { primary: { tone: 'error', badge: 'down' }, users: { tone: 'error', note: 'requests failing' } },
            packets: [{ path: ['users', 'lb', 'primary'], label: 'request', tone: 'error' }],
          },
          {
            title: 'First failed check',
            caption: 'The next health check gets no answer within the 2-second timeout. One failure could be a blip, so the load balancer keeps sending traffic to the primary for now.',
            focus: ['lb', 'primary'],
            activeEdges: ['lb-p'],
            nodeState: { primary: { tone: 'error', badge: 'check 1/3 failed' }, users: { tone: 'error', note: 'requests failing' } },
            packets: [{ path: ['lb', 'primary'], label: 'GET /healthz', tone: 'error' }],
            inspect: [{ label: 'Load balancer log', content: '10:00:05 check primary 10.0.1.12: timeout (2 s)\n10:00:05 primary failures: 1/3, still in service' }],
          },
          {
            title: 'Threshold reached: primary marked unhealthy',
            caption: 'After the third failure in a row, around 10:00:15, the load balancer marks the primary unhealthy and stops routing to it. Detection took about 15 seconds.',
            focus: ['lb', 'primary'],
            nodeState: { primary: { tone: 'error', badge: 'unhealthy' }, lb: { tone: 'warn', badge: 'failing over' } },
            inspect: [{ label: 'Load balancer log', content: '10:00:10 check primary: timeout, failures 2/3\n10:00:15 check primary: timeout, failures 3/3\n10:00:15 primary marked UNHEALTHY\n10:00:15 routing traffic to standby 10.0.1.13' }],
          },
          {
            title: 'Traffic moves to the standby',
            caption: 'The load balancer now sends every request to the standby, which becomes the active server. For a database, this is where the standby would be **promoted** to accept writes.',
            focus: ['users', 'lb', 'standby'],
            activeEdges: ['u-lb', 'lb-s'],
            nodeState: { standby: { tone: 'ok', badge: 'active' }, primary: { tone: 'error', badge: 'unhealthy' } },
            packets: [{ path: ['users', 'lb', 'standby'], label: 'requests' }],
            loop: true,
          },
          {
            title: 'Users are served again',
            caption: 'Users saw roughly 15 seconds of errors, not hours. To shorten it, check more often or fail over after fewer failed checks. The cost is more false alarms from brief hiccups.',
            focus: ['users', 'standby'],
            nodeState: { users: { tone: 'ok', note: 'outage ≈ 15 s' }, standby: { tone: 'ok', badge: 'active' } },
          },
          {
            title: 'The old primary returns as standby',
            caption: 'Once repaired, the old primary must pass 2 checks in a row and catch up on state. It rejoins as the new **standby**. It must not resume as a second primary on its own.',
            focus: ['primary', 'standby', 'lb'],
            activeEdges: ['lb-p'],
            nodeState: { primary: { tone: 'busy', badge: 'passive', note: 'catching up' }, standby: { tone: 'ok', badge: 'active' } },
            packets: [{ path: ['standby', 'primary'], label: 'state sync', tone: 'data' }],
          },
        ],
      },
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Split brain',
      text: 'For systems that store data, like databases, the most dangerous failover bug is **split brain**. It happens when the old primary was only unreachable, not dead. Both copies then accept writes at once, and their data drifts apart. Real failover systems prevent this in two ways. **Fencing** cuts the old primary off. And several machines agree on who the leader is, which is the topic of [Consensus and leader election](lesson:consensus-and-leader-election).',
    },
    { kind: 'heading', text: 'SLIs, SLOs, SLAs and error budgets' },
    {
      kind: 'text',
      text: 'To manage reliability you need to measure it the way users feel it, set a target, and decide what to do when you miss it. Three related terms do this, and they are often confused.',
    },
    {
      kind: 'table',
      columns: ['Term', 'What it is', 'Example'],
      rows: [
        ['**SLI** (indicator)', 'A measurement of how the service is behaving, as a ratio of good events to all events', 'Share of `GET /checkout` requests that return a non-5xx status (not a server error) in under 500 ms'],
        ['**SLO** (objective)', 'The internal target for an SLI over a time window', '99.9% of checkout requests are good, measured over 30 days'],
        ['**SLA** (agreement)', 'A contract with customers, with consequences if it is missed', '99.5% monthly uptime, or customers get a service credit (a partial refund on their bill)'],
      ],
    },
    {
      kind: 'text',
      text: 'SLAs are usually **looser** than SLOs, so the team gets an internal warning long before the contract is breached.\n\nThe **error budget** is the flip side of the SLO: `1 − SLO`. With a 99.9% SLO, 0.1% of requests may fail. If the service handles 10 million requests in 30 days, the budget is 10,000 failed requests. That is about 43 minutes of full downtime. While budget remains, the team can ship features and take risks. When it is used up, many teams slow releases and spend the time on reliability work instead. The budget turns "how reliable should we be?" into an agreed number instead of an argument.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Error budgets at Google',
      text: 'Google’s Site Reliability Engineering book (2016) made error budgets popular. Its chapter [Embracing Risk](https://sre.google/sre-book/embracing-risk/) describes the rule used there. As long as error budget remains, new releases can be pushed. If SLO misses use up the budget, "releases are temporarily halted while additional resources are invested in system testing and development." The same chapter argues that "100% is probably never the right reliability target", because users cannot notice the difference beyond a point.',
    },
    {
      kind: 'callout',
      tone: 'note',
      title: '100% is the wrong target',
      text: 'Users reach you through phones, Wi-Fi and ISPs that are far less reliable than 99.99%, so they cannot tell the difference beyond a point. Each extra nine costs much more than the last. Pick the SLO users actually need, and spend the rest on features.',
    },
    { kind: 'heading', text: 'RTO and RPO: planning for disasters' },
    {
      kind: 'text',
      text: 'For larger failures, such as losing a whole data center or a corrupted database, teams set two more targets:',
    },
    {
      kind: 'list',
      items: [
        '**RTO (recovery time objective)**: the maximum acceptable time to restore service. "Checkout must be back within 1 hour."',
        '**RPO (recovery point objective)**: the maximum acceptable data loss, measured in time. "We may lose at most the last 5 minutes of writes." Backups every 24 hours alone give an RPO of up to 24 hours. Continuous replication can bring it down to seconds. Synchronous replication can bring it close to zero.',
      ],
    },
    {
      kind: 'text',
      text: 'Lower RTO and RPO cost more: standby capacity that sits ready, replication across sites, and regular failover drills. A **drill** means failing something on purpose, at a planned time, with engineers watching. For example, you stop the primary database on a Tuesday afternoon. You check that the standby really takes over, and how long it takes. A backup or standby that has never been tested in a drill should not be trusted.\n\nRunning in several regions is covered later in [Multi-region architecture](lesson:multi-region-architecture).',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Netflix’s Chaos Monkey',
      text: 'Netflix took drills further. In 2011 it described Chaos Monkey on its tech blog, and it later open-sourced the tool. Its [GitHub repository](https://github.com/Netflix/chaosmonkey) says Chaos Monkey "randomly terminates virtual machine instances and [containers](lesson:containers-and-orchestration) that run inside of your production environment". It gives the reason: "exposing engineers to failures more frequently incentivizes them to build resilient services." If losing one server is a normal, daily event, nobody can quietly ship a single point of failure.',
    },
  ],
  takeaways: [
    'Availability is the share of time or requests that work. Downtime = (1 − availability) × period: 99.9% is about 8.76 hours a year, 99.99% about 52.6 minutes.',
    'Components in **series multiply**: two 99.9% dependencies give about 99.8%. Redundant copies in **parallel** give 1 − (1 − a)², assuming independent failures.',
    'Find and remove **single points of failure**. The weakest component in the chain caps the whole system.',
    'Active-passive keeps a standby ready. Active-active shares load across all copies. Failover takes detection time plus switch time.',
    'SLIs measure, SLOs set the internal target, SLAs are contracts. The **error budget** (1 − SLO) decides how much risk the team can take.',
    'RTO is how fast you must recover. RPO is how much data you can afford to lose.',
  ],
  explainIt:
    'Availability is the fraction of time or requests that succeed: 99.9% allows about 43 minutes of downtime a month. Components on the request path multiply, so a chain of 99.9% parts is less available than any one of them. Redundant copies only fail together, so we remove single points of failure by running two of everything important. Active-active tiers like stateless app servers just absorb a lost copy. Active-passive pairs like a database need health checks to detect the failure and promote the standby, and users see that time as an outage. We set an SLO such as 99.9% of requests succeeding over 30 days, and the 0.1% error budget tells us how much risk we can take with releases.',
  references: [
    {
      title: 'Service Level Objectives',
      url: 'https://sre.google/sre-book/service-level-objectives/',
      source: 'Google SRE book',
      note: 'The original explanation of SLIs, SLOs and SLAs, with advice on choosing good indicators. Beginner to intermediate.',
    },
    {
      title: 'Embracing Risk',
      url: 'https://sre.google/sre-book/embracing-risk/',
      source: 'Google SRE book',
      note: 'Where the error budget idea comes from, and why 100% is the wrong reliability target.',
    },
    {
      title: 'Summary of the Amazon S3 Service Disruption in the Northern Virginia (US-EAST-1) Region',
      url: 'https://aws.amazon.com/message/41926/',
      source: 'AWS',
      note: 'A short, readable post-incident summary showing how one mistyped command and hidden dependencies became a large outage.',
    },
    {
      title: 'Netflix/chaosmonkey',
      url: 'https://github.com/Netflix/chaosmonkey',
      source: 'Netflix (GitHub)',
      note: 'The open-source tool that terminates production instances at random to prove failover works.',
    },
  ],
});
