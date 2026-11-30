import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: a trace crossing three services ---------- */

const browser: DiagramNode = {
  id: 'browser',
  label: 'Browser',
  kind: 'browser',
  x: 85,
  y: 100,
  w: 120,
  info: 'The user clicking "Place order". The trace in this example starts at the gateway, but it can also start in the browser or mobile app.',
};

const gateway: DiagramNode = {
  id: 'gateway',
  label: 'API gateway',
  kind: 'gateway',
  x: 270,
  y: 100,
  w: 150,
  info: 'The first service the request reaches. It starts the trace: it creates a trace ID and the first (root) span.',
};

const orders: DiagramNode = {
  id: 'orders',
  label: 'Orders',
  kind: 'service',
  x: 470,
  y: 100,
  w: 130,
  info: 'Creates the order. It continues the same trace by creating a child span, and passes the trace context on to Payments.',
};

const paymentsSvc: DiagramNode = {
  id: 'payments',
  label: 'Payments',
  kind: 'service',
  x: 665,
  y: 100,
  w: 140,
  info: 'Charges the card. Its span is a child of the Orders span.',
};

const backend: DiagramNode = {
  id: 'backend',
  label: 'Trace backend',
  sublabel: 'stores and joins spans',
  kind: 'monitor',
  x: 470,
  y: 260,
  w: 200,
  info: 'Receives finished spans from every service, groups them by trace ID, and draws them as a timeline. Spans often arrive through a collector: a separate program that gathers telemetry from many services and forwards it.',
};

/* ---------- Diagram 2: debugging with all three signals ---------- */

const engineer: DiagramNode = {
  id: 'engineer',
  label: 'On-call engineer',
  kind: 'user',
  x: 125,
  y: 180,
  w: 180,
  info: 'The person on call is responsible for the service this week, day and night. They get paged when users are affected. A page is an urgent alert to their phone that must be answered.',
};

const alerting: DiagramNode = {
  id: 'alerting',
  label: 'Alerting',
  sublabel: 'SLO rules',
  kind: 'monitor',
  x: 430,
  y: 80,
  w: 160,
  info: 'Evaluates alert rules against metrics and pages a human when one fires.',
};

const dashboard: DiagramNode = {
  id: 'dashboard',
  label: 'Dashboards',
  sublabel: 'metrics',
  kind: 'monitor',
  x: 660,
  y: 80,
  w: 160,
  info: 'Graphs of metrics over time: request rate, error rate, latency percentiles, resource usage.',
};

const traces: DiagramNode = {
  id: 'traces',
  label: 'Traces',
  sublabel: 'per request',
  kind: 'monitor',
  x: 430,
  y: 280,
  w: 160,
  info: 'Searchable request timelines. You can filter for slow or failed requests and see where the time went.',
};

const logs: DiagramNode = {
  id: 'logs',
  label: 'Logs',
  sublabel: 'by trace ID',
  kind: 'file',
  x: 660,
  y: 280,
  w: 160,
  info: 'Structured log events from every service, searchable by any field, including the trace ID.',
};

