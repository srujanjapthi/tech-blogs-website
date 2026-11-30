import { defineLesson } from '@/content/types';
import type { DiagramEdge, DiagramGroup, DiagramNode } from '@/engine/diagram/types';

// ---------- Routing diagram ----------

const dns: DiagramNode = {
  id: 'dns',
  label: 'DNS',
  sublabel: 'latency-based',
  kind: 'dns',
  x: 120,
  y: 80,
  info: 'An authoritative DNS service with latency-based routing and health checks. It answers each lookup with the address of the closest region that is currently healthy.',
};
const user: DiagramNode = { id: 'user', label: 'User', sublabel: 'in Sydney', kind: 'user', x: 120, y: 290, info: 'A user in Australia opening the app.' };
const syd: DiagramNode = {
  id: 'syd',
  label: 'Sydney',
  sublabel: 'app + database',
  kind: 'server',
  x: 610,
  y: 100,
  w: 150,
  info: 'A full copy of the application stack in a data center region in Sydney: load balancer, app servers and a database replica.',
};
const va: DiagramNode = {
  id: 'va',
  label: 'Virginia',
  sublabel: 'app + database',
  kind: 'server',
  x: 610,
  y: 300,
  w: 150,
  info: 'The same stack in a region in the eastern United States, roughly 200 ms away from Sydney for a round trip.',
};
const routingGroups: DiagramGroup[] = [
  { id: 'g-syd', label: 'Region: Australia', x: 440, y: 30, w: 340, h: 140 },
  { id: 'g-va', label: 'Region: US East', x: 440, y: 230, w: 340, h: 140 },
];

// ---------- Active-passive diagram ----------

const users: DiagramNode = { id: 'users', label: 'Users', kind: 'user', x: 80, y: 200, w: 110, info: 'All users, worldwide. In active-passive, they are all served by the primary region.' };
const appA: DiagramNode = { id: 'appA', label: 'App servers', sublabel: 'stateless', kind: 'server', x: 335, y: 110, w: 150, info: 'Stateless app servers in the primary region. Easy to run anywhere: any copy can handle any request.' };
const dbA: DiagramNode = { id: 'dbA', label: 'Primary DB', sublabel: 'takes writes', kind: 'database', x: 335, y: 300, w: 150, info: 'The only database accepting writes. It streams its changes to the standby region asynchronously.' };
const appB: DiagramNode = { id: 'appB', label: 'App servers', sublabel: 'scaled down', kind: 'server', x: 655, y: 110, w: 150, info: 'App servers in the standby region. Often only a few instances run, and more are started (scaled out) during a failover.' };
const dbB: DiagramNode = { id: 'dbB', label: 'Standby DB', sublabel: 'async replica', kind: 'database', x: 655, y: 300, w: 150, info: 'A read-only replica that receives the primary’s changes a little late. During a failover it is promoted to take writes.' };
const apGroups: DiagramGroup[] = [
  { id: 'g-a', label: 'Primary region', x: 230, y: 30, w: 210, h: 340 },
  { id: 'g-b', label: 'Standby region', x: 550, y: 30, w: 210, h: 340 },
];
const apEdges: DiagramEdge[] = [
  { id: 'u-a', from: 'users', to: 'appA' },
  { id: 'a-dba', from: 'appA', to: 'dbA' },
  { id: 'dba-dbb', from: 'dbA', to: 'dbB', dashed: true, label: 'async' },
  { id: 'b-dbb', from: 'appB', to: 'dbB' },
  { id: 'u-b', from: 'users', to: 'appB', hidden: true },
];

// ---------- Active-active diagram ----------

