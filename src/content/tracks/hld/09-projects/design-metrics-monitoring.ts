import { defineLesson } from '@/content/types';
import type { DiagramEdge, DiagramNode } from '@/engine/diagram/types';

const lines = (...l: string[]) => l.join('\n');

// ---------------------------------------------------------------------------
// Architecture diagram nodes (800 x 510)
// ---------------------------------------------------------------------------

const targets: DiagramNode = {
  id: 'targets',
  label: 'Targets',
  sublabel: 'apps, hosts',
  kind: 'server',
  x: 70,
  y: 200,
  w: 120,
  info: 'Every service instance and machine we watch. Each one keeps its current counter and gauge values in memory and shows them on a plain-text `/metrics` page.',
};

const discovery: DiagramNode = {
  id: 'discovery',
  label: 'Discovery',
  sublabel: 'targets, owners',
  kind: 'service',
  x: 240,
  y: 70,
  w: 146,
  info: 'Keeps the list of targets, read from the deployment system as servers come and go. It assigns each target to one collector by consistent hashing and watches the collectors’ heartbeats.',
};

const collectors: DiagramNode = {
  id: 'collectors',
  label: 'Collectors',
  sublabel: 'every 15 s',
  kind: 'worker',
  x: 240,
  y: 200,
  w: 132,
  info: 'Stateless workers that visit their targets every 15 seconds, read each `/metrics` page, stamp the values with the scrape time and send them on as samples.',
};

const ingesters: DiagramNode = {
  id: 'ingesters',
  label: 'Ingesters',
  sublabel: 'recent 2 hours',
  kind: 'database',
  x: 430,
  y: 200,
  w: 140,
  info: 'Hold the newest samples of every series in memory, in compressed append-only chunks, with a write-ahead log on local disk. Each series lives on 3 ingesters, chosen by consistent hashing on its labels.',
};

const storage: DiagramNode = {
  id: 'storage',
  label: 'Object storage',
  sublabel: '2-hour blocks',
  kind: 'storage',
  x: 640,
  y: 200,
  w: 156,
  info: 'Every two hours the ingesters write what they hold as immutable blocks to [object storage](lesson:object-storage): cheap, durable and nearly unlimited. All history older than the head lives here.',
};

const compactor: DiagramNode = {
  id: 'compactor',
  label: 'Compactor',
  sublabel: 'downsamples',
  kind: 'worker',
  x: 640,
  y: 70,
  w: 132,
  info: 'A background job that merges small blocks into bigger ones, writes 5-minute and 1-hour rollups, and deletes data past its retention.',
};

const query: DiagramNode = {
  id: 'query',
  label: 'Query service',
  sublabel: 'PromQL-style',
  kind: 'service',
  x: 430,
  y: 330,
  w: 150,
  info: 'Answers range queries. It reads recent samples from the ingesters and older ones from blocks in object storage, then computes rates and aggregations.',
};

const dashboards: DiagramNode = {
  id: 'dashboards',
  label: 'Dashboards',
  sublabel: 'graphs',
  kind: 'browser',
  x: 80,
  y: 330,
  w: 128,
  info: 'Pages of graphs that engineers keep open. Every panel is one query, re-run every 30 seconds while the page is open.',
};

const rules: DiagramNode = {
  id: 'rules',
  label: 'Rule evaluator',
  sublabel: 'every 30 s',
  kind: 'clock',
  x: 430,
  y: 450,
  w: 156,
  info: 'Runs every alerting rule as a query on a timer. When a rule’s condition has held long enough, it sends an alert to the Alertmanagers.',
};

const alertmanager: DiagramNode = {
  id: 'alertmanager',
  label: 'Alertmanager',
  sublabel: 'groups, dedups',
  kind: 'monitor',
  x: 240,
  y: 450,
  w: 140,
  info: 'Turns a stream of alerts into a few notifications: it groups related alerts, drops duplicates, honors silences and routes each group to the right team.',
};

const pager: DiagramNode = {
  id: 'pager',
  label: 'Pager',
  sublabel: 'phone, chat',
  kind: 'mobile',
  x: 70,
  y: 450,
  w: 120,
  info: 'Where notifications land: a paging service that rings the on-call engineer’s phone, a team chat channel, or email.',
};

const archEdges: DiagramEdge[] = [
  { id: 'disc-coll', from: 'discovery', to: 'collectors' },
  { id: 'coll-tgt', from: 'collectors', to: 'targets' },
  { id: 'coll-ing', from: 'collectors', to: 'ingesters' },
  { id: 'ing-st', from: 'ingesters', to: 'storage' },
  { id: 'comp-st', from: 'compactor', to: 'storage', both: true },
  { id: 'q-ing', from: 'query', to: 'ingesters' },
  { id: 'q-st', from: 'query', to: 'storage' },
  { id: 'dash-q', from: 'dashboards', to: 'query' },
  { id: 'rules-q', from: 'rules', to: 'query' },
  { id: 'rules-am', from: 'rules', to: 'alertmanager' },
  { id: 'am-pager', from: 'alertmanager', to: 'pager' },
];

// ---------------------------------------------------------------------------
// Ingest flow nodes (800 x 380)
// ---------------------------------------------------------------------------

const podA: DiagramNode = {
  id: 'poda',
  label: 'checkout-7',
  sublabel: 'target',
  kind: 'server',
  x: 90,
  y: 110,
  w: 126,
  info: 'One instance of the checkout service, at `10.0.4.17:8080`. Its `/metrics` page lists about 1,200 values.',
};

const podB: DiagramNode = {
  id: 'podb',
  label: 'checkout-8',
  sublabel: 'target',
  kind: 'server',
  x: 90,
  y: 250,
  w: 126,
  info: 'Another checkout instance, at `10.0.4.18:8080`. Tonight it’s stuck and stops answering.',
};

const ingDisc: DiagramNode = { ...discovery, x: 560, y: 60 };

const coll1: DiagramNode = {
  id: 'coll1',
  label: 'Collector 1',
  sublabel: 'owns both pods',
  kind: 'worker',
  x: 330,
  y: 170,
  w: 140,
  info: 'The collector that consistent hashing assigned these two targets to. It scrapes each one every 15 seconds.',
};

const coll2: DiagramNode = {
  id: 'coll2',
  label: 'Collector 2',
  sublabel: 'standby owner',
  kind: 'worker',
  x: 330,
  y: 310,
  w: 140,
  info: 'Another collector with targets of its own. If Collector 1 disappears, the hash ring hands Collector 1’s targets to the remaining collectors, this one included.',
};

const ingIngesters: DiagramNode = { ...ingesters, x: 620, y: 240, sublabel: '3 copies each' };

const ingestEdges: DiagramEdge[] = [
  { id: 'd-c1', from: 'discovery', to: 'coll1' },
  { id: 'd-c2', from: 'discovery', to: 'coll2' },
  { id: 'c1-a', from: 'coll1', to: 'poda' },
  { id: 'c1-b', from: 'coll1', to: 'podb' },
  { id: 'c2-a', from: 'coll2', to: 'poda' },
  { id: 'c2-b', from: 'coll2', to: 'podb' },
  { id: 'c1-ing', from: 'coll1', to: 'ingesters' },
  { id: 'c2-ing', from: 'coll2', to: 'ingesters' },
];

// ---------------------------------------------------------------------------
// Query flow nodes (800 x 320)
// ---------------------------------------------------------------------------

const kabirDash: DiagramNode = {
  id: 'dash',
  label: 'Kabir',
  sublabel: 'dashboard',
  kind: 'browser',
  x: 80,
  y: 160,
  w: 120,
  info: 'Kabir’s browser, showing the checkout dashboard. Each panel sends its own range query.',
};

const qQuery: DiagramNode = { ...query, x: 310, y: 160 };
const qIngesters: DiagramNode = { ...ingesters, x: 570, y: 80 };
const qStorage: DiagramNode = { ...storage, x: 570, y: 240, sublabel: 'blocks, rollups' };

const queryEdges: DiagramEdge[] = [
  { id: 'dash-q', from: 'dash', to: 'query' },
  { id: 'q-ing', from: 'query', to: 'ingesters' },
  { id: 'q-st', from: 'query', to: 'storage' },
];

// ---------------------------------------------------------------------------
// Alerting flow nodes (800 x 400)
// ---------------------------------------------------------------------------

const aQuery: DiagramNode = { ...query, x: 95, y: 200 };

const rulesA: DiagramNode = {
  id: 'rulesa',
  label: 'Rules A',
  sublabel: 'evaluator',
  kind: 'clock',
  x: 300,
  y: 110,
  w: 120,
  info: 'One of two identical rule evaluators. Both run the same rules on the same schedule, so either one can die without alerts stopping.',
};

const rulesB: DiagramNode = {
  id: 'rulesb',
  label: 'Rules B',
  sublabel: 'evaluator',
  kind: 'clock',
  x: 300,
  y: 290,
  w: 120,
  info: 'The second rule evaluator, a full copy of Rules A. Duplicate alerts are fine: the Alertmanagers merge them.',
};

