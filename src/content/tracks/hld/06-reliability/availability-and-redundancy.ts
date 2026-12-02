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
  info: 'Everyone using the app, Priya included. For them the system is "up" only if every part on the request path works.',
};

const chainLb: DiagramNode = {
  id: 'lb',
  label: 'Load balancer',
  sublabel: '99.99%',
  kind: 'loadbalancer',
  x: 245,
  y: 170,
  w: 150,
  info: 'Spreads requests across the app servers and stops sending traffic to any server that fails its health checks. Here we give it an availability of 99.99%.',
};

const chainApp1: DiagramNode = {
  id: 'app1',
  label: 'App server 1',
  sublabel: '99.9%',
  kind: 'server',
  x: 445,
  y: 110,
  w: 150,
  info: 'Runs the application code. On its own, we say it’s available 99.9% of the time. Crashes, deploys and hardware faults take the rest.',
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
  info: 'An identical copy of app server 1. The load balancer can use either one, so the app tier fails only if both are down at the same time.',
};

const chainDb: DiagramNode = {
  id: 'db',
  label: 'Primary DB',
  sublabel: '99.9%',
  kind: 'database',
  x: 680,
  y: 110,
  w: 140,
  info: 'The database that holds the bookings. At first there’s only one, so every request that needs data depends on it.',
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
  info: 'People sending requests. They only ever see the load balancer’s address, so a failover behind it looks to them like a short blip at most.',
};

const foLb: DiagramNode = {
  id: 'lb',
  label: 'Load balancer',
  sublabel: 'runs health checks',
  kind: 'loadbalancer',
  x: 300,
  y: 170,
  w: 170,
  info: 'Sends traffic to the active server and checks each server with a **health check** every few seconds. It decides when to fail over.',
};

const foPrimary: DiagramNode = {
  id: 'primary',
  label: 'Primary',
  sublabel: '10.0.1.12',
  kind: 'server',
  x: 600,
  y: 90,
  w: 150,
  info: 'The server handling all the traffic right now in this **active-passive** pair.',
};

const foStandby: DiagramNode = {
  id: 'standby',
  label: 'Standby',
  sublabel: '10.0.1.13',
  kind: 'server',
  x: 600,
  y: 250,
  w: 150,
  info: 'An identical server. It’s running and kept up to date, but it gets no user traffic until the primary fails, like a generator waiting to start.',
};