const euUser: DiagramNode = { id: 'euUser', label: 'Sam (phone)', sublabel: 'in Paris', kind: 'mobile', x: 110, y: 90, w: 150, info: 'Sam, editing their profile on a phone while in Europe.' };
const usUser: DiagramNode = { id: 'usUser', label: 'Sam (laptop)', sublabel: 'VPN via US', kind: 'browser', x: 110, y: 300, w: 150, info: 'The same account on a laptop that uses a VPN. A VPN sends all of a device’s traffic through a server elsewhere, here in the US.' };
const eu: DiagramNode = { id: 'eu', label: 'EU region', sublabel: 'takes writes', kind: 'database', x: 560, y: 90, w: 150, info: 'An active region: it accepts reads and writes locally and replicates its changes to the US region asynchronously.' };
const us: DiagramNode = { id: 'us', label: 'US region', sublabel: 'takes writes', kind: 'database', x: 560, y: 300, w: 150, info: 'Another active region, also accepting writes and replicating to the EU region asynchronously.' };
const aaEdges: DiagramEdge[] = [
  { id: 'eu-u', from: 'euUser', to: 'eu' },
  { id: 'us-u', from: 'usUser', to: 'us' },
  { id: 'eu-us', from: 'eu', to: 'us', both: true, dashed: true, label: 'async' },
];

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'So far our systems have lived in one region: one geographic area with one or a few nearby data centers. That has three limits. **Latency**: a user in Sydney talking to servers in Virginia waits roughly 200 ms for every round trip, and a page that needs several round trips feels slow. **Disaster recovery**: whole regions do go down, through power or network failures, natural disasters, or a bad configuration change rolled out everywhere at once. **Data residency**: some laws and customer contracts require certain data to stay in a particular country or region.\n\nRunning in several regions addresses all three. It also brings every hard problem from this module together, because the regions are far apart and the network between them is slow.',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Region', meaning: 'A geographic area, like "US East" or "Australia", containing one or more data centers. Regions are far enough apart that one disaster should not take out two.' },
        { term: 'Failover', meaning: 'Moving traffic and write responsibility from a failed region to a healthy one.' },
        { term: 'RPO (recovery point objective)', meaning: 'How much recent data you can afford to lose in a disaster, measured in time: "at most 5 seconds of writes".' },
        { term: 'RTO (recovery time objective)', meaning: 'How long you can afford to be down before service is restored: "back within 15 minutes".' },
        { term: 'Active-passive', meaning: 'One region serves traffic and takes writes; another stands by, ready to take over.' },
        { term: 'Active-active', meaning: 'Several regions serve traffic and accept writes at the same time.' },
      ],
    },
    { kind: 'heading', text: 'Sending users to the nearest healthy region' },
    {
      kind: 'text',
      text: 'The first job is routing. The most common tool is [DNS](lesson:ip-addresses-and-dns) with **latency-based** or **geographic** routing: the DNS service answers the same hostname with different IP addresses depending on where the request comes from, and health checks remove regions that are failing.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Latency-based DNS routing with a regional failure',
        width: 800,
        height: 400,
        nodes: [dns, user, syd, va],
        groups: routingGroups,
        edges: [
          { id: 'u-dns', from: 'user', to: 'dns' },
          { id: 'u-syd', from: 'user', to: 'syd' },
          { id: 'u-va', from: 'user', to: 'va' },
        ],
        steps: [
          {
            title: 'DNS keeps checking every region',
            caption: 'The DNS service sends health checks to each region every few seconds. Both regions are healthy.',
            focus: ['dns', 'syd', 'va'],
            loop: true,
            nodeState: { syd: { tone: 'ok', badge: 'healthy' }, va: { tone: 'ok', badge: 'healthy' } },
            packets: [
              { path: ['dns', 'syd'], label: 'health check', tone: 'event' },
              { path: ['dns', 'va'], label: 'health check', tone: 'event' },
            ],
          },
          {
            title: 'The user looks up the hostname',
            caption: 'A user in Sydney opens the app. Their DNS resolver asks for the address of `app.example.com`.',
            focus: ['user', 'dns'],
            activeEdges: ['u-dns'],
            nodeState: { syd: { tone: 'ok', badge: 'healthy' }, va: { tone: 'ok', badge: 'healthy' } },
            packets: [{ path: ['user', 'dns'], label: 'app.example.com?' }],
          },
          {
            title: 'DNS answers with the closest healthy region',
            caption: 'The request comes from Australia. The Sydney region is healthy and has the lowest latency for this user, so DNS returns its address with a short TTL (time to live) of 60 seconds.',
            focus: ['user', 'dns'],
            activeEdges: ['u-dns'],
            nodeState: { syd: { tone: 'ok', badge: 'healthy' }, va: { tone: 'ok', badge: 'healthy' } },
            packets: [{ path: ['dns', 'user'], label: 'Sydney IP, TTL 60', tone: 'response' }],
            inspect: [{ label: 'DNS answer', content: 'app.example.com.  60  IN  A  203.0.113.10\n; 203.0.113.10 = Sydney load balancer' }],
          },
          {
            title: 'The user is served nearby',
            caption: 'Requests go to Sydney with round trips of around 10 ms instead of about 200 ms.',
            focus: ['user', 'syd'],
            activeEdges: ['u-syd'],
            nodeState: { syd: { tone: 'ok', badge: '~10 ms RTT' }, user: { tone: 'ok', note: 'fast' } },
            packets: [
              { path: ['user', 'syd'], label: 'GET /feed' },
              { path: ['syd', 'user'], label: '200 OK', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'The Sydney region fails',
            caption: 'A major outage takes the Sydney region down. Its health checks start failing, and after a few failures in a row DNS marks it unhealthy.',
            focus: ['dns', 'syd'],
            nodeState: { syd: { tone: 'error', badge: 'unhealthy' }, va: { tone: 'ok', badge: 'healthy' } },
            packets: [{ path: ['dns', 'syd'], label: 'health check', tone: 'error' }],
          },
          {
            title: 'New lookups get the next-best region',
            caption: 'DNS stops handing out Sydney’s address. Clients that cached the old answer keep trying Sydney until their 60-second TTL expires, which is why failover by DNS is not instant and why TTLs are kept short.',
            focus: ['user', 'dns'],
            activeEdges: ['u-dns'],
            nodeState: { syd: { tone: 'error', badge: 'unhealthy' }, va: { tone: 'ok', badge: 'healthy' } },
            packets: [{ path: ['dns', 'user'], label: 'Virginia IP', tone: 'response' }],
            inspect: [{ label: 'DNS answer', content: 'app.example.com.  60  IN  A  198.51.100.20\n; 198.51.100.20 = Virginia load balancer' }],
          },
          {
            title: 'Slower, but working',
            caption: 'The user is now served from Virginia. Each round trip takes about 200 ms, but the app works. The region must have enough spare capacity to absorb Sydney’s traffic.',
            focus: ['user', 'va'],
            activeEdges: ['u-va'],
            nodeState: { syd: { tone: 'error', badge: 'down' }, va: { tone: 'ok', badge: '~200 ms RTT' }, user: { tone: 'warn', note: 'slower, but up' } },
            packets: [
              { path: ['user', 'va'], label: 'GET /feed' },
              { path: ['va', 'user'], label: '200 OK', tone: 'response', delay: 1 },
            ],
          },
        ],
      },
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'Anycast',
      text: 'Another routing technique is **anycast**: the same IP address is announced from many locations, and the internet’s routing delivers each packet to a nearby one. That routing runs on **BGP** (Border Gateway Protocol), which networks use to tell each other which addresses they can reach. Withdrawing a location shifts traffic as soon as routes update, without waiting for DNS caches to expire. CDNs and some global load balancers use anycast at their edge, then forward requests to a healthy backend region.',
    },
    { kind: 'heading', text: 'Active-passive: one region writes' },
    {
      kind: 'text',
      text: 'The simplest multi-region setup keeps all writes in one **primary** region and copies the data to a **standby** region. Watch what a failover costs.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Active-passive failover',
        width: 800,
        height: 400,
        nodes: [users, appA, dbA, appB, dbB],
        groups: apGroups,
        edges: apEdges,
        steps: [
          {
            title: 'Normal operation',
            caption: 'All traffic goes to the primary region. The primary database streams every change to the standby region. Replication is **asynchronous**, so the standby is usually a second or so behind.',
            focus: ['users', 'appA', 'dbA', 'dbB'],
            activeEdges: ['u-a', 'a-dba', 'dba-dbb'],
            loop: true,
            nodeState: { dbA: { tone: 'ok', badge: 'at write 100' }, dbB: { badge: 'at write 97' }, appB: { badge: 'idle' } },
            packets: [
              { path: ['users', 'appA', 'dbA'], label: 'writes' },
              { path: ['dbA', 'dbB'], label: 'changes', tone: 'data', delay: 2 },
            ],
            inspect: [{ label: 'Replication status', content: 'primary  last write: #100   10:00:05.000\nstandby  applied:    #97    10:00:04.100\nlag: about 0.9 s' }],
          },
          {
            title: 'Why not replicate synchronously?',
            caption: 'A user’s write is acknowledged as soon as the primary commits it. Waiting for the standby, a cross-region round trip of roughly 70–150 ms, would slow every write and would stop writes entirely whenever the standby region was unreachable.',
            focus: ['dbA', 'dbB'],
            activeEdges: ['dba-dbb'],
            nodeState: { dbA: { tone: 'ok', badge: 'at write 100' }, dbB: { badge: 'at write 97' } },
          },
          {
            title: 'The primary region goes down',
            caption: 'The primary region fails. Writes #98, #99 and #100 were acknowledged to users but had not yet reached the standby.',
            focus: ['appA', 'dbA'],
            nodeState: { appA: { tone: 'error', badge: 'down' }, dbA: { tone: 'error', badge: 'down' }, dbB: { badge: 'at write 97' } },
          },
          {
            title: 'Promote the standby',
            caption: 'Monitoring detects the outage, and an operator or an automated process decides to fail over. The standby database is promoted to accept writes, and more app server instances are started in the standby region (scaled out).',
            focus: ['appB', 'dbB'],
            activeEdges: ['b-dbb'],
            nodeState: { appA: { tone: 'error', badge: 'down' }, dbA: { tone: 'error', badge: 'down' }, dbB: { tone: 'busy', badge: 'promoting' }, appB: { tone: 'busy', badge: 'scaling out' } },
          },
          {
            title: 'Traffic moves to the new primary',
            caption: 'DNS is switched to the standby region and users start reaching it. The time from the outage to this point is the actual **recovery time**, which you compare with your RTO.',
            focus: ['users', 'appB', 'dbB'],
            show: ['u-b'],
            activeEdges: ['u-b', 'b-dbb'],
            nodeState: { appA: { tone: 'error', badge: 'down' }, dbA: { tone: 'error', badge: 'down' }, dbB: { tone: 'ok', badge: 'new primary' }, appB: { tone: 'ok', badge: 'serving' } },
            packets: [{ path: ['users', 'appB', 'dbB'], label: 'writes' }],
            inspect: [{ label: 'Failover timeline (example)', content: '10:00:05  primary region fails\n10:01:30  alerts confirm region-wide outage\n10:04:00  standby DB promoted\n10:07:00  DNS switched, traffic arriving\n=> recovery time about 7 minutes' }],
          },
          {
            title: 'The last writes are lost',
            caption: 'Writes #98–#100 existed only in the failed region. That gap, about a second of acknowledged writes, is the actual **recovery point**, which you compare with your RPO. If the old region comes back, those writes need to be reconciled or discarded, not blindly merged.',
            focus: ['dbA', 'dbB'],
            nodeState: { appA: { tone: 'error', badge: 'down' }, dbA: { tone: 'error', badge: 'has #98–#100' }, dbB: { tone: 'warn', badge: 'missing 3 writes' }, appB: { tone: 'ok', badge: 'serving' } },
            inspect: [{ label: 'Data loss', content: 'acknowledged before the outage:  #1 ... #100\nreplicated to standby:            #1 ... #97\nlost (unless region recovers):    #98, #99, #100\n=> recovery point about 0.9 s' }],
          },
        ],
      },
    },
    {
      kind: 'table',
      caption: 'Common disaster-recovery strategies, from cheapest to most expensive, using the names from AWS’s disaster recovery whitepaper. Figures are typical, not guarantees.',
      columns: ['Strategy', 'What runs in the second region', 'Typical RPO', 'Typical RTO'],
      rows: [
        ['Backup and restore', 'Nothing; backups are copied there', 'Hours', 'Hours or more'],
        ['Pilot light', 'Replicated data, app servers off', 'Seconds to minutes', 'Tens of minutes'],
        ['Warm standby', 'Replicated data, small app fleet', 'Seconds', 'Minutes'],
        ['Active-active', 'Full stack serving live traffic', 'Seconds or less', 'Near zero for routing'],
      ],
    },
    { kind: 'heading', text: 'Active-active: every region writes' },
    {
      kind: 'text',
      text: 'In **active-active**, users write to their nearest region, so writes are fast everywhere and there is no standby sitting idle. The price: two regions can change the **same record** at the same time, and neither finds out until replication arrives, a fraction of a second later.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Active-active: a write conflict',
        width: 800,
        height: 380,
        nodes: [euUser, usUser, eu, us],
        edges: aaEdges,
        steps: [
          {
            title: 'A write in Europe',
            caption: 'Sam renames their profile to "Sam" from a phone. The EU region accepts it locally and replies in a few milliseconds.',
            focus: ['euUser', 'eu'],
            activeEdges: ['eu-u'],
            nodeState: { eu: { tone: 'ok', badge: 'name = "Sam"' }, us: { badge: 'name = "S."' } },
            packets: [{ path: ['euUser', 'eu'], label: 'name = "Sam"' }],
          },
          {
            title: 'A concurrent write in the US',
            caption: 'At almost the same moment, Sam’s laptop, routed to the US region, sets the name to "Samuel". The US region has not yet heard about the EU write, so it accepts this one too.',
            focus: ['usUser', 'us'],
            activeEdges: ['us-u'],
            nodeState: { eu: { badge: 'name = "Sam"' }, us: { tone: 'ok', badge: 'name = "Samuel"' } },
            packets: [{ path: ['usUser', 'us'], label: 'name = "Samuel"' }],
          },
          {
            title: 'Replication crosses in flight',
            caption: 'Each region sends its change to the other, asynchronously.',
            focus: ['eu', 'us'],
            activeEdges: ['eu-us'],
            nodeState: { eu: { badge: 'name = "Sam"' }, us: { badge: 'name = "Samuel"' } },
            packets: [
              { path: ['eu', 'us'], label: '"Sam"', tone: 'data' },
              { path: ['us', 'eu'], label: '"Samuel"', tone: 'data' },
            ],
          },
          {
            title: 'A conflict',
            caption: 'Each region now holds two concurrent values for the same field. If each simply applied the incoming change, they would swap values and disagree forever. The system needs a **conflict resolution** rule that every region applies the same way, so they converge on one value.',
            focus: ['eu', 'us'],
            nodeState: { eu: { tone: 'warn', badge: 'conflict' }, us: { tone: 'warn', badge: 'conflict' } },
            inspect: [{ label: 'Conflicting versions', content: 'field: users/42.name\nEU:  "Sam"      written 10:00:00.120 (EU clock)\nUS:  "Samuel"   written 10:00:00.180 (US clock)\nneither write had seen the other' }],
          },
          {
            title: 'Resolve: last write wins (one option)',
            caption: 'Both regions keep the value with the later timestamp, "Samuel". They converge, but "Sam" is silently discarded, and with skewed clocks the "later" timestamp may not be the later write.',
            focus: ['eu', 'us'],
            nodeState: { eu: { tone: 'ok', badge: 'name = "Samuel"' }, us: { tone: 'ok', badge: 'name = "Samuel"' }, euUser: { tone: 'warn', note: 'their edit was dropped' } },
          },
        ],
      },
    },
    { kind: 'heading', text: 'Ways to handle conflicts' },
    {
      kind: 'table',
      columns: ['Approach', 'How it works', 'Trade-off'],
      rows: [
        ['Last write wins', 'Keep the value with the highest timestamp', 'Simple, but silently loses writes, and [clock skew](lesson:time-clocks-and-ordering) can pick the wrong one'],
        ['CRDTs', 'Use data types designed so concurrent updates always merge cleanly (counters, sets, text)', 'No lost updates, but only for data that fits these types; see [the next lesson](lesson:real-time-collaboration-crdts)'],
        ['Application merge', 'Keep both versions and let code or the user decide (like a merge conflict)', 'Correct for your domain, but more work and more UI'],
        ['Home region', 'Each user or record has one home region that takes all of its writes; other regions forward writes there', 'No conflicts for that data, but writes from far away pay the cross-region latency, and the home region needs its own failover'],
      ],
    },
    {
      kind: 'text',
      text: 'Many large systems combine these. Most data has a home region. A few types use CRDTs or last write wins where losing an update is harmless. And a small amount of truly global data, such as "is this username taken?", goes to a single region or to a database that runs [consensus](lesson:consensus-and-leader-election) across regions, accepting slower writes for that data. Databases such as Google Spanner and CockroachDB offer that option, at the cost of cross-region round trips on writes.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'The same choices in a cloud provider’s guide',
      text: 'AWS’s disaster recovery guide describes the same choices, including the home-region approach, which it calls *write partitioned*. It also notes that DynamoDB global tables, which accept writes in every region, settle conflicts with **last writer wins**.',
    },
    {
      kind: 'think',
      question: 'Your company wants an RPO of zero (never lose an acknowledged write) across regions. What does that require, and what does it cost?',
      answer:
        'A write can only be acknowledged after it is safely stored in at least two regions, so replication on the write path must be synchronous (or use a consensus group spread across three or more regions). Every write then waits for at least one cross-region round trip, often around 70–150 ms, instead of a few milliseconds. And if the regions cannot reach each other, the system must either stop accepting writes or give up the zero-RPO promise. That is the CAP trade-off again. Many teams accept a few seconds of RPO for most data and pay for synchronous replication only where losing a write is unacceptable, such as payments.',
    },
    { kind: 'heading', text: 'Stateless is easy, data is hard' },
    {
      kind: 'text',
      text: 'Copying [stateless](lesson:stateless-services-and-sessions) app servers to another region is mostly a deployment exercise: they hold no data, so any copy can serve any request. Caches can be rebuilt from the database. The hard part is always the data: which region owns it, how it is replicated, how conflicts are resolved, and how much can be lost in a failover. Design those decisions first, data type by data type.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'A failover you have not tested does not work',
      text: 'Failover paths are rarely used, so they quietly break. The standby region may lack capacity, a service may still call the failed region, or credentials may have expired. Or nobody remembers the **runbook**, the written step-by-step failover plan. Teams that rely on failover rehearse it regularly with planned drills (often called game days), measure the real RTO and RPO, and avoid any cross-region dependency in the request path.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Failover as a routine',
      text: 'Netflix runs in several regions and moves users between them. In a 2018 talk, a Netflix engineer described how moving traffic out of a region had gone from an all-hands effort to "a matter of routine".',
    },
  ],
  takeaways: [
    'Multi-region deployments serve global users with low latency, survive the loss of a whole region, and keep data where laws require.',
    'Latency- or geo-based DNS (or anycast) sends users to the nearest healthy region; DNS failover is limited by cached TTLs.',
    'Cross-region replication is usually **asynchronous**, so a failover can lose recent writes (**RPO**) and takes time (**RTO**).',
    '**Active-passive** is simpler; **active-active** gives fast local writes everywhere but needs a conflict strategy: last write wins, CRDTs, application merges, or a home region per record.',
    'Stateless tiers are easy to replicate; data is the hard part. Test failover regularly or assume it will fail.',
  ],
  explainIt:
    'I would go multi-region for latency, disaster recovery or data residency. Latency-based DNS with health checks routes users to the nearest healthy region, keeping TTLs short so failover is quick. Replication between regions is usually asynchronous because a synchronous cross-region write costs around 100 ms, so in active-passive a failover can lose the last few seconds of writes, which is the RPO, and takes minutes, which is the RTO. Active-active lets every region take writes but means concurrent writes to the same record conflict, so I would give most data a home region, use CRDTs or last write wins only where that is safe, and rehearse failovers regularly.',
  references: [
    {
      title: 'Disaster recovery options in the cloud',
      url: 'https://docs.aws.amazon.com/whitepapers/latest/disaster-recovery-workloads-on-aws/disaster-recovery-options-in-the-cloud.html',
      source: 'AWS whitepaper',
      note: 'Backup and restore, pilot light, warm standby and active/active explained, with write strategies for active/active.',
    },
    {
      title: 'Availability, Latency, and Cost: Withstanding Regional Outages',
      url: 'https://www.usenix.org/conference/srecon18europe/presentation/blohowiak',
      source: 'SREcon18 Europe (Netflix)',
      note: 'A Netflix talk on choosing regions, steering users and making regional failover routine.',
    },
  ],
});