const am1: DiagramNode = {
  id: 'am1',
  label: 'Alertmanager 1',
  sublabel: 'peer 1',
  kind: 'monitor',
  x: 520,
  y: 110,
  w: 154,
  info: 'First member of a two-node Alertmanager cluster. Peers share silences and a log of sent notifications over gossip.',
};

const am2: DiagramNode = {
  id: 'am2',
  label: 'Alertmanager 2',
  sublabel: 'peer 2',
  kind: 'monitor',
  x: 520,
  y: 290,
  w: 154,
  info: 'Second member of the cluster, in another zone. It receives every alert too, and checks the shared log before sending anything.',
};

const kabirPhone: DiagramNode = {
  id: 'kabir',
  label: 'Kabir',
  sublabel: 'on call',
  kind: 'mobile',
  x: 720,
  y: 200,
  w: 110,
  info: 'Kabir’s phone, reached through a paging service. One problem should ring it once.',
};

const alertEdges: DiagramEdge[] = [
  { id: 'ra-q', from: 'rulesa', to: 'query' },
  { id: 'rb-q', from: 'rulesb', to: 'query' },
  { id: 'ra-am1', from: 'rulesa', to: 'am1' },
  { id: 'ra-am2', from: 'rulesa', to: 'am2' },
  { id: 'rb-am1', from: 'rulesb', to: 'am1' },
  { id: 'rb-am2', from: 'rulesb', to: 'am2' },
  { id: 'am1-am2', from: 'am1', to: 'am2', both: true },
  { id: 'am1-k', from: 'am1', to: 'kabir' },
  { id: 'am2-k', from: 'am2', to: 'kabir' },
];

// ---------------------------------------------------------------------------
// Cardinality spike nodes (800 x 360)
// ---------------------------------------------------------------------------

const cPods: DiagramNode = {
  id: 'pods',
  label: 'checkout pods',
  sublabel: 'version 42',
  kind: 'server',
  x: 100,
  y: 150,
  w: 146,
  info: 'The 40 checkout instances. A Tuesday release, version 42, added a `user_id` label to the request counter.',
};

const cColl: DiagramNode = { ...collectors, x: 330, y: 150, sublabel: 'limit 50,000' };
const cIngesters: DiagramNode = { ...ingesters, x: 600, y: 150 };
const cRules: DiagramNode = { ...rules, x: 600, y: 290, sublabel: 'plus Alertmanager' };

const meera: DiagramNode = {
  id: 'meera',
  label: 'Meera',
  sublabel: 'checkout team',
  kind: 'mobile',
  x: 330,
  y: 290,
  w: 140,
  info: 'Meera leads the checkout team, which owns the release that added the label. Alerts about a target go to the team that owns it.',
};