const healthCheckConfig =
  'interval:            5 s\ntimeout:             2 s\nunhealthy threshold: 3 failed checks\nhealthy threshold:   2 passed checks';

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'It’s 9:59 am and Priya has the train booking app open, thumb over the button. Booking for tomorrow’s train opens at 10. She taps **Book** at 10:00:01 and gets "Something went wrong. Please try again." By the time the app works again, the seats are gone.\n\nSomewhere behind that screen, one thing broke. Maybe a disk died, a server crashed or a deploy went wrong. A deploy is a release of new code. In a system with hundreds of parts, something is failing almost all the time. Priya doesn’t care which part it was. She only knows the app didn’t work at the one moment she needed it.\n\nThat’s what **availability** measures: the share of time a system works for its users. Let’s learn to count it, work it out for a chain of parts, and raise it with **redundancy**. Redundancy means having more than one of everything that matters, plus a way to switch over when one copy fails.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'Why a hospital never trusts one power line',
      text: 'A hospital can’t let the lights go out in the middle of surgery, so it doesn’t rely on one power supply. A big hospital often takes power from two separate lines, and keeps a diesel generator ready as well.\n\nIf one line fails, the other keeps everything running without any switching at all. If both fail, a switch notices the power is gone and starts the generator. That takes a few seconds, not zero. And the backups only help if they don’t share a weak spot. Two lines from the same substation go dark together, and a generator nobody has tested may not start.',
    },
    {
      kind: 'table',
      caption: 'Every part of the hospital’s power plan has a partner in system design.',
      columns: ['At the hospital', 'In a system'],
      rows: [
        ['The lights stay on for surgery', 'Availability'],
        ['Two power lines, both carrying power', 'Active-active copies'],
        ['A generator waiting to start', 'An active-passive standby'],
        ['The switch that notices and starts the generator', 'Health checks and failover'],
        ['The few seconds before the generator runs', 'Failover time: detection plus switching'],
        ['Two lines from the same substation', 'Copies that fail together'],
        ['Testing the generator on purpose', 'A failover drill'],
      ],
    },
    {
      kind: 'terms',
      items: [
        { term: 'Availability', meaning: 'The share of time, or of requests, for which the system works correctly. It’s usually written as a percentage, such as 99.9%.' },
        { term: 'Redundancy', meaning: 'Running extra copies of a part, so that one failing doesn’t take the system down.' },
        { term: 'Single point of failure (SPOF)', meaning: 'A part with no backup. If it fails, the whole system or a whole feature fails with it.' },
        { term: 'Failover', meaning: 'Noticing that a part has failed and moving its work to a healthy copy.' },
        { term: 'SLO', meaning: 'Service level objective: the team’s own target for reliability, such as "99.9% of requests succeed over 30 days".' },
      ],
    },
    { kind: 'heading', text: 'Counting the nines' },
    {
      kind: 'text',
      text: 'How available is available enough? Teams answer in **nines**. 99.9% is "three nines" and 99.99% is "four nines". Each extra nine cuts the downtime you’re allowed by a factor of ten. It usually takes a lot more engineering effort to reach, too.\n\nThe simplest way to measure it is **uptime ÷ total time**. Many teams prefer to count requests instead: **successful requests ÷ total requests**. That version counts what users actually felt. Ten minutes down at 3 am, when almost nobody is booking, hurts far fewer people than ten minutes at 10 am.',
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
      text: 'Downtime = (1 − availability) × period. For 99.9% per year: 0.001 × 8,760 hours = 8.76 hours. For 99.99% per month: 0.0001 × 43,200 minutes = 4.32 minutes. Remember the formula and you’ll never need the table.',
    },
    { kind: 'heading', text: 'Chains multiply, copies add nines' },
    {
      kind: 'text',
      text: 'Priya’s booking doesn’t touch just one machine. It passes through a load balancer, then an app server, then a database. If **any** of them is down, her request fails. Parts in a chain like this are **in series**, and their availabilities **multiply**:\n\n`A(total) = A1 × A2 × A3 …`\n\nTwo dependencies that are each 99.9% available give 0.999 × 0.999 ≈ 0.998, about **99.8%**. Every part you add in series makes the whole system *less* available than its weakest part.\n\nNow put two copies side by side, like the hospital’s two power lines. The tier fails only if *both* copies are down at the same moment. Copies like these are **in parallel**. If each copy has availability `a` and failures are independent, two copies give:\n\n`A(pair) = 1 − (1 − a)²`\n\nTwo 99% servers give 1 − 0.01² = 0.9999, which is **99.99%**. Two 99.9% servers give 1 − 0.001² = 99.9999%. Let’s apply both rules to a small system, one box at a time.',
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
            caption: 'Priya’s booking goes through one load balancer, one app server and one database, and the answer comes back the same way. Each box shows how available it is on its own. Let’s work out the whole chain, then add copies one tier at a time.',
            focus: ['users', 'lb', 'app1', 'db'],
            activeEdges: ['u-lb', 'lb-a1', 'a1-db'],
            packets: [
              { path: ['users', 'lb', 'app1', 'db'], label: 'POST /bookings' },
              { path: ['db', 'app1', 'lb', 'users'], label: '201 Created', tone: 'response', delay: 3 },
            ],
          },
          {
            title: 'Series: multiply',
            caption: 'Her request needs all three boxes to work. Multiply: 0.9999 × 0.999 × 0.999 ≈ **99.79%**. That’s about 18 hours of downtime a year, worse than any single box.',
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
            caption: 'We add an identical app server behind the load balancer. Both talk to the same database, and the load balancer spreads requests across them.',
            show: ['app2', 'lb-a2', 'a2-db'],
            focus: ['lb', 'app1', 'app2', 'db'],
            activeEdges: ['lb-a1', 'lb-a2', 'a1-db', 'a2-db'],
            packets: [
              { path: ['lb', 'app1', 'db'], label: 'req A' },
              { path: ['lb', 'app2', 'db'], label: 'req B' },
            ],
          },
          {
            title: 'One app server crashes',
            caption: 'App server 1 crashes. Health checks take it out of rotation, so Priya’s booking goes through app server 2 and comes back as usual. She never notices.',
            focus: ['users', 'lb', 'app2', 'db', 'app1'],
            activeEdges: ['u-lb', 'lb-a2', 'a2-db'],
            nodeState: { app1: { tone: 'error', badge: 'down' }, app2: { tone: 'ok', badge: 'serving' } },
            packets: [
              { path: ['users', 'lb', 'app2', 'db'], label: 'POST /bookings' },
              { path: ['db', 'app2', 'lb', 'users'], label: '201 Created', tone: 'response', delay: 3 },
            ],
          },
          {
            title: 'Parallel: the app tier gains nines',
            caption: 'App server 1 is restarted. The app tier now fails only if both servers are down at once: 1 − 0.001² = 99.9999%. The whole system rises to about **99.89%**. The database is now the weakest link.',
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
            caption: 'A standby database gets a copy of every change from the primary. If the primary fails, the standby can be promoted to take its place.',
            show: ['standby', 'db-sb'],
            focus: ['db', 'standby'],
            activeEdges: ['db-sb'],
            packets: [{ path: ['db', 'standby'], label: 'replicate', tone: 'data' }],
          },
          {
            title: 'The load balancer is now the limit',
            caption: 'With both tiers doubled, the total is about **99.99%**: roughly 54 minutes of downtime a year. Now the single load balancer is what limits us. Real setups run load balancers in pairs too.',
            focus: ['lb', 'app1', 'app2', 'db', 'standby'],
            nodeState: {
              lb: { tone: 'warn', badge: '99.99%', note: 'now the weakest link' },
              db: { tone: 'ok', badge: 'pair 99.9999%' },
              standby: { tone: 'ok', badge: 'pair 99.9999%' },
            },
            inspect: [{ label: 'Calculation', content: 'A = 0.9999 × 0.999999 × 0.999999\n  ≈ 0.99990  (about 99.99%)\n\ndowntime ≈ 0.000102 × 525,600 min ≈ 54 min/year\n\nSimplified: assumes failures are independent\nand failover is instant. Neither is fully true.' }],
          },
        ],
      },
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'The parallel formula is optimistic',
      text: 'Remember the two power lines from the same substation? The formula assumes the copies fail **independently**, and in practice they often fail together. Both servers might get the same bad deploy. They might share one power supply, rack or network switch. Or they might both run out of memory in the same traffic spike. Failover also takes time, and the switching logic can fail too.\n\nSo treat the formula as a best case, and spread copies across machines, racks and zones so their failures really are independent. A **rack** is a cabinet of servers that share power and a network switch. An **availability zone** is one or more separate data centers inside a cloud region. Each zone has its own power and networking and sits physically apart from the others, so a fire or power cut in one zone shouldn’t reach the next. A region is one geographic area of a cloud provider, such as US-East. Regions are covered in [Multi-region architecture](lesson:multi-region-architecture).',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'AWS S3, February 2017: a hidden shared dependency',
      text: 'On February 28, 2017, S3 had a disruption in the US-EAST-1 region. In its public summary, AWS wrote that a member of the S3 team ran a command meant to remove a small number of servers. But "one of the inputs to the command was entered incorrectly and a larger set of servers was removed than intended."\n\nThen came the twist. The AWS Service Health Dashboard is the page customers check during outages, and its administration console itself depended on S3. So for a while AWS couldn’t update the status of individual services there. It used its Twitter account and a banner on the dashboard instead. Afterwards, AWS changed the tool to remove capacity more slowly and added safeguards against dropping below minimum capacity. Source: [AWS post-event summary](https://aws.amazon.com/message/41926/).',
    },
    {
      kind: 'think',
      question: 'Your service calls five internal services in a row for every request, and each one meets a 99.9% target. What’s the best availability your service can promise, and what does that tell you?',
      answer: '0.999⁵ ≈ 0.995, about **99.5%**. That’s roughly 3.6 hours of downtime a month. You can’t promise more than your dependencies give you together. So take some of them off the path that every request waits for. You could call some of them in the background, without waiting. You could cache their answers. Or you could degrade gracefully: when an optional one is down, carry on without it, so the whole request doesn’t fail.',
    },
    { kind: 'heading', text: 'Active-passive and active-active' },
    {
      kind: 'text',
      text: 'Back at the hospital, the two power lines carry power all the time, while the generator sits idle until it’s needed. Those are the two common ways to run copies of anything.\n\nIn **active-passive**, one copy does all the work. The other waits, kept up to date and ready to take over, like the generator. It’s also called primary-standby. Databases often run this way, because only one copy should accept writes at a time.\n\nIn **active-active**, every copy handles live traffic all the time, like the two power lines, or the two app servers behind the load balancer above. There’s no separate switch-over moment. When one copy fails, the others simply take its share.',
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
      text: 'Active-active only works if the survivors can carry the extra load. Say three servers each run at 80%. Lose one, and the other two would need 120% each, which they can’t give. A common rule is to size for **N+1**: enough capacity to lose any one copy and still serve peak traffic.',
    },
    { kind: 'heading', text: 'Failover, step by step' },
    {
      kind: 'text',
      text: 'Let’s slow down the generator moment and watch it second by second: an active-passive pair behind a load balancer, and a primary that suddenly dies. Keep an eye on the clock. The outage users see is **detection time + switch time**, never zero.',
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
            caption: 'All traffic goes to the primary. The standby is running and gets a copy of the state it needs, but serves no users. Like the generator, it’s ready and idle.',
            focus: ['users', 'lb', 'primary', 'standby'],
            activeEdges: ['u-lb', 'lb-p', 'p-s'],
            nodeState: { primary: { tone: 'ok', badge: 'active' }, standby: { badge: 'passive' } },
            packets: [
              { path: ['users', 'lb', 'primary'], label: 'requests' },
              { path: ['primary', 'standby'], label: 'state sync', tone: 'data', delay: 2 },
              { path: ['primary', 'lb', 'users'], label: 'responses', tone: 'response', delay: 2 },
            ],
            loop: true,
          },
          {
            title: 'Health checks pass',
            caption: 'Every 5 seconds the load balancer calls a small health endpoint on each server, the standby included. A quick `200 OK` means "I can serve traffic".',
            focus: ['lb', 'primary', 'standby'],
            activeEdges: ['lb-p', 'lb-s'],
            nodeState: { primary: { tone: 'ok', badge: 'healthy' }, standby: { tone: 'ok', badge: 'healthy' } },
            packets: [
              { path: ['lb', 'primary'], label: 'GET /healthz' },
              { path: ['primary', 'lb'], label: '200 OK', tone: 'response', delay: 1 },
              { path: ['lb', 'standby'], label: 'GET /healthz' },
              { path: ['standby', 'lb'], label: '200 OK', tone: 'response', delay: 1 },
            ],
            inspect: [
              { label: 'Health check', content: 'GET /healthz HTTP/1.1\nHost: 10.0.1.12\n\nHTTP/1.1 200 OK\nContent-Type: application/json\n\n{ "status": "ok" }' },
              { label: 'Health check settings', content: healthCheckConfig },
            ],
          },
          {
            title: 'The primary crashes',
            caption: 'At 10:00:00 a hardware fault freezes the primary and it stops answering. Requests in flight are lost. New requests sent to it time out, and the load balancer returns `504 Gateway Timeout`. It doesn’t know yet that the primary is gone.',
            focus: ['users', 'lb', 'primary'],
            activeEdges: ['u-lb', 'lb-p'],
            nodeState: { primary: { tone: 'error', badge: 'down' }, users: { tone: 'error', note: 'requests failing' } },
            packets: [
              { path: ['users', 'lb', 'primary'], label: 'request' },
              { path: ['lb', 'users'], label: '504 timeout', tone: 'error', delay: 3 },
            ],
          },
          {
            title: 'First failed check',
            caption: 'The check sent at 10:00:05 gets no answer within its 2-second timeout. One miss could be a blip, so the load balancer keeps sending traffic to the primary for now.',
            focus: ['lb', 'primary'],
            activeEdges: ['lb-p'],
            nodeState: { primary: { tone: 'error', badge: 'check 1/3 failed' }, users: { tone: 'error', note: 'requests failing' } },
            packets: [{ path: ['lb', 'primary'], label: 'GET /healthz', tone: 'error' }],
            inspect: [{ label: 'Load balancer log', content: '10:00:05 check primary 10.0.1.12: sent\n10:00:07 check primary 10.0.1.12: no answer in 2 s\n10:00:07 primary failures: 1/3, still in service' }],
          },
          {
            title: 'Threshold reached: primary marked unhealthy',
            caption: 'The checks sent at 10:00:10 and 10:00:15 fail too. After the third failure in a row, at 10:00:17, the load balancer marks the primary unhealthy and stops routing to it. Detection took about 17 seconds.',
            focus: ['lb', 'primary'],
            nodeState: { primary: { tone: 'error', badge: 'unhealthy' }, lb: { tone: 'warn', badge: 'failing over' } },
            inspect: [{ label: 'Load balancer log', content: '10:00:12 check primary: no answer, failures 2/3\n10:00:17 check primary: no answer, failures 3/3\n10:00:17 primary marked UNHEALTHY\n10:00:17 routing traffic to standby 10.0.1.13' }],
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
            caption: 'Answers flow back from the standby. Users saw about 17 seconds of errors, not hours. To shorten that, check more often or fail over after fewer failed checks. The cost is more false alarms from brief hiccups.',
            focus: ['users', 'lb', 'standby'],
            activeEdges: ['u-lb', 'lb-s'],
            nodeState: { users: { tone: 'ok', note: 'outage ≈ 17 s' }, standby: { tone: 'ok', badge: 'active' } },
            packets: [{ path: ['standby', 'lb', 'users'], label: '200 OK', tone: 'response' }],
          },
          {
            title: 'The old primary is repaired and catches up',
            caption: 'An engineer replaces the faulty part and the old primary starts again. First it copies the state it missed from the server that’s active now. It must never come back as a second primary on its own.',
            focus: ['primary', 'standby'],
            activeEdges: ['p-s'],
            nodeState: { primary: { tone: 'busy', badge: 'catching up' }, standby: { tone: 'ok', badge: 'active' } },
            packets: [{ path: ['standby', 'primary'], label: 'state sync', tone: 'data' }],
          },
          {
            title: 'It rejoins as the new standby',
            caption: 'It passes 2 health checks in a row, so the load balancer marks it healthy again. It rejoins as the new **standby**, and the pair is ready for the next failure.',
            focus: ['primary', 'standby', 'lb'],
            activeEdges: ['lb-p'],
            nodeState: { primary: { tone: 'ok', badge: 'passive' }, standby: { tone: 'ok', badge: 'active' } },
            packets: [
              { path: ['lb', 'primary'], label: 'GET /healthz' },
              { path: ['primary', 'lb'], label: '200 OK', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Load balancer log', content: '10:42:05 check 10.0.1.12: 200 OK, passes 1/2\n10:42:10 check 10.0.1.12: 200 OK, passes 2/2\n10:42:10 10.0.1.12 marked HEALTHY (standby)' }],
          },
        ],
      },
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Split brain',
      text: 'For anything that stores data, like a database, this is the most dangerous failover bug. What if the old primary wasn’t dead, only unreachable? Then both copies think they’re in charge, both accept writes, and their data drifts apart. This is called **split brain**. Real failover systems prevent it in two ways. **Fencing** cuts the old primary off so it can’t accept writes. And several machines must agree on who the leader is, which is the topic of [Consensus and leader election](lesson:consensus-and-leader-election).',
    },
    { kind: 'heading', text: 'SLIs, SLOs, SLAs and error budgets' },
    {
      kind: 'text',
      text: '"Up 99.9% of the month" doesn’t help Priya if the bad minutes fell at 10 am. So teams measure reliability the way users feel it, set a target, and agree in advance what happens when they miss it. Three related terms do this, and people mix them up all the time.',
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
      text: 'SLAs are usually **looser** than SLOs. That way the team gets an internal warning long before it breaks the contract.\n\nThe **error budget** is the other side of the SLO: `1 − SLO`. With a 99.9% SLO, 0.1% of requests may fail. If the service handles 10 million requests in 30 days, the budget is 10,000 failed requests. That’s about 43 minutes of full downtime. While budget remains, the team can ship features and take risks. When it’s used up, many teams slow releases and spend the time on reliability work instead. **The budget turns "how reliable should we be?" from an argument into an agreed number.**',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Error budgets at Google',
      text: 'Google’s Site Reliability Engineering book (2016) made error budgets popular. Its chapter [Embracing Risk](https://sre.google/sre-book/embracing-risk/) describes the rule used there. As long as error budget remains, new releases can be pushed. If SLO misses use up the budget, "releases are temporarily halted while additional resources are invested in system testing and development." The same chapter argues that "100% is probably never the right reliability target", because users can’t notice the difference beyond a point.',
    },
    {
      kind: 'callout',
      tone: 'note',
      title: '100% is the wrong target',
      text: 'Users reach you through phones, Wi-Fi and internet providers that are far less reliable than 99.99%, so past a point they can’t tell the difference. Each extra nine costs much more than the last. Pick the SLO your users actually need, and spend the rest on features.',
    },
    { kind: 'heading', text: 'RTO and RPO: planning for disasters' },
    {
      kind: 'text',
      text: 'Some failures are much bigger than one server: a whole data center lost, or a database corrupted by a bad script. For these, teams set two more targets.',
    },
    {
      kind: 'list',
      items: [
        '**RTO (recovery time objective)**: the longest you can accept before service is back. "Checkout must be back within 1 hour."',
        '**RPO (recovery point objective)**: the most data you can accept losing, measured in time. "We may lose at most the last 5 minutes of writes." Backups every 24 hours alone give an RPO of up to 24 hours. Continuous replication can bring it down to seconds. Synchronous replication can bring it close to zero.',
      ],
    },
    {
      kind: 'text',
      text: 'Lower RTO and RPO cost more: standby capacity that sits ready, replication across sites, and regular failover drills. A **drill** means failing something on purpose, at a planned time, with engineers watching. For example, you stop the primary database on a Tuesday afternoon. Then you check that the standby really takes over, and how long it takes. It’s the hospital starting its generator on a quiet day, not discovering on the night of a storm that it won’t start. **A backup or standby that has never been tested in a drill shouldn’t be trusted.**\n\nRunning in several regions is covered later in [Multi-region architecture](lesson:multi-region-architecture).',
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
    'Parts in **series multiply**: two 99.9% dependencies give about 99.8%. Redundant copies in **parallel** give 1 − (1 − a)², if their failures are independent.',
    'Find and remove **single points of failure**. The weakest part on the request path caps the whole system.',
    'Active-passive keeps a standby ready, like a generator. Active-active shares the load across all copies. Failover always costs detection time plus switch time.',
    'SLIs measure, SLOs set the internal target, SLAs are contracts. The **error budget** (1 − SLO) decides how much risk the team can take.',
    'RTO is how fast you must recover. RPO is how much data you can afford to lose. Only a drill proves you can meet them.',
  ],
  explainIt:
    'Availability is the fraction of time or requests that succeed: 99.9% allows about 43 minutes of downtime a month. Parts on the request path multiply, so a chain of 99.9% parts is less available than any one of them. Redundant copies only fail together, so we remove single points of failure by running two of everything important. Active-active tiers like stateless app servers just absorb a lost copy. Active-passive pairs like a database need health checks to detect the failure and promote the standby, and users see that time as an outage. We set an SLO such as 99.9% of requests succeeding over 30 days, and the 0.1% error budget tells us how much risk we can take with releases.',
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