const TRACE = '4bf92f3577b34da6a3ce929d0e0e4736';

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Once a system runs on many machines and services, you can no longer attach a debugger or read one log file to find out what went wrong. A debugger is a tool that pauses a running program so you can inspect it line by line. A user says "checkout is slow". Which of the twelve services is slow? For everyone or just some users? Since when?\n\nTo answer those questions, systems must report on themselves while they run. This data is called telemetry. This lesson covers its three main kinds: **logs**, **metrics** and **traces**. It shows how to use them together, and how to alert on what actually matters to users.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      text: 'A car’s dashboard (metrics) tells you the engine is overheating. The service history (logs) records each event in detail. A GPS trip recording (a trace) shows exactly where one journey spent its time. You need all three to go from "something is wrong" to "this is why".',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Telemetry', meaning: 'Data a running system emits about itself: logs, metrics and traces.' },
        { term: 'Log', meaning: 'A record of one event, with a timestamp and details, such as "payment failed for order 1043".' },
        { term: 'Metric', meaning: 'A number measured over time, such as requests per second or memory used, cheap to store and graph.' },
        { term: 'Trace', meaning: 'The full path of one request through all the services it touched, made of timed **spans**.' },
        { term: 'Span', meaning: 'One unit of work inside a trace (an incoming request, a database query, an outgoing call), with a start time, a duration and a parent.' },
      ],
    },
    { kind: 'heading', text: 'Monitoring and observability' },
    {
      kind: 'text',
      text: '**Monitoring** means watching for problems you already know about, with dashboards and alerts for error rate, latency or disk space. It answers questions you thought of in advance.\n\n**Observability** is a property of the system. It is how well you can understand what is happening inside it from the data it emits, including problems nobody predicted. A system is observable when you can ask a new question and answer it from existing telemetry, without shipping new code. For example: "are the slow checkouts all from users with more than 50 items in their cart?" Monitoring is something you do. Observability is something you build in.',
    },
    { kind: 'heading', text: 'Logs: what happened, in detail' },
    {
      kind: 'text',
      text: 'Plain-text logs like `Payment failed for user 42` are easy to write but hard to search across millions of lines. **Structured logs** write each event as a set of named fields, usually JSON. A log system can then filter and group by any field. Two fields matter most in a distributed system: a **request ID** and a **trace ID**. Add them to every log line, and you can pull up every event for one request across every service.\n\nFor example, with plain text you would need a fragile text search such as “lines containing failed and 504”. With structured logs you can ask “all events where `service` is `payments`, `level` is `error` and `provider_status` is 504, in the last hour, grouped by `order_id`”.',
    },
    {
      kind: 'code',
      language: 'json',
      caption: 'One structured log event. Every field is searchable.',
      code: `{
  "ts": "2026-11-29T10:15:02.481Z",
  "level": "error",
  "service": "payments",
  "trace_id": "${TRACE}",
  "request_id": "req_8f2c19",
  "msg": "card charge failed",
  "order_id": 1043,
  "provider_status": 504,
  "duration_ms": 2012
}`,
    },
    {
      kind: 'list',
      items: [
        '**Log levels** (`debug`, `info`, `warn`, `error`) let you keep detail in development and reduce volume in production.',
        '**Never log secrets**: passwords, tokens, full card numbers or other sensitive personal data. Logs are copied widely and kept for a long time.',
        '**Volume costs money**: logging every request at high traffic can mean terabytes a day. Sample noisy debug logs and keep errors.',
      ],
    },
    { kind: 'heading', text: 'Metrics: how much, how fast, how often' },
    {
      kind: 'text',
      text: 'A metric is a numeric time series: a value recorded at regular intervals. It usually has a few **labels** such as `service="checkout"` or `status="500"`. Metrics are compact, fast to query and ideal for dashboards and alerts. They tell you *that* something changed, not which request was affected. There are three basic types:',
    },
    {
      kind: 'table',
      columns: ['Type', 'What it records', 'Example'],
      rows: [
        ['**Counter**', 'A number that only goes up (or resets to zero on restart). You graph its rate of change.', '`http_requests_total`: total requests served. Its rate is requests per second.'],
        ['**Gauge**', 'A value that goes up and down, read at a moment in time.', 'Memory in use, queue length, open connections.'],
        ['**Histogram**', 'Counts of observations in buckets, so you can estimate percentiles.', 'Request duration: how many took under 50 ms, 100 ms, 250 ms…, giving p50, p95, p99.'],
      ],
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Averages hide pain',
      text: 'If 98 requests take 50 ms and two take 5 seconds, the average is about 150 ms, which looks fine. The p99 is 5 seconds: the slow requests are plain to see. That is why latency is tracked with histograms and percentiles, not averages.',
    },
    {
      kind: 'text',
      text: 'Two well-known checklists tell you which metrics to collect first:',
    },
    {
      kind: 'table',
      columns: ['Method', 'For', 'Measure'],
      rows: [
        ['**RED**', 'Request-driven services (APIs, web apps)', '**R**ate (requests per second), **E**rrors (failed requests per second or as a share), **D**uration (latency distribution)'],
        ['**USE**', 'Resources (CPU, memory, disks, connection pools, queues)', '**U**tilization (how busy), **S**aturation (how much work is waiting), **E**rrors (error events)'],
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Cardinality is the hidden cost',
      text: 'Each unique combination of label values is a separate time series that must be stored. `status` has a handful of values. Add a `user_id` label with a million users, and one metric becomes a million series. That can slow down or break the metrics system and multiply the bill. Keep each label to a small, limited set of values. Put per-user or per-request detail in logs and traces instead.',
    },
    { kind: 'heading', text: 'Traces: where one request spent its time' },
    {
      kind: 'text',
      text: 'Metrics might show that checkout’s p99 latency jumped. But checkout calls five services. **Distributed tracing** follows individual requests across service boundaries. The first service creates a **trace ID** and passes it along with every call it makes. Each service records its work as **spans**. Each span carries the trace ID and the ID of its parent span. A backend then joins the spans into a timeline.\n\nThe trace context travels in a header. The W3C (World Wide Web Consortium) is the main standards body for the web. It publishes the **Trace Context** standard, which defines the `traceparent` header for this. Thanks to it, different tools and languages can continue each other’s traces. Step through one request.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'One request, one trace, three services',
        width: 800,
        height: 320,
        nodes: [browser, gateway, orders, paymentsSvc, backend],
        edges: [
          { id: 'b-g', from: 'browser', to: 'gateway' },
          { id: 'g-o', from: 'gateway', to: 'orders' },
          { id: 'o-p', from: 'orders', to: 'payments' },
          { id: 'g-bk', from: 'gateway', to: 'backend', dashed: true },
          { id: 'o-bk', from: 'orders', to: 'backend', dashed: true },
          { id: 'p-bk', from: 'payments', to: 'backend', dashed: true },
        ],
        steps: [
          {
            title: 'The gateway starts a trace',
            caption: 'A `POST /checkout` arrives with no trace context. The gateway creates a new trace ID and a **root span** for its own work, and starts its timer.',
            focus: ['browser', 'gateway'],
            activeEdges: ['b-g'],
            nodeState: { gateway: { tone: 'busy', badge: 'root span' } },
            packets: [{ path: ['browser', 'gateway'], label: 'POST /checkout' }],
            inspect: [{ label: 'New span (in memory)', content: `trace_id:  ${TRACE}\nspan_id:   00f067aa0ba902b7\nparent:    (none, this is the root)\nname:      POST /checkout\nstart:     10:15:02.300` }],
          },
          {
            title: 'The trace context travels to Orders',
            caption: 'The gateway calls Orders and adds a `traceparent` header. It carries the trace ID and the gateway’s span ID, which becomes the parent of whatever Orders does.',
            focus: ['gateway', 'orders'],
            activeEdges: ['g-o'],
            nodeState: { gateway: { tone: 'busy', badge: 'waiting' } },
            packets: [{ path: ['gateway', 'orders'], label: 'POST /orders' }],
            inspect: [
              {
                label: 'HTTP request',
                content: `POST /orders HTTP/1.1\nHost: orders.internal\ntraceparent:\n  00-${TRACE}-00f067aa0ba902b7-01\n\n(one header line, wrapped here to fit)`,
              },
              { label: 'traceparent fields', content: '00                version\n4bf92f35…4736     trace ID (16 bytes, hex)\n00f067aa0ba902b7  parent span ID (8 bytes)\n01                flags: this trace is sampled' },
            ],
          },
          {
            title: 'Orders creates a child span',
            caption: 'Orders reads the header and starts its own span with the **same trace ID** and the gateway’s span as its parent. It also records a short child span for its database query.',
            focus: ['orders'],
            nodeState: { orders: { tone: 'busy', badge: 'child span' } },
            inspect: [{ label: 'New span (in memory)', content: `trace_id:  ${TRACE}\nspan_id:   53995c3f42cd8ad8\nparent:    00f067aa0ba902b7  (gateway)\nname:      CreateOrder\nstart:     10:15:02.310` }],
          },
          {
            title: 'The context travels to Payments',
            caption: 'Orders calls Payments. The `traceparent` keeps the trace ID but now names Orders’ span as the parent.',
            focus: ['orders', 'payments'],
            activeEdges: ['o-p'],
            nodeState: { orders: { tone: 'busy', badge: 'waiting' } },
            packets: [{ path: ['orders', 'payments'], label: 'POST /charges' }],
            inspect: [{ label: 'HTTP request', content: `POST /charges HTTP/1.1\nHost: payments.internal\ntraceparent:\n  00-${TRACE}-53995c3f42cd8ad8-01` }],
          },
          {
            title: 'Payments finishes and reports its span',
            caption: 'Payments charges the card in 120 ms, replies to Orders, and sends its finished span to the trace backend in the background. Spans are usually sent in batches, so reporting adds almost no delay.',
            focus: ['orders', 'payments', 'backend'],
            activeEdges: ['o-p', 'p-bk'],
            nodeState: { payments: { tone: 'ok', badge: '120 ms' } },
            packets: [
              { path: ['payments', 'orders'], label: '201 Created', tone: 'response' },
              { path: ['payments', 'backend'], label: 'span', tone: 'data' },
            ],
            inspect: [{ label: 'Finished span', content: `trace_id:  ${TRACE}\nspan_id:   9a1b2c3d4e5f6071\nparent:    53995c3f42cd8ad8  (orders)\nname:      POST /charges\nduration:  120 ms   status: OK` }],
          },
          {
            title: 'Orders finishes and reports',
            caption: 'Orders saves the order, replies to the gateway, and reports its span, plus its database child span. Its 160 ms includes the 120 ms spent waiting on Payments.',
            focus: ['gateway', 'orders', 'backend'],
            activeEdges: ['g-o', 'o-bk'],
            nodeState: { orders: { tone: 'ok', badge: '160 ms' }, payments: { tone: 'ok', badge: '120 ms' } },
            packets: [
              { path: ['orders', 'gateway'], label: '201 Created', tone: 'response' },
              { path: ['orders', 'backend'], label: 'span', tone: 'data' },
            ],
          },
          {
            title: 'The gateway responds and reports',
            caption: 'The gateway answers the browser and reports the root span. All the pieces of the trace are now in the backend, sent by three different services.',
            focus: ['browser', 'gateway', 'backend'],
            activeEdges: ['b-g', 'g-bk'],
            nodeState: { gateway: { tone: 'ok', badge: '182 ms' }, orders: { tone: 'ok', badge: '160 ms' }, payments: { tone: 'ok', badge: '120 ms' } },
            packets: [
              { path: ['gateway', 'browser'], label: '201 Created', tone: 'response' },
              { path: ['gateway', 'backend'], label: 'span', tone: 'data' },
            ],
          },
          {
            title: 'The backend assembles the trace',
            caption: 'The backend groups the spans by trace ID and nests them by parent ID. The result is a timeline that shows where the 182 ms went: most of it in Payments.',
            focus: ['backend'],
            nodeState: { backend: { tone: 'ok', badge: '4 spans' } },
            inspect: [
              {
                label: 'Trace waterfall',
                content:
                  'trace 4bf92f35…4736                   total 182 ms\n' +
                  'span            service   0 ms            182 ms\n' +
                  'POST /checkout  gateway   |====================| 182\n' +
                  ' CreateOrder    orders    |.==================.| 160\n' +
                  '  SELECT cart   orders    |..==................|  14\n' +
                  '  POST /charges payments  |....=============...| 120',
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Tracing every request at high traffic is expensive, so most systems **sample**: they keep only a fraction of traces. Usually the choice is made at the start of the trace. The sampled flag in `traceparent` tells downstream services whether to record. Some setups decide after the trace finishes instead. That way they can keep every slow or failed request and only a sample of the fast, successful ones.',
    },
    {
      kind: 'think',
      question: 'In the waterfall, Orders took 160 ms and Payments took 120 ms. Does that mean the order took 280 ms of work in total?',
      answer: 'No. The Payments span is a *child* of the Orders span. Its 120 ms happened inside Orders’ 160 ms, while Orders was waiting. Orders’ own work was roughly 160 − 120 = 40 ms, including its 14 ms database query. Reading the nesting correctly is the whole point of a trace. Here it shows that speeding up Payments would help most.',
    },
    { kind: 'heading', text: 'Putting the three together' },
    {
      kind: 'text',
      text: 'Each signal answers a different question. Metrics tell you **that** something is wrong and how bad it is. Traces tell you **where** in the system it is happening. Logs tell you **why**, in detail. The shared trace ID is what lets you jump from one to the next. Here is a typical incident.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'From alert to cause',
        width: 800,
        height: 360,
        nodes: [engineer, alerting, dashboard, traces, logs],
        edges: [
          { id: 'a-e', from: 'alerting', to: 'engineer' },
          { id: 'e-d', from: 'engineer', to: 'dashboard' },
          { id: 'e-t', from: 'engineer', to: 'traces' },
          { id: 'e-l', from: 'engineer', to: 'logs' },
        ],
        steps: [
          {
            title: 'An alert fires',
            caption: 'The alert is about a **symptom users feel**: checkout is failing fast enough to use up the 30-day error budget in under a day. The engineer is paged.',
            focus: ['alerting', 'engineer'],
            activeEdges: ['a-e'],
            nodeState: { alerting: { tone: 'error', badge: 'FIRING' } },
            packets: [{ path: ['alerting', 'engineer'], label: 'page', tone: 'error' }],
            inspect: [{ label: 'Alert', content: 'FIRING  checkout-slo-fast-burn\nSLO:     99.9% of checkouts succeed (30 days)\nnow:     4.1% of checkouts failing (last 5 m)\nimpact:  error budget gone in ~17 hours\nsince:   10:12 UTC' }],
          },
          {
            title: 'Metrics show what and when',
            caption: 'The checkout dashboard shows a normal request rate. Errors jumped at 10:12, and p99 latency went from 300 ms to 2.3 s. Breaking latency down by downstream call points at Payments.',
            focus: ['engineer', 'dashboard'],
            activeEdges: ['e-d'],
            nodeState: { dashboard: { tone: 'warn', badge: 'p99 2.3 s' } },
            inspect: [{ label: 'Checkout service (RED)', content: 'rate      410 req/s       (normal)\nerrors    4.1%            (was 0.05%)\np50       180 ms          (was 120 ms)\np99       2,300 ms        (was 300 ms)\n\nslowest downstream: payments  p99 2,050 ms' }],
          },
          {
            title: 'Traces show where',
            caption: 'Filtering traces for failed checkouts after 10:12 shows the same shape every time. The Payments span waits about 2 seconds before its database call even starts.',
            focus: ['engineer', 'traces'],
            activeEdges: ['e-t'],
            nodeState: { traces: { tone: 'warn', badge: 'slow span found' } },
            inspect: [{ label: 'A failed trace', content: 'trace 7d2e…a01c                    total 2,410 ms\nPOST /checkout     gateway  |==================|\n CreateOrder       orders   |.=================|\n  POST /charges    payments |..================|\n   (waiting ~2,000 ms)      |..=============...|\n   INSERT charge   db       |...............==.|' }],
          },
          {
            title: 'Logs show why',
            caption: 'The engineer copies the trace ID into the log search. The Payments log line for that request explains the wait.',
            focus: ['engineer', 'logs'],
            activeEdges: ['e-l'],
            nodeState: { logs: { tone: 'error', badge: 'cause found' } },
            inspect: [{ label: 'Log event', content: '{ "ts": "2026-11-29T10:14:51.902Z",\n  "level": "error",\n  "service": "payments",\n  "trace_id": "7d2e…a01c",\n  "msg": "timed out waiting for a database\n          connection from the pool",\n  "pool_max": 5, "pool_in_use": 5,\n  "waited_ms": 2000 }' }],
          },
          {
            title: 'Fix and confirm with metrics',
            caption: 'A config change at 10:11 had cut the connection pool from 50 to 5. The engineer rolls it back, and the error-rate graph drops back to normal within a minute. Metrics said *that*, traces said *where*, logs said *why*.',
            focus: ['engineer', 'dashboard', 'alerting'],
            activeEdges: ['e-d'],
            nodeState: { dashboard: { tone: 'ok', badge: 'errors 0.04%' }, alerting: { tone: 'ok', badge: 'resolved' }, engineer: { tone: 'ok', badge: 'resolved' } },
          },
        ],
      },
    },
    { kind: 'heading', text: 'Alerting on symptoms, not causes' },
    {
      kind: 'text',
      text: 'It is tempting to alert on everything that might be a problem: CPU above 80%, a single error, a restarted container. A container is a packaged, isolated copy of a program, explained in [Containers, VMs and Orchestration](lesson:containers-and-orchestration). Alerting on all of this produces so many pages that people start ignoring them.\n\nA better rule is to page a human only for **symptoms users feel**: requests failing or slow, measured against your [SLOs](lesson:availability-and-redundancy). High CPU that does not affect users can go on a dashboard or into a ticket instead of waking someone up. A ticket is a task in the team’s work tracker, handled during working hours.\n\nA common way to do this is **error budget burn rate**. It compares how fast you are using up the error budget with the rate that would use it up exactly over the SLO window. A burn rate of 1 uses the 30-day budget in 30 days. A burn rate of 14.4 uses 2% of it in one hour, which is worth a page. A slow burn can open a ticket instead.\n\nWorked through: a 30-day window has 720 hours. At burn rate 1, one hour uses 1/720 of the budget, about 0.14%. At burn rate 14.4, one hour uses 14.4/720 = 2%. If that continued, the whole month’s budget would be gone in 720/14.4 = 50 hours, so someone should look now.',
    },
    {
      kind: 'list',
      items: [
        '**Every page should be actionable**: if the person paged cannot do anything about it, it should not be a page.',
        '**Link each alert to a runbook** and a dashboard, so the responder starts in the right place. A runbook is a written checklist of what to check and do for that specific alert.',
        '**Dashboards** should start from the user’s view: RED metrics per service and SLO status. From there, they should let you drill down to resources (USE metrics).',
      ],
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Google’s golden signals and burn-rate alerts',
      text: 'Google’s SRE book (2016) has a chapter called [Monitoring Distributed Systems](https://sre.google/sre-book/monitoring-distributed-systems/). It names four "golden signals": latency, traffic, errors and saturation. It says "If you can only measure four metrics of your user-facing system, focus on these four." It also states that "Every page should be actionable."\n\nThe follow-up SRE Workbook chapter [Alerting on SLOs](https://sre.google/workbook/alerting-on-slos/) covers a 99.9% SLO. It recommends paging when the burn rate is 14.4 over a 1-hour window, which means 2% of the budget consumed. That is where the number above comes from.',
    },
    { kind: 'heading', text: 'OpenTelemetry' },
    {
      kind: 'text',
      text: 'Adding the code that emits logs, metrics and spans is called **instrumenting** a service. Each monitoring vendor used to have its own agents and libraries. An agent is a background program installed on each server. So switching tools meant re-instrumenting every service.\n\n**OpenTelemetry**, often shortened to OTel, is an open-source, vendor-neutral standard for producing telemetry. It is run as a project of the Cloud Native Computing Foundation. It provides APIs and SDKs for many languages. SDKs are ready-made libraries. It also offers automatic instrumentation for common web frameworks. It has a standard wire protocol called OTLP: the format telemetry uses as it travels over the network. And it has a **collector** that receives, processes and forwards logs, metrics and traces to whichever backend you choose.\n\nBy default, OpenTelemetry uses W3C Trace Context to pass trace context between services. Instrument once with OpenTelemetry, and you can change backends without touching application code.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Where tracing came from',
      text: 'Google described its internal tracing system in the 2010 paper [Dapper, a Large-Scale Distributed Systems Tracing Infrastructure](https://research.google/pubs/dapper-a-large-scale-distributed-systems-tracing-infrastructure/). The authors had run it in production "for over two years". They named sampling as one of the key design choices that kept its overhead low. The trace ID, span and parent ID ideas in this lesson follow the same basic model. Dapper also records a tree of spans, each with its own ID and its parent’s ID, grouped under one trace ID.',
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'Telemetry has a bill',
      text: 'Observability is often one of the larger infrastructure bills at scale. Log volume, metric cardinality and how long traces are kept drive most of it. Teams control the cost in several ways. They sample traces and drop debug logs in production. They keep high-detail data for days rather than months. And they review which metrics anyone actually uses.',
    },
  ],
  takeaways: [
    'Monitoring watches for known problems. Observability is being able to answer new questions from the telemetry a system emits.',
    '**Logs** record events in detail (structured JSON with request and trace IDs). **Metrics** are cheap numeric time series: counters, gauges and histograms.',
    'Use **RED** (rate, errors, duration) for services and **USE** (utilization, saturation, errors) for resources. Keep each metric label to a small set of values (low cardinality).',
    '**Traces** follow one request across services: a trace ID propagated in the W3C `traceparent` header, with spans nested by parent ID.',
    'Page humans on **symptoms users feel**, ideally SLO burn rate, not on every possible cause. **OpenTelemetry** is the common open standard for instrumentation.',
  ],
  explainIt:
    'I instrument every service with the three signals. Structured logs carry a request ID and trace ID. Metrics cover rate, errors and duration, with histograms for latency. Distributed traces pass the trace context in the traceparent header, so spans from every service join into one timeline. Metrics tell me that something is wrong, traces show where the time or errors are, and logs for that trace ID explain why. Alerts page on user-facing symptoms, like burning through the SLO error budget too fast, rather than on CPU or individual errors. I use OpenTelemetry so the instrumentation is vendor-neutral. I watch metric cardinality and log volume, because they drive the cost.',
  references: [
    {
      title: 'Monitoring Distributed Systems',
      url: 'https://sre.google/sre-book/monitoring-distributed-systems/',
      source: 'Google SRE book',
      note: 'The four golden signals and how to design alerts that people do not learn to ignore.',
    },
    {
      title: 'Alerting on SLOs',
      url: 'https://sre.google/workbook/alerting-on-slos/',
      source: 'Google SRE Workbook',
      note: 'Burn-rate alerting worked through step by step, with recommended windows and thresholds. Intermediate.',
    },
    {
      title: 'Dapper, a Large-Scale Distributed Systems Tracing Infrastructure',
      url: 'https://research.google/pubs/dapper-a-large-scale-distributed-systems-tracing-infrastructure/',
      source: 'Google Research',
      note: 'The 2010 paper that described trace trees, spans and sampling at Google scale. Advanced.',
    },
    {
      title: 'Trace Context',
      url: 'https://www.w3.org/TR/trace-context/',
      source: 'W3C',
      note: 'The standard that defines the traceparent header used in this lesson.',
    },
    {
      title: 'What is OpenTelemetry?',
      url: 'https://opentelemetry.io/docs/what-is-opentelemetry/',
      source: 'OpenTelemetry',
      note: 'An overview of the vendor-neutral APIs, SDKs and collector.',
    },
  ],
});