const cardEdges: DiagramEdge[] = [
  { id: 'c-pods', from: 'collectors', to: 'pods' },
  { id: 'c-ing', from: 'collectors', to: 'ingesters' },
  { id: 'r-ing', from: 'rules', to: 'ingesters' },
  { id: 'r-meera', from: 'rules', to: 'meera' },
  { id: 'meera-pods', from: 'meera', to: 'pods' },
];

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'It’s 8:40 on a Friday night, the busiest half hour of the week for a food delivery app. Kabir is on call for its platform team, eating dinner at home. His phone buzzes: checkout errors are at 4% and climbing. It’s one message, not forty. It names the service, links a graph, and arrived about three and a half minutes after the errors began.\n\nThat urgent alert, called a **page**, came from a monitoring system. Every 15 seconds it collects about 1,500 numbers from each of 20,000 servers: requests served, errors, latency buckets, memory, queue lengths. That’s two million measurements a second, all day, every day. It keeps them for months, draws any of them as a graph in under a second, and checks thousands of alert rules every 30 seconds.\n\nThere’s a twist. A monitoring system matters most on the worst day, when everything else is breaking. It can’t be the thing that breaks too.',
    },
    {
      kind: 'text',
      text: 'Let’s design it with the [nine-step framework](lesson:system-design-framework). The three kinds of telemetry (logs, metrics and traces) and the metric types (counters, gauges and histograms) are covered in [Observability](lesson:observability). Here we build the machine that stores metrics and watches them.',
    },
    {
      kind: 'callout',
      tone: 'note',
      text: 'This is a design *in the style of* Prometheus, with a scaled-out storage layer like the open-source Cortex and Thanos projects. It doesn’t describe how any of them is built inside. Where a project or company has published details, the lesson says so and links to the source.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'Night rounds on a hospital ward',
      text: 'On a hospital ward, a nurse walks from bed to bed every hour. At each bed she writes the patient’s temperature, pulse and blood pressure on the chart. Each chart is a row of readings growing to the right, and nobody ever goes back to change an old one. If a bed is empty when she arrives, she notices at once.\n\nThe ward has rules: if a temperature stays above 39°C for two readings, call the doctor. When three nurses notice the same patient, the nurses’ station calls the doctor once, not three times. And when a patient goes home, the hourly chart is boiled down to a daily summary for the file.',
    },
    {
      kind: 'table',
      caption: 'Each part of the ward has a partner in the design.',
      columns: ['On the ward', 'In the monitoring system'],
      rows: [
        ['The nurse doing her rounds', 'A collector visiting each target every 15 seconds'],
        ['One reading on a chart', 'A sample: a timestamp and a value'],
        ['One row of the chart, like "bed 12, pulse"', 'A time series, named by its labels'],
        ['Never changing an old reading', 'Append-only storage'],
        ['Noticing an empty bed', '`up = 0` for a target that didn’t answer'],
        ['"Above 39°C for two readings, call the doctor"', 'An alerting rule that must hold for a while before it fires'],
        ['The nurses’ station calling the doctor once', 'Alertmanager grouping and deduplicating alerts'],
        ['The daily summary in the file', 'Downsampled rollups of old data'],
      ],
    },
    {
      kind: 'text',
      text: '**Collectors do the rounds, storage keeps the charts, and the alerting path calls the doctor once.**',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Time series', meaning: 'A sequence of timestamped numbers for one thing being measured, such as the 500 errors served by one checkout server.' },
        { term: 'Sample', meaning: 'One point in a series: a timestamp and a value.' },
        { term: 'Label', meaning: 'A key-value pair, like `status="500"`, that tells apart series sharing one metric name.' },
        { term: 'Cardinality', meaning: 'How many distinct series exist. For one metric, it’s the number of label combinations that actually occur.' },
        { term: 'Scrape', meaning: 'One visit by a collector to a target’s `/metrics` page, reading all of its current values at once.' },
        { term: 'Downsampling', meaning: 'Replacing old, detailed samples with one summary per longer window, such as one per 5 minutes.' },
      ],
    },
    { kind: 'heading', text: 'Requirements' },
    {
      kind: 'table',
      caption: 'Out of scope: logs, traces, anomaly detection and billing. Logs and traces need their own stores.',
      columns: ['Type', 'Requirement'],
      rows: [
        ['Functional', '**Collect** counters, gauges and histograms from every service and machine, with labels.'],
        ['Functional', '**Query** any series over any time range, with rates and aggregations across servers ("error rate of checkout, by status").'],
        ['Functional', '**Dashboards** of graphs that refresh on their own.'],
        ['Functional', '**Alerting rules** that notify the right team by phone, chat or email, with grouping, deduplication and silences.'],
        ['Scale', '20,000 servers, about 30 million active series, one sample per series every 15 seconds.'],
        ['Freshness', 'A sample can be queried within about 30 seconds. A page goes out within about 5 minutes of a problem starting.'],
        ['Retention', 'Full detail for 15 days, 5-minute summaries for 90 days, 1-hour summaries for 2 years.'],
        ['Query latency', 'A dashboard panel over the last few hours loads in under a second.'],
        ['Availability', 'The alerting path is the most important part: it must keep working when the systems it watches are failing. Losing a few samples is acceptable.'],
      ],
    },
    {
      kind: 'think',
      question: 'Why is losing a few samples acceptable, when a payment system can’t lose a single record?',
      answer:
        'Nobody reads one sample on its own. People read graphs and rates over minutes, and a missing point every so often leaves a tiny gap that `rate()` spans without trouble. What hurts is a late or missing page, or a dashboard that won’t load during an outage. So the design favors staying up and fast over never dropping a point. Facebook made the same choice for Gorilla, its in-memory time-series database, and said so in its 2015 paper.',
    },
    { kind: 'heading', text: 'Estimates' },
    {
      kind: 'text',
      text: 'These numbers are assumptions for this exercise, not facts about any real service. The arithmetic follows [back-of-the-envelope estimation](lesson:back-of-the-envelope).',
    },
    {
      kind: 'code',
      language: 'text',
      caption: 'Assumptions first, then the arithmetic. All results are rounded.',
      code: `Assumptions
  Servers               20,000
  Series per server     ~1,500 (machine metrics + app metrics × labels)
  Scrape interval       15 s
  Raw sample            16 bytes (8-byte timestamp + 8-byte value)
  Compressed sample     ~1.5 bytes (see the storage section)
  Rollup window         ~8 bytes (count, sum, min, max, compressed)

Series        20,000 × 1,500 = 30 million active series
Samples       30M ÷ 15 s = 2 million per second
Per day       2M × 86,400 = ~173 billion samples
Raw size      173B × 16 B ≈ 2.8 TB per day
Compressed    173B × 1.5 B ≈ 260 GB per day
Head memory   2 hours: 2M × 7,200 × 1.5 B ≈ 22 GB per copy,
              ~65 GB for 3 replicas, plus per-series overhead
Raw, 15 days  260 GB × 15 ≈ 3.9 TB
5-min, 90 d   30M × 288 windows/day × 8 B × 90 ≈ 6.2 TB
1-hour, 2 y   30M × 24 windows/day × 8 B × 730 ≈ 4.2 TB
Queries       200 open dashboards × 20 panels ÷ 30 s ≈ 130/s
              5,000 alert rules ÷ 30 s ≈ 170/s`,
    },
    {
      kind: 'list',
      items: [
        '**Writes dominate.** Two million samples a second arrive without pause, while queries number in the hundreds. The write path must be cheap per sample, which means batching and appending, never updating in place.',
        '**Compression decides the hardware.** At 16 bytes a sample, 15 days of raw data is about 42 TB. At 1.5 bytes it’s under 4 TB, and the newest two hours fit in memory.',
        '**The series count drives cost more than the sample count.** Each active series needs memory for its labels, its index entries and its open chunk. Double the series and you double that memory, even if nobody ever queries them.',
        '**Alert rules are a query load of their own**, about as large as all the humans together, and it never sleeps.',
      ],
    },
    {
      kind: 'text',
      text: '**A sample is cheap. A series is expensive. Guard the series count.**',
    },
    { kind: 'heading', text: 'API' },
    {
      kind: 'text',
      text: 'Two interfaces carry almost all the traffic. On the way in, every target shows its current values on a plain-text page at `/metrics`. On the way out, dashboards and rules ask the query service for a range of values. Here’s what a collector reads from one checkout server.',
    },
    {
      kind: 'code',
      language: 'http',
      caption: 'A scrape. The response uses the Prometheus text format: one line per series, with its labels and current value.',
      code: `GET /metrics HTTP/1.1
Host: 10.0.4.17:8080

HTTP/1.1 200 OK
Content-Type: text/plain; version=0.0.4

# HELP http_requests_total Requests handled, by route and status.
# TYPE http_requests_total counter
http_requests_total{method="POST",route="/checkout",status="200"} 482913
http_requests_total{method="POST",route="/checkout",status="500"} 1207
# HELP process_resident_memory_bytes Resident memory size in bytes.
# TYPE process_resident_memory_bytes gauge
process_resident_memory_bytes 3.145728e+08`,
    },
    {
      kind: 'text',
      text: 'Notice what the target does *not* do: it sends no timestamps and keeps no history. It only knows its counters right now, like a patient who knows nothing about the chart. The collector stamps each value with the scrape time, and that turns a number into a sample. It also adds two labels of its own: `job` (which service) and `instance` (which server). The counter `1207` is the total number of failed checkouts since this process started. Its rate per second is what a graph shows.',
    },
    {
      kind: 'code',
      language: 'http',
      caption: 'A range query, shown unencoded for reading. "Error rate of checkout per second, by status, over 6 hours, one point every 30 seconds."',
      code: `GET /api/v1/query_range?query=sum by (status) (rate(http_requests_total{job="checkout"}[5m]))
    &start=2026-12-04T09:10:00Z&end=2026-12-04T15:10:00Z&step=30s HTTP/1.1
Host: query.monitoring.internal

HTTP/1.1 200 OK
Content-Type: application/json

{ "status": "success",
  "data": { "resultType": "matrix",
    "result": [
      { "metric": { "status": "200" },
        "values": [[1796375400, "3851.2"], [1796375430, "3860.7"], …] },
      { "metric": { "status": "500" },
        "values": [[1796375400, "0.4"], [1796375430, "0.5"], …] } ] } }`,
    },
    {
      kind: 'text',
      text: 'Read the query from the inside out. `http_requests_total{job="checkout"}` picks every checkout series, one per server, route and status. `rate(…[5m])` turns each counter into requests per second, averaged over the last 5 minutes at each point. `sum by (status)` adds the servers together and keeps one line per status. The answer is a **matrix**: two series with about 720 points each, one point per 30-second step.',
    },
    { kind: 'heading', text: 'Push or pull?' },
    {
      kind: 'text',
      text: 'How should samples reach us? In a **pull** design, collectors visit targets on their own schedule, the way the nurse does rounds. In a **push** design, each target sends its numbers to a receiving address whenever it likes, like patients phoning the nurses’ station. Both work at scale, and they fail in different ways.',
    },
    {
      kind: 'table',
      columns: ['', 'Pull (scrape)', 'Push'],
      rows: [
        ['Who starts it', 'The collector, every 15 seconds', 'The target, on its own timer'],
        ['Spotting a dead target', 'Free: a failed scrape records `up = 0`', 'Silence is ambiguous: dead, or just quiet? Needs a separate heartbeat check.'],
        ['Controlling load', 'The collector sets the pace, so a buggy app can’t flood it', 'A buggy client can flood the receiver, which needs rate limits'],
        ['Short batch jobs', 'A job that runs for 5 seconds can finish between two scrapes', 'Natural: send the result just before exiting'],
        ['Networks', 'The collector must reach every target, which is hard behind firewalls or on phones', 'Targets need only one outbound address'],
        ['Debugging', 'Open a target’s `/metrics` page in a browser and see exactly what it reports', 'You see only what arrived'],
      ],
    },
    {
      kind: 'text',
      text: 'This design **pulls** inside the data center, because a free health check and controlled load matter most there. Short batch jobs push their final numbers to a small gateway that collectors then scrape, which is what Prometheus’s Pushgateway is for. Its docs list the costs: the gateway can become a single point of failure, its series lose the automatic `up` health signal, and it never forgets a series until someone deletes it.\n\nNotice that the design still pushes in one place. Collectors pull from targets, then push batches of samples on to storage. Most large systems mix the two like this.\n\n**Pull tells you who’s missing. Push reaches places you can’t.**',
    },
    { kind: 'heading', text: 'Data model' },
    {
      kind: 'text',
      text: 'A series is named by its metric name plus its full set of labels. Change any label value and you get a different series. Each series gets a numeric id, and its samples are appended in time order, never updated. To answer "every series where `job` is `checkout`", the storage keeps an **inverted index** from each label pair to the ids of the series that carry it, like the index at the back of a book ([inverted indexes](lesson:search-and-inverted-indexes)).',
    },
    {
      kind: 'code',
      language: 'text',
      caption: 'Simplified view of what the storage holds. Prometheus stores the metric name as a label called __name__.',
      code: `Series (identity = metric name + sorted labels)
  id 81723  http_requests_total{instance="10.0.4.17:8080",
            job="checkout", method="POST", route="/checkout",
            status="500"}

Samples of series 81723 (append-only, in time order)
  20:39:30  1171
  20:39:45  1189
  20:40:00  1207

Inverted index (label pair → series ids, sorted)
  __name__="http_requests_total"  → 81720 81721 81722 81723 …
  job="checkout"                  → 81690 … 81723 …
  status="500"                    → 81723 81747 …`,
    },
    {
      kind: 'text',
      text: 'A query for `{job="checkout", status="500"}` intersects two sorted id lists, then reads only those series’ samples. Labels make this powerful: one metric can be sliced by server, route and status without anyone planning those graphs in advance. They also hold the system’s biggest danger, which gets its own section below.\n\n**A series is a name plus labels. Samples only ever get appended to it.**',
    },
    { kind: 'heading', text: 'Architecture, built up step by step' },
    {
      kind: 'text',
      text: 'We start with the smallest design that works and add one box at a time. Each box answers a requirement or a number from above.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Building the monitoring system',
        width: 800,
        height: 510,
        nodes: [
          targets,
          { ...discovery, hidden: true },
          collectors,
          ingesters,
          { ...storage, hidden: true },
          { ...compactor, hidden: true },
          { ...query, hidden: true },
          { ...dashboards, hidden: true },
          { ...rules, hidden: true },
          { ...alertmanager, hidden: true },
          { ...pager, hidden: true },
        ],
        edges: archEdges,
        steps: [
          {
            title: 'Start with one server',
            caption:
              'One server scrapes every target and appends samples to its own disk. A single Prometheus server works this way, and it copes with a lot. But 30 million series and two years of history don’t fit on one machine, and if it dies, so does every alert.',
            focus: ['targets', 'collectors', 'ingesters'],
            activeEdges: ['coll-tgt', 'coll-ing'],
            nodeState: { collectors: { badge: 'one machine' }, ingesters: { badge: 'one machine' } },
          },
          {
            title: 'Split out many collectors',
            caption:
              'Scraping 20,000 servers moves to a fleet of stateless collectors. A discovery service reads the target list from the deployment system and assigns each target to one collector by [consistent hashing](lesson:consistent-hashing).',
            show: ['discovery'],
            focus: ['discovery', 'collectors', 'targets'],
            activeEdges: ['disc-coll', 'coll-tgt'],
            nodeState: { collectors: { badge: 'many workers' } },
          },
          {
            title: 'Shard and replicate the ingesters',
            caption:
              'Two million samples a second is too much for one machine. Each series is hashed by its labels to 3 of many ingesters, which keep its newest two hours in memory. A write counts once 2 of the 3 confirm it, so one ingester can die without losing data.',
            focus: ['collectors', 'ingesters'],
            activeEdges: ['coll-ing'],
            nodeState: { ingesters: { badge: '3 copies' } },
          },
          {
            title: 'Add object storage for history',
            caption:
              'Memory is expensive, so every two hours each ingester writes its samples as an immutable block to [object storage](lesson:object-storage). That holds 15 days of raw data and two years of rollups at low cost.',
            show: ['storage'],
            focus: ['ingesters', 'storage'],
            activeEdges: ['ing-st'],
          },
          {
            title: 'Add a compactor',
            caption:
              'Thousands of small two-hour blocks would make long queries slow. A compactor merges them into bigger blocks, writes 5-minute and 1-hour rollups, and deletes data past its retention.',
            show: ['compactor'],
            focus: ['compactor', 'storage'],
            activeEdges: ['comp-st'],
          },
          {
            title: 'Add a query service',
            caption:
              'Queries need both halves of the data: the last two hours from the ingesters, everything older from object storage. A stateless query service reads from both and merges the results.',
            show: ['query'],
            focus: ['query', 'ingesters', 'storage'],
            activeEdges: ['q-ing', 'q-st'],
          },
          {
            title: 'Add dashboards',
            caption:
              'Dashboards are just pages of queries. Every open dashboard re-runs its panels every 30 seconds, about 130 queries a second at peak.',
            show: ['dashboards'],
            focus: ['dashboards', 'query'],
            activeEdges: ['dash-q'],
          },
          {
            title: 'Add a rule evaluator',
            caption:
              'Nobody stares at graphs all night. A rule evaluator runs 5,000 alerting rules as queries every 30 seconds and notices when a condition has held long enough.',
            show: ['rules'],
            focus: ['rules', 'query'],
            activeEdges: ['rules-q'],
          },
          {
            title: 'Add an Alertmanager',
            caption:
              'One outage can trip hundreds of rules at once. The Alertmanager groups related alerts, drops duplicates and routes each group to the right team’s pager or chat channel.',
            show: ['alertmanager', 'pager'],
            focus: ['rules', 'alertmanager', 'pager'],
            activeEdges: ['rules-am', 'am-pager'],
          },
          {
            title: 'The complete design',
            caption:
              'The write path (collectors, ingesters, storage) is built for a flood of small appends. The read path (query service, dashboards) is built for ranges. The alerting path runs on its own timer and must survive the worst day.',
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**Write path for the flood, read path for ranges, alerting path for the worst day.**',
    },
    { kind: 'heading', text: 'Key flow: from a scrape to stored samples' },
    {
      kind: 'text',
      text: 'Let’s follow one round of scrapes for two checkout servers. One of them is stuck tonight. Then the collector itself crashes, and we’ll see what the system loses.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'One round of scrapes, then a collector crash',
        width: 800,
        height: 380,
        nodes: [podA, podB, ingDisc, coll1, coll2, ingIngesters],
        edges: ingestEdges,
        steps: [
          {
            title: 'Collector 1 learns its targets',
            caption:
              'The discovery service hashes each target’s address onto a ring of collectors. Both checkout servers land on Collector 1, which will scrape each of them every 15 seconds.',
            focus: ['discovery', 'coll1'],
            activeEdges: ['d-c1'],
            packets: [{ path: ['discovery', 'coll1'], label: 'your targets', tone: 'data' }],
            inspect: [
              {
                label: 'Assignment for Collector 1',
                content: lines(
                  'job=checkout  10.0.4.17:8080   checkout-7',
                  'job=checkout  10.0.4.18:8080   checkout-8',
                  '... and 498 more targets',
                  'scrape every 15 s, timeout 10 s',
                ),
              },
            ],
          },
          {
            title: 'Scrape checkout-7',
            caption: 'At 20:40:00, Collector 1 asks checkout-7 for its `/metrics` page.',
            focus: ['coll1', 'poda'],
            activeEdges: ['c1-a'],
            packets: [{ path: ['coll1', 'poda'], label: 'GET /metrics' }],
          },
          {
            title: 'checkout-7 answers',
            caption:
              'The page lists about 1,200 current values. The collector stamps them all with the scrape time, 20:40:00, which turns each value into a sample.',
            focus: ['coll1', 'poda'],
            activeEdges: ['c1-a'],
            nodeState: { poda: { tone: 'ok', badge: '1,200 values' } },
            packets: [{ path: ['poda', 'coll1'], label: '200 OK', tone: 'response' }],
            inspect: [
              {
                label: 'Part of the response',
                content: lines(
                  'http_requests_total{method="POST",route="/checkout",',
                  '  status="200"} 482913',
                  'http_requests_total{method="POST",route="/checkout",',
                  '  status="500"} 1207',
                  'process_resident_memory_bytes 3.145728e+08',
                ),
              },
            ],
          },
          {
            title: 'checkout-8 doesn’t answer',
            caption:
              'checkout-8 is stuck. After the 10-second timeout, the collector gives up and records `up = 0` for it. That’s the empty bed: pull gives us a health check for free.',
            focus: ['coll1', 'podb'],
            activeEdges: ['c1-b'],
            nodeState: { podb: { tone: 'error', badge: 'timeout' } },
            packets: [
              { path: ['coll1', 'podb'], label: 'GET /metrics' },
              { path: ['podb', 'coll1'], label: 'no reply (10 s)', tone: 'error', delay: 1 },
            ],
            inspect: [
              {
                label: 'Added by the collector',
                content: lines(
                  'up{instance="10.0.4.17:8080"}  1   20:40:00',
                  'up{instance="10.0.4.18:8080"}  0   20:40:00',
                  'scrape_duration_seconds{instance="…17:8080"}  0.08',
                ),
              },
            ],
          },
          {
            title: 'Send the batch to the ingesters',
            caption:
              'The collector hashes each series’ labels to find its 3 ingesters and sends the samples in compressed batches. Batching turns thousands of tiny writes into a few requests.',
            focus: ['coll1', 'ingesters'],
            activeEdges: ['c1-ing'],
            packets: [{ path: ['coll1', 'ingesters'], label: '~1,200 samples', tone: 'data' }],
          },
          {
            title: 'Append, log, confirm',
            caption:
              'Each ingester appends the samples to the open chunk of each series in memory and to its write-ahead log on disk. Once 2 of the 3 replicas confirm, the write is done. The samples can be queried right away.',
            focus: ['coll1', 'ingesters'],
            activeEdges: ['c1-ing'],
            nodeState: { ingesters: { tone: 'ok', badge: '2 of 3 ok' } },
            packets: [{ path: ['ingesters', 'coll1'], label: 'ok', tone: 'data' }],
            inspect: [
              {
                label: 'Series 81723, open chunk',
                content: lines(
                  '20:39:30  1171',
                  '20:39:45  1189',
                  '20:40:00  1207   ← appended now',
                ),
              },
            ],
          },
          {
            title: 'Collector 1 crashes',
            caption:
              'At 20:40:05 the machine running Collector 1 dies. Its heartbeats to the discovery service stop, and nobody is scraping its 500 targets.',
            focus: ['coll1'],
            nodeState: { coll1: { tone: 'error', badge: 'down' } },
          },
          {
            title: 'Its targets move to other collectors',
            caption:
              'After three missed heartbeats, about 15 seconds, discovery removes Collector 1 from the ring. Consistent hashing spreads only its 500 targets across the others. Both checkout servers now belong to Collector 2.',
            focus: ['discovery', 'coll2'],
            activeEdges: ['d-c2'],
            nodeState: { coll1: { tone: 'error', badge: 'down' } },
            packets: [{ path: ['discovery', 'coll2'], label: '+ 2 targets', tone: 'data' }],
          },
          {
            title: 'Collector 2 scrapes them',
            caption:
              'At 20:40:30 Collector 2 scrapes both servers. checkout-7 answers. checkout-8 is still stuck, so its `up` stays at 0.',
            focus: ['coll2', 'poda', 'podb'],
            activeEdges: ['c2-a', 'c2-b'],
            nodeState: { coll1: { tone: 'error', badge: 'down' }, podb: { tone: 'error', badge: 'timeout' } },
            packets: [
              { path: ['coll2', 'poda'], label: 'GET /metrics' },
              { path: ['coll2', 'podb'], label: 'GET /metrics' },
              { path: ['poda', 'coll2'], label: '200 OK', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'One missing sample, then business as usual',
            caption:
              'Collector 2 writes the new samples. Each series lost the 20:40:15 sample, a 30-second gap instead of 15. `rate()` over 5 minutes spans that easily, so graphs and alerts barely notice.',
            focus: ['coll2', 'ingesters'],
            activeEdges: ['c2-ing'],
            nodeState: { ingesters: { tone: 'ok', badge: '1 sample missed' }, coll1: { tone: 'error', badge: 'down' } },
            packets: [{ path: ['coll2', 'ingesters'], label: 'samples', tone: 'data' }],
            inspect: [
              {
                label: 'Series 81723',
                content: lines(
                  '20:39:45  1189',
                  '20:40:00  1207',
                  '20:40:15  (missing: collector down)',
                  '20:40:30  1243',
                ),
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Collectors keep no data of their own, so a crash costs one or two samples per series and nothing else. A stuck target is a different story: it doesn’t vanish quietly. It shows up as `up = 0`, and that’s a series you can alert on like any other.\n\n**Collectors are disposable. A gap of one sample is the price of a crash.**',
    },
    { kind: 'heading', text: 'Time-series storage' },
    {
      kind: 'text',
      text: 'Metrics data has an unusual shape. Writes arrive in time order and are never changed. Reads almost always ask for recent data, and for a range of it, not one point. So the storage doesn’t need in-place updates at all. It needs fast appends and tight packing.\n\nEach series gets an open **chunk** in memory: a small append-only byte buffer that holds its newest samples in compressed form. All the open chunks together are the **head**. Every append is also written to a **write-ahead log** (WAL) on local disk. If an ingester restarts, it replays the log and rebuilds its head. Every two hours, the head is cut into an immutable **block** and uploaded to object storage. A block holds its chunks plus the inverted index for its series.',
    },
    {
      kind: 'text',
      text: 'Why can a sample shrink from 16 bytes to about 1.5? Because neighboring samples in a series look almost the same. Timestamps arrive every 15 seconds, almost on the dot. Values often don’t change at all, or change only a little. Facebook’s Gorilla paper (VLDB 2015) described two tricks that use exactly this, and many time-series databases have adopted them since.\n\n**Timestamps: store the delta of the delta.** Instead of each full timestamp, store how much the gap between samples *changed*. Gorilla counts time in whole seconds, so with a steady 15-second scrape the answer is usually 0.',
    },
    {
      kind: 'code',
      language: 'text',
      caption: 'Delta-of-delta encoding for five scrape times, in seconds. Simplified: the block header and first gap are stored in a fuller form.',
      code: `Timestamp        20:40:00  20:40:15  20:40:30  20:40:46  20:41:01
Gap (delta)                  15        15        16        15
Change in gap                          0         +1        -1
Stored           in header   first gap '0'       '10' + 7  '10' + 7
Bits                                   1         9         9

Gorilla's rule for the change D:
  D = 0                 →  '0'                  1 bit
  D in [-63, 64]        →  '10'   + 7 bits      9 bits
  D in [-255, 256]      →  '110'  + 9 bits     12 bits
  D in [-2047, 2048]    →  '1110' + 12 bits    16 bits
  anything else         →  '1111' + 32 bits    36 bits`,
    },
    {
      kind: 'text',
      text: 'A steady scrape makes most timestamps a single bit instead of 64. A sample that arrives a second late costs 9 bits, still far less than the full timestamp.\n\n**Values: XOR with the previous value.** A value is a 64-bit floating-point number. XOR compares two numbers bit by bit and marks only the bits that differ. If the value didn’t change, the XOR is all zeros, and Gorilla stores a single `0` bit. If it changed a little, the differing bits sit in a short run in the middle, so it stores where that run starts, how long it is, and the run itself.',
    },
    {
      kind: 'code',
      language: 'text',
      caption: 'XOR encoding for a counter going 3, 3, 4. The bits are the standard 64-bit double, written in hex.',
      code: `Value  Bits (hex)          XOR with previous    Stored
3      4008000000000000    (first value)        64 bits, in full
3      4008000000000000    0000000000000000     '0'                 1 bit
4      4010000000000000    0018000000000000     '1' '1' + 5 + 6 + 2  15 bits

The XOR 0018000000000000 has 11 leading zero bits,
then 2 meaningful bits ('11'), then 51 trailing zeros.
Stored: '1' (changed), '1' (new window), 11 in 5 bits,
length 2 in 6 bits, then the 2 meaningful bits.`,
    },
    {
      kind: 'text',
      text: 'When the next change fits inside the same window of meaningful bits as the previous one, the encoder writes control bits `10` and skips the 11 bits of position and length. Counters and gauges that move slowly hit that case often.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'What Facebook and Prometheus have published',
      text: 'In the [Gorilla paper](https://www.vldb.org/pvldb/vol8/p1816-teller.pdf) (VLDB 2015), Facebook reported more than 2 billion unique time series and about 12 million data points added per second, as of spring 2015. The two tricks above shrank a 16-byte point to an average of 1.37 bytes, a 12x reduction. About 96% of timestamps compressed to a single bit, and about 51% of values did too. Gorilla kept the last 26 hours in memory, because at least 85% of queries asked for that window.\n\nPrometheus uses the same family of encodings. Its [storage docs](https://prometheus.io/docs/prometheus/latest/storage/) say it stores an average of only 1–2 bytes per sample, groups samples into two-hour blocks, protects the in-memory head with a write-ahead log, and keeps 15 days by default.',
    },
    {
      kind: 'think',
      question: 'Why not store metrics in an ordinary relational table, `(series_id, ts, value)`, with an index on `(series_id, ts)`?',
      answer:
        'It works for a small system, and then the numbers bite. Each row costs its 16 bytes of data plus row and index overhead, so 173 billion rows a day becomes several terabytes. Two million inserts a second each update a B-tree index. A query for 6 hours of one series reads 1,440 separate rows instead of a few compressed chunks. Time-series storage wins by packing a series’ samples together and never updating them.',
    },
    { kind: 'heading', text: 'Retention and downsampling' },
    {
      kind: 'text',
      text: 'Nobody needs 15-second detail from last March. But "is checkout traffic higher than last Diwali?" is a fair question. So old data is kept at lower resolution. The compactor reads raw blocks and writes **rollups**: for each series and each 5-minute window, a few numbers that summarize the 20 samples inside. Later it does the same with 1-hour windows.\n\nWhich numbers? An average alone would hide a 2-minute spike, the same trap as [averages hiding slow requests](lesson:observability). So each window keeps the **count, sum, min and max**, plus the counter’s value so rates still work. Average is sum divided by count, and the spike survives in max.',
    },
    {
      kind: 'table',
      columns: ['Resolution', 'Kept for', 'Points per series per day', 'Good for'],
      rows: [
        ['Raw, every 15 s', '15 days', '5,760', 'Debugging tonight’s incident, alert rules'],
        ['5-minute rollups', '90 days', '288', 'Weekly and monthly dashboards, capacity reviews'],
        ['1-hour rollups', '2 years', '24', 'Year-on-year trends, festival-season planning'],
      ],
    },
    {
      kind: 'text',
      text: 'Rollups mostly buy **speed**. A 30-day graph from raw data reads 172,800 points per series. From 5-minute rollups it reads 8,640, twenty times fewer. The space saving comes from deleting raw data after 15 days, not from the rollups themselves. The Thanos project’s compactor docs say this plainly: keeping every resolution forever can make storage *larger*, about 3x.\n\n**Old data gets summarized, never averaged away: keep the min and max.**',
    },
    { kind: 'heading', text: 'Key flow: a dashboard range query' },
    {
      kind: 'text',
      text: 'Kabir opens the checkout dashboard. One panel shows the request rate by status for the last 6 hours. Let’s follow that one panel, then watch him zoom out to 30 days.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Six hours of checkout errors, then thirty days',
        width: 800,
        height: 320,
        nodes: [kabirDash, qQuery, qIngesters, qStorage],
        edges: queryEdges,
        steps: [
          {
            title: 'The panel asks for 6 hours',
            caption:
              'Kabir’s browser sends the panel’s range query: request rate by status for checkout, from 14:40 to 20:40, one point every 30 seconds.',
            focus: ['dash', 'query'],
            activeEdges: ['dash-q'],
            packets: [{ path: ['dash', 'query'], label: 'query_range' }],
            inspect: [
              {
                label: 'Query',
                content: lines(
                  'sum by (status) (',
                  '  rate(http_requests_total{job="checkout"}[5m])',
                  ')',
                  'range 14:40 → 20:40   step 30s',
                ),
              },
            ],
          },
          {
            title: 'Split the time range',
            caption:
              'The last two hours live in the ingesters’ heads. The four hours before that live in blocks in object storage. The query service plans one read for each.',
            focus: ['query'],
            nodeState: { query: { tone: 'busy', badge: 'planning' } },
            inspect: [
              {
                label: 'Plan',
                content: lines(
                  '18:40 → 20:40   ingesters (head, in memory)',
                  '14:40 → 18:40   object storage (2-hour blocks)',
                  'series: __name__="http_requests_total"',
                  '        AND job="checkout"',
                ),
              },
            ],
          },
          {
            title: 'Read recent data from the ingesters',
            caption:
              'The ingesters intersect two id lists in their index and find 240 matching series: 40 servers, 3 routes, 2 statuses. They send back those series’ chunks, still compressed.',
            focus: ['query', 'ingesters'],
            activeEdges: ['q-ing'],
            nodeState: { ingesters: { tone: 'ok', badge: '240 series' } },
            packets: [
              { path: ['query', 'ingesters'], label: 'select series' },
              { path: ['ingesters', 'query'], label: 'chunks', tone: 'data', delay: 1 },
            ],
          },
          {
            title: 'Read older data from object storage',
            caption:
              'For the older four hours, the query service reads each block’s index, then fetches only the byte ranges holding those 240 series’ chunks.',
            focus: ['query', 'storage'],
            activeEdges: ['q-st'],
            packets: [
              { path: ['query', 'storage'], label: 'GET byte ranges' },
              { path: ['storage', 'query'], label: 'chunks', tone: 'data', delay: 1 },
            ],
          },
          {
            title: 'Compute rates, then add them up',
            caption:
              'The query service decodes the chunks and computes a 5-minute rate for each of the 240 series at each of about 720 steps. Then it adds the servers and routes together, keeping one line per status.',
            focus: ['query'],
            nodeState: { query: { tone: 'busy', badge: '240 → 2 series' } },
            inspect: [
              {
                label: 'At step 20:40:00, status="500"',
                content: lines(
                  'checkout-7  /checkout  rate 0.97/s',
                  'checkout-9  /checkout  rate 1.08/s',
                  '... 118 more series ...',
                  'sum                     rate 118.4/s',
                ),
              },
            ],
          },
          {
            title: 'The graph comes back',
            caption:
              'The answer is two series of about 720 points each, a few kilobytes of JSON. The panel draws them. The 500 line has been climbing since 20:36.',
            focus: ['dash', 'query'],
            activeEdges: ['dash-q'],
            nodeState: { dash: { tone: 'ok', badge: '2 lines drawn' } },
            packets: [{ path: ['query', 'dash'], label: 'matrix, 2 series', tone: 'response' }],
          },
          {
            title: 'Kabir zooms out to 30 days',
            caption:
              'Now the panel asks for 30 days with a 1-hour step. Raw data would mean 172,800 points for each of the 240 series. That’s far more than a graph can show.',
            focus: ['dash', 'query'],
            activeEdges: ['dash-q'],
            packets: [{ path: ['dash', 'query'], label: 'query_range 30d' }],
            inspect: [{ label: 'Query', content: 'same expression   range 30 days   step 1h' }],
          },
          {
            title: 'Read 5-minute rollups instead',
            caption:
              'The step is an hour, so 15-second detail can’t change any point on the graph. The query service reads 5-minute rollups for those 240 series: 8,640 windows each instead of 172,800.',
            focus: ['query', 'storage'],
            activeEdges: ['q-st'],
            nodeState: { storage: { tone: 'ok', badge: '20x fewer points' } },
            packets: [
              { path: ['query', 'storage'], label: 'rollups, 5m' },
              { path: ['storage', 'query'], label: 'windows', tone: 'data', delay: 1 },
            ],
          },
          {
            title: 'A month of trends in one graph',
            caption:
              'The answer has 720 hourly points per status, and it comes back about as fast as the 6-hour graph did. Picking the coarsest resolution that still fills the screen is what keeps long ranges fast.',
            focus: ['dash', 'query'],
            activeEdges: ['dash-q'],
            nodeState: { dash: { tone: 'ok', badge: '30 days drawn' } },
            packets: [{ path: ['query', 'dash'], label: 'matrix, 2 series', tone: 'response' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'A query’s cost is roughly the number of series it touches times the points it reads. Two habits keep both small. **Recording rules** run an expensive expression on a timer, every 30 seconds say, and save the result as a new series. The checkout panel then reads 2 precomputed series instead of 240. A **query cache** keeps answers for past time steps, which never change, so a refreshing dashboard only computes the newest few points.\n\n**Read the fewest series at the coarsest resolution that still draws the graph.**',
    },
    {
      kind: 'think',
      question: 'Suppose checkout-7 restarts at 20:41, and its counter drops from 1,243 back to 0. Does the error-rate graph show a huge negative spike?',
      answer:
        'No. `rate()` knows counters only go up, so when a value drops it treats that as a reset to zero and carries on counting from there. Prometheus’s docs for `rate()` say breaks in monotonicity, such as counter resets after a restart, are adjusted for automatically. That’s also why you graph `rate()` of a counter, never the raw counter itself.',
    },
    { kind: 'heading', text: 'Labels and cardinality explosions' },
    {
      kind: 'text',
      text: 'Labels multiply. The checkout counter with 40 servers, 3 routes and 2 statuses is 240 series. Now someone adds a `user_id` label, hoping for per-user graphs. Every user who checks out on a server creates a new series on that server. In one evening rush that can be millions of new series from a single line of code. [Observability](lesson:observability) warned about this cost. Here’s what it does to the system that pays it.\n\nEach new series needs memory in 3 ingesters, entries in the index and an open chunk. Index lookups slow down for everyone, ingesters run out of memory, and queries that touch the metric time out. One team’s mistake becomes every team’s outage. So the design puts guards in two places: each collector caps the samples one scrape may return, and each ingester caps the active series per team.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'A cardinality spike, caught at the collector',
        width: 800,
        height: 360,
        nodes: [cPods, cColl, cIngesters, cRules, meera],
        edges: cardEdges,
        steps: [
          {
            title: 'A release adds a label',
            caption:
              'One Tuesday at 19:30, the checkout team ships version 42. It adds `user_id` to the request counter, so the team can see failures per customer.',
            focus: ['pods'],
            nodeState: { pods: { tone: 'warn', badge: 'v42' } },
            inspect: [
              {
                label: 'New lines on each /metrics page',
                content: lines(
                  'http_requests_total{route="/checkout",status="200",',
                  '  user_id="u_5512093"} 2',
                  'http_requests_total{route="/checkout",status="200",',
                  '  user_id="u_5512094"} 1',
                  '... one more series for every new customer',
                ),
              },
            ],
          },
          {
            title: 'The pages grow with every customer',
            caption:
              'Every customer adds lines that never go away, because the app keeps every counter it has ever created. By 20:05, one server’s scrape returns 52,400 lines instead of 1,200.',
            focus: ['pods', 'collectors'],
            activeEdges: ['c-pods'],
            nodeState: { pods: { tone: 'warn', badge: '52,400 lines' } },
            packets: [
              { path: ['collectors', 'pods'], label: 'GET /metrics' },
              { path: ['pods', 'collectors'], label: '52,400 lines', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'The sample limit rejects the scrape',
            caption:
              'Each scrape may return at most 50,000 samples. This one has more, so the whole scrape is treated as failed and none of it is stored. Without the limit, the 40 servers would already have added about 2 million new series, and the count would keep climbing all evening.',
            focus: ['collectors'],
            nodeState: { collectors: { tone: 'warn', badge: 'limit exceeded' } },
            inspect: [
              {
                label: 'Scrape config',
                content: lines(
                  'scrape_configs:',
                  '  - job_name: checkout',
                  '    scrape_interval: 15s',
                  '    sample_limit: 50000',
                ),
                language: 'yaml',
              },
            ],
          },
          {
            title: 'Only the health samples get through',
            caption:
              'The collector still writes the series it creates itself. For each checkout server, `up` is now 0, and the number of samples its page held is recorded too.',
            focus: ['collectors', 'ingesters'],
            activeEdges: ['c-ing'],
            nodeState: { ingesters: { tone: 'ok', badge: 'protected' } },
            packets: [{ path: ['collectors', 'ingesters'], label: 'up = 0', tone: 'data' }],
            inspect: [
              {
                label: 'Written for checkout-7',
                content: lines(
                  'up{job="checkout",instance="…17:8080"}       0',
                  'scrape_samples_scraped{instance="…17:8080"}  52400',
                ),
              },
            ],
          },
          {
            title: 'A rule notices',
            caption:
              'At 20:07, an alert rule sees every checkout server failing its scrapes. Another rule had already warned when the sample count passed 40,000. The pods are fine: their metrics are what’s broken.',
            focus: ['rules', 'ingesters'],
            activeEdges: ['r-ing'],
            nodeState: { rules: { tone: 'error', badge: 'firing' } },
            packets: [
              { path: ['rules', 'ingesters'], label: 'up == 0' },
              { path: ['ingesters', 'rules'], label: '40 series', tone: 'data', delay: 1 },
            ],
          },
          {
            title: 'The checkout team gets the alert',
            caption:
              'The alert carries `team="checkout"`, so it goes to Meera’s team, not to the platform team. It names the cause: too many samples per scrape.',
            focus: ['rules', 'meera'],
            activeEdges: ['r-meera'],
            nodeState: { meera: { tone: 'warn', badge: 'alerted' } },
            packets: [{ path: ['rules', 'meera'], label: 'alert', tone: 'event' }],
            inspect: [
              {
                label: 'Notification',
                content: lines(
                  '[FIRING] ScrapeSampleLimitHit  team=checkout',
                  'job=checkout: 40 of 40 targets over sample_limit',
                  'samples per scrape: 52,400 (limit 50,000)',
                  'started after deploy checkout v42 at 19:30',
                ),
              },
            ],
          },
          {
            title: 'Roll back the label',
            caption:
              'At 20:30 Meera rolls checkout back to version 41. Per-customer failures belong in logs and traces, which are built for one record per event, not in metric labels.',
            focus: ['meera', 'pods'],
            activeEdges: ['meera-pods'],
            nodeState: { pods: { tone: 'ok', badge: 'v41' } },
            packets: [{ path: ['meera', 'pods'], label: 'roll back to v41' }],
          },
          {
            title: 'Scrapes succeed again',
            caption:
              'The next scrape returns 1,200 lines, well under the limit, and `up` goes back to 1. Checkout’s metrics were missing for about 25 minutes, from the first failed scrape to the rollback. Every other team lost nothing.',
            focus: ['collectors', 'pods', 'ingesters'],
            activeEdges: ['c-pods', 'c-ing'],
            nodeState: { pods: { tone: 'ok', badge: '1,200 lines' }, collectors: { tone: 'ok', badge: 'up = 1' } },
            packets: [
              { path: ['pods', 'collectors'], label: '1,200 lines', tone: 'response' },
              { path: ['collectors', 'ingesters'], label: 'samples', tone: 'data', delay: 1 },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'The limit is blunt on purpose. It throws away all of checkout’s metrics, not just the bad ones, because a partial scrape would be confusing and a growing one would hurt everyone. The per-team series cap on the ingesters catches the other shape of the problem: thousands of targets that each stay under the scrape limit but add up to too much. A good monitoring team also keeps a list of the metrics with the most series, and reviews it every week.\n\n**A label whose values have no fixed limit (user ids, order ids, emails) belongs in logs, never in metrics.**',
    },
    { kind: 'heading', text: 'Alerting rules and notifications' },
    {
      kind: 'text',
      text: 'An alerting rule is a query plus a condition plus patience. Here’s the rule that paged Kabir, in Prometheus syntax.',
    },
    {
      kind: 'code',
      language: 'yaml',
      caption: 'An alerting rule. It pages when more than 2% of checkouts fail for 2 minutes straight.',
      code: `groups:
  - name: checkout
    rules:
      - alert: CheckoutErrorRateHigh
        expr: |
          sum(rate(http_requests_total{job="checkout",status=~"5.."}[2m]))
            / sum(rate(http_requests_total{job="checkout"}[2m])) > 0.02
        for: 2m
        labels:
          severity: page
          team: platform
        annotations:
          summary: Checkout errors above 2% for 2 minutes
          dashboard: https://dashboards.example/d/checkout`,
    },
    {
      kind: 'text',
      text: 'The `expr` divides failed requests per second by all requests per second. While the result is above 0.02, the alert is **pending**. Only after it stays true for the whole `for` duration, 2 minutes, does it become **firing**. That patience filters out a 20-second blip that fixes itself. The labels decide who gets it. The annotations give the person woken up a summary and a link to start from.\n\nFiring alerts go to the **Alertmanager**, which decides what humans actually receive. Its docs describe three tools. **Grouping** puts related alerts into one notification. **Inhibition** mutes some alerts while another one is firing. **Silences** mute matching alerts for a set time, such as during planned maintenance.',
    },
    {
      kind: 'code',
      language: 'yaml',
      caption: 'Alertmanager routing (receivers left out). The timing values shown are Alertmanager’s defaults.',
      code: `route:
  receiver: platform-chat
  group_by: [alertname, cluster]
  group_wait: 30s
  group_interval: 5m
  repeat_interval: 4h
  routes:
    - matchers:
        - severity="page"
      receiver: platform-pager

inhibit_rules:
  - source_matchers:
      - alertname="ClusterUnreachable"
    target_matchers:
      - severity="page"
    equal: [cluster]`,
    },
    {
      kind: 'list',
      items: [
        '`group_by` puts alerts with the same alert name and cluster into one group. If 40 checkout servers each trip a rule, Kabir gets one notification listing 40 alerts.',
        '`group_wait: 30s` holds a new group for 30 seconds before the first notification, so alerts that arrive together leave together. `group_interval: 5m` waits 5 minutes before telling him about new alerts joining the group, and `repeat_interval: 4h` repeats an unresolved notification every 4 hours.',
        'The inhibit rule says: while `ClusterUnreachable` is firing for a cluster, mute that cluster’s other pages. If the whole cluster is gone, one page explains everything, and 300 others would only hide it.',
      ],
    },
    {
      kind: 'text',
      text: '**Rules decide when something is wrong. The Alertmanager decides how many times a human hears about it: ideally once.**',
    },
    { kind: 'heading', text: 'Key flow: an alert that survives failures' },
    {
      kind: 'text',
      text: 'The alerting path must work on the worst day, so every part of it runs twice. Two rule evaluators run the same rules. Two Alertmanagers form a cluster, in different zones. The rule is one the Prometheus docs spell out: send every alert to **every** Alertmanager, never through a load balancer. The Alertmanagers then make sure the human hears it once.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Two of everything, one page',
        width: 800,
        height: 400,
        nodes: [aQuery, rulesA, rulesB, am1, am2, kabirPhone],
        edges: alertEdges,
        steps: [
          {
            title: 'Two evaluators, one rulebook',
            caption:
              'Rules A and Rules B run on different machines with the same rules, each evaluating every 30 seconds. Either can die without alerts stopping. Checkout errors started climbing at 20:36.',
            focus: ['rulesa', 'rulesb'],
            inspect: [
              {
                label: 'Rule',
                content: lines(
                  'alert: CheckoutErrorRateHigh',
                  'expr:  error ratio over 2m > 0.02',
                  'for:   2m',
                ),
              },
            ],
          },
          {
            title: 'The condition turns true',
            caption:
              'At 20:37:00 both evaluators run the query. The error ratio is 2.6%, above the 2% line, so the alert becomes pending. It hasn’t lasted 2 minutes yet, so nobody is told.',
            focus: ['rulesa', 'rulesb', 'query'],
            activeEdges: ['ra-q', 'rb-q'],
            nodeState: { rulesa: { tone: 'warn', badge: 'pending' }, rulesb: { tone: 'warn', badge: 'pending' } },
            packets: [
              { path: ['rulesa', 'query'], label: 'evaluate' },
              { path: ['rulesb', 'query'], label: 'evaluate' },
              { path: ['query', 'rulesa'], label: '0.026', tone: 'data', delay: 1 },
              { path: ['query', 'rulesb'], label: '0.026', tone: 'data', delay: 1 },
            ],
          },
          {
            title: 'Still true after 2 minutes',
            caption:
              'At 20:39:00 the ratio is 4.1%, and it has stayed above 2% at every evaluation since 20:37:00. The alert moves from pending to firing on both evaluators.',
            focus: ['rulesa', 'rulesb'],
            nodeState: { rulesa: { tone: 'error', badge: 'firing' }, rulesb: { tone: 'error', badge: 'firing' } },
            inspect: [
              {
                label: 'Evaluations',
                content: lines(
                  '20:36:30  0.012   ok',
                  '20:37:00  0.026   pending (since 20:37:00)',
                  '20:37:30  0.031   pending',
                  '   ...    above 0.02 at every evaluation',
                  '20:39:00  0.041   firing (true for 2 minutes)',
                ),
              },
            ],
          },
          {
            title: 'Send to every Alertmanager',
            caption:
              'Each evaluator sends the alert to both Alertmanagers. That’s four copies of one alert, on purpose: if a link or an Alertmanager is down, another copy still gets through.',
            focus: ['rulesa', 'rulesb', 'am1', 'am2'],
            activeEdges: ['ra-am1', 'ra-am2', 'rb-am1', 'rb-am2'],
            packets: [
              { path: ['rulesa', 'am1'], label: 'alert', tone: 'event' },
              { path: ['rulesa', 'am2'], label: 'alert', tone: 'event' },
              { path: ['rulesb', 'am1'], label: 'alert', tone: 'event' },
              { path: ['rulesb', 'am2'], label: 'alert', tone: 'event' },
            ],
            inspect: [
              {
                label: 'POST /api/v2/alerts',
                content: lines(
                  '[{ "labels": { "alertname": "CheckoutErrorRateHigh",',
                  '               "severity": "page",',
                  '               "team": "platform" },',
                  '   "annotations": { "summary": "Checkout errors',
                  '                     above 2% for 2 minutes" },',
                  '   "startsAt": "2026-12-04T15:09:00Z" }]',
                ),
              },
            ],
          },
          {
            title: 'Duplicates merge, the group waits',
            caption:
              'Copies with identical labels are the same alert, so each Alertmanager now holds one alert, not two. Each opens a group for it and waits 30 seconds for related alerts to join.',
            focus: ['am1', 'am2'],
            nodeState: { am1: { tone: 'busy', badge: 'group_wait 30s' }, am2: { tone: 'busy', badge: 'group_wait 30s' } },
          },
          {
            title: 'Alertmanager 1 pages Kabir',
            caption:
              'At 20:39:30 Alertmanager 1, first in line, sends one notification to the paging service, and Kabir’s phone buzzes. Two copies of the rule and two Alertmanagers, but one page.',
            focus: ['am1', 'kabir'],
            activeEdges: ['am1-k'],
            nodeState: { kabir: { tone: 'error', badge: 'paged' } },
            packets: [{ path: ['am1', 'kabir'], label: 'page', tone: 'error' }],
            inspect: [
              {
                label: 'Page',
                content: lines(
                  '[FIRING:1] CheckoutErrorRateHigh',
                  'Checkout errors above 2% for 2 minutes',
                  'dashboard: https://dashboards.example/d/checkout',
                ),
              },
            ],
          },
          {
            title: 'Gossip: "already sent"',
            caption:
              'Alertmanager 1 records the notification in its log and gossips that log entry to its peer. The peers also share silences this way.',
            focus: ['am1', 'am2'],
            activeEdges: ['am1-am2'],
            packets: [{ path: ['am1', 'am2'], label: 'sent: group 1', tone: 'data' }],
          },
          {
            title: 'Alertmanager 2 stays quiet',
            caption:
              'Alertmanager 2 isn’t first in line, so it waits a little before sending. When it checks, the shared log says this group was already sent. It sends nothing. Had Alertmanager 1 been down, the log would be empty and Alertmanager 2 would page Kabir itself.',
            focus: ['am2'],
            nodeState: { am2: { tone: 'ok', badge: 'already sent' }, kabir: { tone: 'error', badge: 'paged' } },
          },
          {
            title: 'An evaluator dies',
            caption:
              'At 20:45 the machine running Rules A fails. Rules B carries on evaluating and re-sending the firing alert to both Alertmanagers. Nothing changes for Kabir.',
            focus: ['rulesb', 'am1', 'am2'],
            activeEdges: ['rb-am1', 'rb-am2'],
            nodeState: { rulesa: { tone: 'error', badge: 'down' }, rulesb: { tone: 'error', badge: 'firing' } },
            packets: [
              { path: ['rulesb', 'am1'], label: 'alert', tone: 'event' },
              { path: ['rulesb', 'am2'], label: 'alert', tone: 'event' },
            ],
          },
          {
            title: 'Resolved',
            caption:
              'At 20:58, after Kabir’s fix, the error ratio drops below 2%. Rules B marks the alert resolved. At the group’s next 5-minute tick, 20:59:30, Alertmanager 1 tells Kabir it’s over. **Everything ran twice, and Kabir was paged exactly once.**',
            focus: ['rulesb', 'am1', 'kabir'],
            activeEdges: ['rb-am1', 'am1-k'],
            nodeState: { rulesa: { tone: 'error', badge: 'down' }, kabir: { tone: 'ok', badge: 'resolved' } },
            packets: [{ path: ['rulesb', 'am1', 'kabir'], label: 'resolved', tone: 'response' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'One question is left: who watches the watchers? If the whole alerting path dies, it can’t page anyone about that. The usual answer is a **watchdog alert**: a rule whose condition is always true, so it fires all the time. Its notifications go to a separate service outside our infrastructure every few minutes. If they stop arriving, that outside service pages the on-call engineer. Silence from the monitoring system becomes a signal in itself.\n\nThe same thinking shapes where the monitoring system runs. It gets its own machines, its own network paths and, ideally, a region of its own, so the outage it reports can’t also take it down.\n\n**Alerts run twice and get deduplicated. A watchdog makes silence itself an alarm.**',
    },
    {
      kind: 'think',
      question: 'Why not put a load balancer in front of the two Alertmanagers and send each alert to just one of them?',
      answer:
        'Because then each alert lives on only one Alertmanager. If that one dies after receiving the alert but before sending the page, the alert is lost, and the other Alertmanager never knew it existed. Sending to every Alertmanager means each one can page on its own. The shared notification log turns that redundancy back into a single page. Prometheus’s Alertmanager docs say not to load balance between Prometheus and its Alertmanagers for exactly this reason.',
    },
    { kind: 'heading', text: 'Bottlenecks and optimizations' },
    {
      kind: 'list',
      items: [
        '**Ingester restarts.** A big head can take minutes to rebuild from the write-ahead log. Restart ingesters one at a time, so the other two replicas of every series keep serving reads and writes.',
        '**Series churn.** Every deploy gives pods new names, so each one starts fresh series and abandons the old ones. A deploy every hour can double the active series. Keep instance-like labels stable where possible, and drop abandoned series from the head when it’s cut into a block.',
        '**Expensive queries.** One query over a year of raw data for every server can starve everyone else. Cap the series and samples a single query may touch, set timeouts, and split long ranges into day-sized pieces that run in parallel.',
        '**Ingest spikes.** After a network blip, every collector catches up at once. Ingesters shed load past a set rate rather than fall over ([backpressure and load shedding](lesson:backpressure-and-load-shedding)), because losing a few samples is acceptable and crashing is not.',
        '**Several regions.** Run a full stack in each region, so alerting never depends on a link between regions. A global query layer can read from every region for company-wide dashboards ([multi-region](lesson:multi-region-architecture)).',
      ],
    },
    { kind: 'heading', text: 'Trade-offs' },
    {
      kind: 'table',
      columns: ['Decision', 'Chosen', 'Alternative', 'Why, and what it costs'],
      rows: [
        ['Collection', 'Pull inside the data center, push for batch jobs', 'Push everywhere', 'Free health checks and controlled load. Collectors must reach every target, and batch jobs need a gateway.'],
        ['Storage', 'Compressed append-only chunks, 2-hour blocks', 'A general-purpose database', 'About 1.5 bytes a sample and fast range reads. No updates or deletes of single samples.'],
        ['Durability', 'In-memory head, write-ahead log, 3 replicas', 'Sync every sample to durable storage', 'Fast writes. A crash can lose a few seconds of samples, which the requirements allow.'],
        ['Old data', 'Rollups with count, sum, min, max', 'Keep raw data forever', 'Long-range graphs stay fast. Old data loses 15-second detail.'],
        ['Cardinality', 'Hard limits per scrape and per team', 'Accept everything', 'One team can’t take down the system. That team loses its metrics until it fixes the label.'],
        ['Alerting', 'Two evaluators, an Alertmanager cluster, a watchdog', 'One of each', 'Alerts survive any single failure. Costs double the evaluation work and a deduplication step.'],
      ],
    },
  ],
  takeaways: [
    'A metrics system is write-heavy: about 2 million samples a second in this design, read back as ranges. Build it around cheap appends.',
    'A series is a metric name plus labels. Samples are cheap, but every series costs memory and index space, so guard cardinality with hard limits.',
    'Delta-of-delta timestamps and XOR-compressed values shrank a 16-byte sample to 1.37 bytes on average in Facebook’s Gorilla. That’s why the newest hours fit in memory.',
    'Recent data lives in replicated in-memory heads with a write-ahead log. Older data lives in object storage as blocks, with rollups that keep count, sum, min and max.',
    'Pull gives a free health check: a target that doesn’t answer records `up = 0`. Collectors keep no state, so a crash costs one sample.',
    'Alerting runs twice and pages once: rules must hold for a while, every alert goes to every Alertmanager, and a watchdog makes silence an alarm.',
  ],
  explainIt:
    'The system takes in about 2 million samples a second, so the write path is built for cheap appends. Stateless collectors scrape every target every 15 seconds, which also gives a free health check. Ingesters keep each series on 3 replicas, with the newest two hours compressed in memory behind a write-ahead log. Every two hours they write blocks to object storage, where a compactor builds rollups that keep min and max. I cap samples per scrape and series per team, because one unbounded label can hurt everyone. Alert rules must hold for a few minutes, two evaluators send every alert to every Alertmanager, and the Alertmanagers deduplicate them so on-call hears once. A watchdog alert catches monitoring itself going down.',
  references: [
    {
      title: 'Gorilla: A Fast, Scalable, In-Memory Time Series Database',
      url: 'https://www.vldb.org/pvldb/vol8/p1816-teller.pdf',
      source: 'Facebook, VLDB 2015',
      note: 'The paper behind delta-of-delta timestamps and XOR value compression, with real production numbers. Advanced.',
    },
    {
      title: 'Storage',
      url: 'https://prometheus.io/docs/prometheus/latest/storage/',
      source: 'Prometheus docs',
      note: 'How Prometheus lays out two-hour blocks, the in-memory head, the write-ahead log and retention. Intermediate.',
    },
    {
      title: 'Alertmanager',
      url: 'https://prometheus.io/docs/alerting/latest/alertmanager/',
      source: 'Prometheus docs',
      note: 'Grouping, inhibition, silences and running Alertmanager as a highly available cluster. Intermediate.',
    },
    {
      title: 'When to use the Pushgateway',
      url: 'https://prometheus.io/docs/practices/pushing/',
      source: 'Prometheus docs',
      note: 'A short, honest look at the costs of pushing metrics in a pull-based system. Beginner.',
    },
    {
      title: 'Compactor',
      url: 'https://thanos.io/tip/components/compact.md/',
      source: 'Thanos docs',
      note: 'How a long-term metrics store compacts blocks and downsamples to 5-minute and 1-hour resolution, and why that buys speed rather than space. Advanced.',
    },
  ],
});
