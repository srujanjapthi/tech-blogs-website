import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Queueing diagram ---------- */

const users: DiagramNode = {
  id: 'users',
  label: 'Users',
  sublabel: 'random arrivals',
  kind: 'user',
  x: 90,
  y: 180,
  w: 150,
  info: 'Many independent people sending requests. Their requests arrive at random moments, not evenly spaced, which is what real traffic looks like.',
};

const line: DiagramNode = {
  id: 'line',
  label: 'Waiting line',
  sublabel: 'requests wait',
  kind: 'queue',
  x: 330,
  y: 180,
  w: 150,
  info: 'Requests that arrive while the server is busy wait here, in order, like cars lined up at a toll booth. Time spent here is pure waiting: no work is being done on them.',
};

const worker: DiagramNode = {
  id: 'server',
  label: 'Server',
  sublabel: '~100 ms each',
  kind: 'server',
  x: 580,
  y: 180,
  w: 140,
  info: 'Works on one request at a time, taking 100 ms on average (some take less, some more). So it can finish at most about 10 requests per second.',
};

/* ---------- Fan-out diagram ---------- */

const pageUser: DiagramNode = {
  id: 'user',
  label: 'User',
  sublabel: 'one page load',
  kind: 'user',
  x: 85,
  y: 205,
  info: 'Someone loading one page. They see nothing until the whole response arrives.',
};

const front: DiagramNode = {
  id: 'front',
  label: 'Front end',
  sublabel: 'waits for all',
  kind: 'server',
  x: 300,
  y: 205,
  info: 'Builds the page by calling five backend services in parallel. It can’t respond until every one of them has answered.',
};

const serviceInfo = 'A backend service. 99% of its calls finish in about 10 ms, but 1 in 100 takes about 200 ms. The cause might be a busy moment, a slow disk read or a pause in the program.';

const service = (id: string, letter: string, y: number): DiagramNode => ({
  id,
  label: `Service ${letter}`,
  sublabel: 'usually 10 ms',
  kind: 'service',
  x: 600,
  y,
  info: serviceInfo,
});

const services = [service('a', 'A', 50), service('b', 'B', 127), service('c', 'C', 205), service('d', 'D', 283), service('e', 'E', 360)];

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Arjun’s team keeps complaining that the office expense app is slow. Every screen takes a second or two to appear. So the company upgrades the office internet from 100 Mbps to 1 Gbps, ten times faster. The next Monday, the app feels exactly as slow as before.\n\nWhat went wrong? "Slow" hides at least three different questions. How long does one request take? How many requests can the system handle each second? How much data can the network carry? Each has its own answer and its own fix. The new link answered the third question, but the app’s problem was hiding in the first two.\n\nBy the end, you’ll know the few numbers that tell these apart, and why systems get slow suddenly rather than gradually.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'A toll plaza on the highway',
      text: 'Picture a toll plaza on a busy highway. **Latency** is how long one car takes to get through, from joining the line to driving away. **Throughput** is how many cars actually pass per minute. **Bandwidth** is the most cars the plaza could pass per minute, with every booth busy nonstop. Opening more booths lets more cars through each minute. But late at night, with the road empty, it doesn’t make any single car pay its toll faster.',
    },
    {
      kind: 'table',
      caption: 'The toll plaza stays with us for the whole lesson.',
      columns: ['At the toll plaza', 'In a system'],
      rows: [
        ['How long one car takes to get through', 'Latency of one request'],
        ['Cars that actually pass per minute', 'Throughput'],
        ['The most cars per minute the booths could ever handle', 'Capacity (for a network link: bandwidth)'],
        ['The line of cars waiting at a booth', 'A queue of requests'],
        ['How much of the time a booth is busy', 'Utilization'],
      ],
    },
    {
      kind: 'terms',
      items: [
        { term: 'Latency', meaning: 'How long one operation takes, from start to finish. It’s measured in milliseconds (ms) or microseconds (µs). A millisecond is a thousandth of a second, and a microsecond is a millionth.' },
        { term: 'Throughput', meaning: 'How much work gets done per unit of time, such as requests per second, or bytes per second actually delivered.' },
        { term: 'Bandwidth', meaning: 'The maximum rate a network link can carry data, usually in bits per second. For example, 1 Gbps is one billion bits per second. It’s a capacity, not what’s actually used.' },
        { term: 'Percentile', meaning: 'p99 = 120 ms means 99% of requests took 120 ms or less, and 1% took longer. p50 is the median: the middle value, with half the requests faster and half slower.' },
        { term: 'Utilization', meaning: 'The fraction of time a resource is busy. A server busy 80% of the time is at 80% utilization.' },
        { term: 'Tail latency', meaning: 'The latency of the slowest requests: the p99 and above.' },
      ],
    },
    { kind: 'heading', text: 'Latency, throughput and bandwidth are different things' },
    {
      kind: 'text',
      text: 'A petabyte is a million gigabytes. A truck full of hard drives driving across a country has enormous throughput (petabytes per trip) and terrible latency (days). A chat message is the opposite: it carries almost nothing, but it must arrive fast. Neither number predicts the other.\n\nBandwidth and latency also limit different things. File sizes are counted in bytes (MB) and network speeds in bits per second (Mbps), and one byte is 8 bits. So downloading a 10 MB file over a 100 Mbps link takes at least 0.8 seconds: 10 MB is 80 megabits, divided by 100 megabits per second. For that download, bandwidth matters most.\n\nNow take a 1 KB API response over the same link. Its time is almost all round trip, so doubling the bandwidth would change nothing you could notice. That’s Arjun’s expense app: small responses, waiting on round trips and the server. (Simplified: TCP also needs a few round trips to ramp up to full speed.) **More booths help the crowd, not the single car.**',
    },
    { kind: 'heading', text: 'Averages lie: use percentiles' },
    {
      kind: 'text',
      text: 'Say you time 100 requests to the expense app. 98 take 50 ms, and 2 take 2 seconds because they hit a slow path.',
    },
    {
      kind: 'code',
      language: 'text',
      caption: 'The same 100 measurements, summarized three ways',
      code: '98 requests:     50 ms each\n 2 requests:  2,000 ms each\n\naverage = (98 × 50 + 2 × 2,000) ÷ 100 = 89 ms\np50 (median) = 50 ms\np95 = 50 ms\np99 = 2,000 ms',
    },
    {
      kind: 'text',
      text: 'Look at the average: 89 ms. Not one request took 89 ms. Most were much faster, and two took more than twenty times as long. Percentiles tell the real story. **p50** is the typical experience, and **p95** and **p99** show what the unlucky users see. That’s why latency targets are written as percentiles, such as "p99 under 300 ms", and why dashboards plot several percentiles rather than an average.\n\nThe tail matters more than "1%" suggests. A user who makes 100 requests in a session can expect about one of them to be slower than the p99. Your busiest users hit the tail regularly. **The average describes nobody. The tail describes your busiest users.**',
    },
    { kind: 'heading', text: 'Tail latency gets worse when requests fan out' },
    {
      kind: 'text',
      text: 'Open a shopping app’s home page. Behind that one screen, the server may call many services at the same time: one for your profile, one for recommendations, one for offers, and so on. The page is ready only when the **slowest** of them answers.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'One page, five parallel calls',
        width: 800,
        height: 410,
        nodes: [pageUser, front, ...services],
        edges: [
          { id: 'u-f', from: 'user', to: 'front' },
          { id: 'f-a', from: 'front', to: 'a' },
          { id: 'f-b', from: 'front', to: 'b' },
          { id: 'f-c', from: 'front', to: 'c' },
          { id: 'f-d', from: 'front', to: 'd' },
          { id: 'f-e', from: 'front', to: 'e' },
        ],
        steps: [
          {
            title: 'A page request arrives',
            caption: 'A user loads a page. To build it, the front end needs data from five backend services. Each one is fast 99 times out of 100.',
            focus: ['user', 'front'],
            activeEdges: ['u-f'],
            packets: [{ path: ['user', 'front'], label: 'GET /home' }],
          },
          {
            title: 'Fan out in parallel',
            caption: 'The front end calls all five services at the same time. If each one were always fast, the page would be ready in about 10 ms.',
            focus: ['front', 'a', 'b', 'c', 'd', 'e'],
            activeEdges: ['f-a', 'f-b', 'f-c', 'f-d', 'f-e'],
            nodeState: { front: { tone: 'busy', badge: 'waiting on 5' } },
            packets: [
              { path: ['front', 'a'], tone: 'request' },
              { path: ['front', 'b'], tone: 'request' },
              { path: ['front', 'c'], tone: 'request' },
              { path: ['front', 'd'], tone: 'request' },
              { path: ['front', 'e'], tone: 'request' },
            ],
          },
          {
            title: 'Four answer quickly',
            caption: 'Services A, B, D and E reply within about 10 ms, as they do 99% of the time.',
            focus: ['front', 'a', 'b', 'd', 'e'],
            activeEdges: ['f-a', 'f-b', 'f-d', 'f-e'],
            nodeState: {
              front: { tone: 'busy', badge: 'waiting on 1' },
              a: { tone: 'ok', badge: '10 ms' },
              b: { tone: 'ok', badge: '10 ms' },
              d: { tone: 'ok', badge: '10 ms' },
              e: { tone: 'ok', badge: '10 ms' },
            },
            packets: [
              { path: ['a', 'front'], tone: 'response' },
              { path: ['b', 'front'], tone: 'response' },
              { path: ['d', 'front'], tone: 'response' },
              { path: ['e', 'front'], tone: 'response' },
            ],
          },
          {
            title: 'One call hits the slow 1%',
            caption: 'This time, Service C hits its slow case and takes 200 ms. The front end already has four answers, but it can’t build the page without the fifth.',
            focus: ['front', 'c'],
            activeEdges: ['f-c'],
            nodeState: {
              front: { tone: 'busy', badge: 'waiting on C' },
              c: { tone: 'warn', badge: 'still working' },
              a: { tone: 'ok', badge: 'done' },
              b: { tone: 'ok', badge: 'done' },
              d: { tone: 'ok', badge: 'done' },
              e: { tone: 'ok', badge: 'done' },
            },
          },
          {
            title: 'C finally answers',
            caption: 'About 200 ms after the fan-out, C’s answer arrives. Only now does the front end have all five pieces of the page.',
            focus: ['front', 'c'],
            activeEdges: ['f-c'],
            nodeState: {
              front: { tone: 'ok', badge: 'all 5 in' },
              c: { tone: 'warn', badge: '200 ms' },
              a: { tone: 'ok', badge: 'done' },
              b: { tone: 'ok', badge: 'done' },
              d: { tone: 'ok', badge: 'done' },
              e: { tone: 'ok', badge: 'done' },
            },
            packets: [{ path: ['c', 'front'], tone: 'response' }],
          },
          {
            title: 'The user waits for the slowest call',
            caption: 'The front end builds the page and responds. The page took about 200 ms, even though 4 of the 5 services were fast. The more services a request touches, the more likely it is that at least one of them is slow.',
            focus: ['user', 'front'],
            activeEdges: ['u-f'],
            nodeState: { user: { tone: 'warn', badge: '~200 ms' } },
            packets: [{ path: ['front', 'user'], label: '200 OK', tone: 'response' }],
            inspect: [
              {
                label: 'Odds of a slow page',
                content: 'each call is fast 99% of the time\n\n5 calls:    all fast  0.99^5   ≈ 95%\n            some slow           ≈ 5%\n\n100 calls:  all fast  0.99^100 ≈ 37%\n            some slow           ≈ 63%',
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'With 100 parallel calls, nearly two out of three pages would wait on at least one slow call, even though each service is slow only 1% of the time. A well-known Google paper, *The Tail at Scale* (Dean and Barroso, 2013), describes this effect ([Google Research](https://research.google/pubs/the-tail-at-scale/)).\n\nThere are a few common defenses. Call fewer services per request. Set a **timeout**, a limit on how long to wait before giving up, and show partial results. Or, when one copy of a service is slow, send a backup request to another copy. You’ll see timeouts in [Timeouts, Retries and Backoff](lesson:timeouts-retries-and-backoff). **Fan out to enough services, and rare slowness becomes the normal case.**',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Amazon measures the 99.9th percentile',
      text: 'Amazon’s 2007 paper on Dynamo, its internal key-value store, shows both fan-out and percentile targets at work. A page request to one of its e-commerce sites typically made the page-rendering code send requests to over 150 services. Amazon also defined and measured its internal performance agreements between services at the 99.9th percentile. Targets based on the mean or median aren’t good enough if every customer, not just most of them, should have a good experience ([All Things Distributed](https://www.allthingsdistributed.com/2007/10/amazons_dynamo.html)).',
    },
    { kind: 'heading', text: 'Why systems get slow suddenly: queueing' },
    {
      kind: 'text',
      text: 'Back at the toll plaza. Picture a single booth that’s busy only half the time. It sounds like plenty of room. But cars don’t arrive neatly spaced. Sometimes three turn up together, and two of them wait, even though the booth stands idle half the evening.\n\nServers behave the same way. Latency doesn’t grow evenly as load increases. It stays low, then shoots up as the server gets close to full utilization. The reason is **queueing**: random arrivals bunch up and wait in line. Let’s turn up the traffic on one server and watch.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Requests queueing at a busy server',
        width: 800,
        height: 270,
        nodes: [users, line, worker],
        edges: [
          { id: 'u-l', from: 'users', to: 'line' },
          { id: 'l-s', from: 'line', to: 'server' },
          { id: 's-u', from: 'server', to: 'users', curve: 110 },
        ],
        steps: [
          {
            title: 'One server, one request at a time',
            caption: 'The server is our single toll booth. It handles one request at a time and takes about 100 ms each, so it can finish at most about **10 requests per second**. A request that arrives while it’s busy waits in line.',
            focus: ['server'],
            nodeState: { server: { badge: 'max ~10/s' } },
          },
          {
            title: 'Light traffic: 5 requests per second',
            caption: 'At 5 requests per second, the server is busy half the time (50% utilization). A request that arrives while the server is free goes straight through and takes about 100 ms.',
            activeEdges: ['u-l', 'l-s', 's-u'],
            nodeState: { server: { tone: 'ok', badge: '50% busy' }, line: { badge: '0 waiting' } },
            packets: [
              { path: ['users', 'line', 'server'], label: 'req' },
              { path: ['server', 'users'], tone: 'response', delay: 2 },
            ],
          },
          {
            title: 'Random arrivals bunch up',
            caption: 'Arrivals are random, so sometimes two come almost together. Request 1 finds the server free and goes straight in. Request 2 arrives a moment later, finds it busy, and joins the line.',
            activeEdges: ['u-l', 'l-s'],
            nodeState: { server: { tone: 'busy', badge: 'on req 1' }, line: { badge: '1 waiting' } },
            packets: [
              { path: ['users', 'line', 'server'], label: 'req 1' },
              { path: ['users', 'line'], label: 'req 2', delay: 0.3 },
            ],
          },
          {
            title: 'The second request waits its turn',
            caption: 'Request 1 finishes after about 100 ms, and its answer goes back. Only then can request 2 start its own 100 ms of work. It spends up to about 200 ms in the system, and up to half of that is pure waiting.',
            activeEdges: ['l-s', 's-u'],
            nodeState: { server: { tone: 'busy', badge: 'on req 2' }, line: { badge: '0 waiting' } },
            packets: [
              { path: ['server', 'users'], label: 'reply 1', tone: 'response' },
              { path: ['line', 'server'], label: 'req 2' },
              { path: ['server', 'users'], label: 'reply 2', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'The average at 50% busy',
            caption: 'A simple textbook queue model, called M/M/1, assumes random arrivals, random work times and one server. In it, the average time in the system is the service time divided by (1 − utilization). At 50% that’s 100 ms ÷ 0.5 = **200 ms**. On average, half of every request’s time is spent waiting.',
            focus: ['line', 'server'],
            nodeState: { server: { tone: 'ok', badge: '50% busy' }, line: { badge: 'avg 0.5 waiting' } },
            inspect: [
              {
                label: 'Queue model at 50%',
                content: 'arrivals:            5 per second\nservice time:        100 ms (average)\nutilization:         5 ÷ 10 = 50%\ntime in system:      100 ÷ (1 − 0.5) = 200 ms\naverage waiting:     0.5 requests',
              },
            ],
          },
          {
            title: '8 requests per second: 80% busy',
            caption: 'Traffic rises by 60%, but the average time in the system more than doubles: 100 ms ÷ 0.2 = **500 ms**. On average, more than three requests are waiting.',
            activeEdges: ['u-l', 'l-s', 's-u'],
            nodeState: { server: { tone: 'warn', badge: '80% busy' }, line: { tone: 'warn', badge: 'avg 3.2 waiting' } },
            packets: [
              { path: ['users', 'line', 'server'] },
              { path: ['users', 'line'], delay: 0.3 },
              { path: ['users', 'line'], delay: 0.6 },
              { path: ['server', 'users'], tone: 'response', delay: 2 },
            ],
            loop: true,
            inspect: [{ label: 'Queue model at 80%', content: 'time in system:   100 ÷ (1 − 0.8) = 500 ms\naverage waiting:  3.2 requests' }],
          },
          {
            title: '9 requests per second: 90% busy',
            caption: 'One more request per second, and the average time doubles again, to **1 second**. Users now notice. Nothing is broken: the server is simply close to full.',
            activeEdges: ['u-l', 'l-s', 's-u'],
            nodeState: { server: { tone: 'warn', badge: '90% busy' }, line: { tone: 'warn', badge: 'avg 8 waiting' } },
            packets: [
              { path: ['users', 'line', 'server'] },
              { path: ['users', 'line'], delay: 0.2 },
              { path: ['users', 'line'], delay: 0.4 },
              { path: ['users', 'line'], delay: 0.6 },
              { path: ['server', 'users'], tone: 'response', delay: 2 },
            ],
            loop: true,
            inspect: [{ label: 'Queue model at 90%', content: 'time in system:   100 ÷ (1 − 0.9) = 1,000 ms\naverage waiting:  about 8 requests' }],
          },
          {
            title: '9.9 requests per second: 99% busy',
            caption: 'At 99% utilization, the average request spends about **10 seconds** in the system, almost all of it waiting. Many clients will time out and give up long before that.',
            activeEdges: ['u-l', 'l-s', 's-u'],
            nodeState: {
              server: { tone: 'error', badge: '99% busy' },
              line: { tone: 'error', badge: 'avg 98 waiting', note: 'mostly waiting, not working' },
            },
            packets: [
              { path: ['users', 'line'] },
              { path: ['users', 'line'], delay: 0.2 },
              { path: ['users', 'line'], delay: 0.4 },
              { path: ['users', 'line'], delay: 0.6 },
              { path: ['line', 'server'], delay: 1 },
              { path: ['server', 'users'], tone: 'response', delay: 2 },
            ],
            loop: true,
            inspect: [{ label: 'Queue model at 99%', content: 'time in system:   100 ÷ (1 − 0.99) = 10,000 ms\naverage waiting:  about 98 requests' }],
          },
          {
            title: 'More arrivals than capacity',
            caption: 'At 12 requests per second, the server still finishes its 10 per second, flat out. But 2 more arrive every second than it can finish. The line grows without limit until memory runs out or clients time out. No amount of waiting fixes this. Only more capacity or less traffic does.',
            activeEdges: ['u-l', 'l-s', 's-u'],
            nodeState: {
              server: { tone: 'error', badge: 'over capacity' },
              line: { tone: 'error', badge: '+2 every second', note: 'grows until something gives' },
            },
            packets: [
              { path: ['users', 'line'], tone: 'error' },
              { path: ['users', 'line'], tone: 'error', delay: 0.15 },
              { path: ['users', 'line'], tone: 'error', delay: 0.3 },
              { path: ['users', 'line'], tone: 'error', delay: 0.45 },
              { path: ['users', 'line'], tone: 'error', delay: 0.6 },
              { path: ['line', 'server'], delay: 1 },
              { path: ['server', 'users'], tone: 'response', delay: 2 },
            ],
            loop: true,
          },
          {
            title: 'Make each request faster',
            caption: 'Suppose a cache cuts the average work per request to 50 ms: a faster booth. At 9 requests per second, utilization drops to 45%, and the average time in the system falls from 1,000 ms to about **91 ms**. Faster requests help twice: less work, and much less waiting.',
            activeEdges: ['u-l', 'l-s', 's-u'],
            nodeState: { server: { tone: 'ok', badge: '45% busy' }, line: { tone: 'ok', badge: 'avg 0.4 waiting' } },
            packets: [
              { path: ['users', 'line', 'server'] },
              { path: ['server', 'users'], tone: 'response', delay: 2 },
            ],
            inspect: [{ label: 'Queue model at 45%', content: 'service time:     50 ms\nutilization:      9 × 0.05 s = 45%\ntime in system:   50 ÷ (1 − 0.45) ≈ 91 ms' }],
          },
        ],
      },
    },
    {
      kind: 'table',
      caption: 'Average time in the system as a multiple of the service time, in the simple M/M/1 model. Real systems differ in detail, but the shape is the same.',
      columns: ['Utilization', 'Average time in system', 'With 100 ms of work'],
      rows: [
        ['50%', '2 × service time', '200 ms'],
        ['80%', '5 × service time', '500 ms'],
        ['90%', '10 × service time', '1,000 ms'],
        ['95%', '20 × service time', '2,000 ms'],
        ['99%', '100 × service time', '10,000 ms'],
      ],
    },
    {
      kind: 'callout',
      tone: 'tip',
      text: '**Headroom** is spare capacity kept free for spikes. It’s why teams plan capacity with headroom and avoid running servers close to 100% busy. It’s also why a small traffic increase can turn a healthy service into a slow one. If latency suddenly climbs while nothing changed except a little more traffic, suspect queueing first. **The last 10% of capacity costs far more waiting than the first 90%.**',
    },
    { kind: 'heading', text: 'Little’s Law' },
    {
      kind: 'text',
      text: 'Stand by the toll plaza and count. If 20 cars arrive every minute, and each spends 3 minutes in the plaza from joining the line to driving off, then about 60 cars are in the plaza at any moment. Arrivals per minute times minutes each: that’s all.\n\nThis simple rule has a name: **Little’s Law**. It connects throughput, latency and how much work is in progress. It holds for any stable system: one where, over time, as many requests leave as arrive. On average:',
    },
    {
      kind: 'code',
      language: 'text',
      caption: 'Little’s Law',
      code: 'L  =  λ  ×  W\n\nL  average number of requests in the system (in progress or waiting)\nλ  average arrival rate (requests per second)\nW  average time each request spends in the system (seconds)',
    },
    {
      kind: 'text',
      text: '**Worked example.** A service receives 200 requests per second, and each spends 50 ms in it on average. Then L = 200 × 0.05 = **10 requests** in progress at any moment, on average.\n\nNow the database slows down, and requests take 500 ms instead. L = 200 × 0.5 = **100** requests in progress. Suppose the service can only work on 64 requests at once, because it has 64 worker threads. A thread is one sequence of work a program runs, so 64 threads can handle 64 requests at the same time. The service can no longer keep up. Requests start to queue, and latency climbs further.\n\nRearranged as λ = L ÷ W, the same law gives the maximum throughput: 64 ÷ 0.5 s = 128 requests per second, well below the 200 arriving. A slowdown in one dependency has become a capacity problem. **When requests get slower, more of them pile up inside, even if traffic stays the same.**',
    },
    {
      kind: 'think',
      question: 'A server can work on at most 100 requests at the same time, and each request takes 200 ms. What’s the most requests per second it can handle?',
      answer:
        'Using Little’s Law rearranged: λ = L ÷ W = 100 ÷ 0.2 s = **500 requests per second**. If you could cut each request to 100 ms, the same server could handle 1,000 per second. That’s why making requests faster also raises capacity.',
    },
    { kind: 'heading', text: 'Latency numbers worth knowing' },
    {
      kind: 'text',
      text: 'You don’t need exact figures, but you should know the rough **orders of magnitude**, because they decide designs. Reading from memory is about a thousand times faster than reading from an SSD. A round trip across an ocean takes as long as hundreds of round trips inside a data center.\n\nThe table uses a few hardware words. The **CPU** is the processor, and its **L1 cache** is a tiny, very fast memory built into it. **RAM** is the main memory. An **SSD** is flash storage with no moving parts. A **hard disk** stores data on spinning platters, and a *seek* is moving its read head to the right spot. A nanosecond (ns) is a billionth of a second.',
    },
    {
      kind: 'table',
      caption: 'Approximate orders of magnitude only. Real values vary with hardware, distance and load.',
      columns: ['Operation', 'Approximate time', 'If 1 ns were 1 second'],
      rows: [
        ['Read from CPU L1 cache', '~1 ns', '1 second'],
        ['Read from main memory (RAM)', '~100 ns', 'under 2 minutes'],
        ['Random read from an SSD', '~100 µs (tens to low hundreds)', 'about a day'],
        ['Round trip inside one data center', '~0.5 ms', 'about 6 days'],
        ['Hard disk seek', '~10 ms', 'about 4 months'],
        ['Round trip between continents', '~100–150 ms', 'about 3–5 years'],
      ],
    },
    {
      kind: 'text',
      text: 'Read the last column once more. **If an L1 cache read took one second, a round trip to another continent would take years.**',
    },
    {
      kind: 'callout',
      tone: 'note',
      text: 'Distance sets a hard floor. Light in optical fiber travels roughly 200,000 km per second. That works out to about 1 ms of round trip for every 100 km, before any routing or processing. No software optimization can beat that. It’s why large systems place servers close to their users (see [Content Delivery Networks](lesson:content-delivery-networks) and [Multi-Region Architecture](lesson:multi-region-architecture)).',
    },
    {
      kind: 'think',
      question: 'Your service’s average latency is 40 ms, which looks great, yet users keep complaining that it feels slow. What would you look at?',
      answer:
        'First, the percentiles: p95 and p99 may be in the seconds even though the average is low. Then look for causes of a long tail. Requests may fan out to many services, where one slow call delays the whole response. Servers may run close to full utilization at peak times, so requests queue. Some operations may be slow now and then, such as cache misses or slow disk reads. Also check that you’re measuring at the right place. The latency a user sees includes network round trips that a server-side metric doesn’t.',
    },
  ],
  takeaways: [
    '**Latency** is how long one request takes. **Throughput** is how many complete per second. **Bandwidth** is the most a link can carry. They’re different, and so are their fixes.',
    'Averages hide slow requests. Use percentiles: p50 for the typical case, p95 and p99 for the tail.',
    'When a request fans out to many services, it waits for the slowest one, so rare slowness becomes common slowness.',
    'Latency rises sharply as utilization approaches 100% because of queueing. Keep headroom.',
    '**Little’s Law**: items in the system = arrival rate × time in the system (L = λ × W).',
    'Know the orders of magnitude: memory ~100 ns, SSD ~100 µs, same data center ~0.5 ms, cross-continent ~100–150 ms.',
  ],
  explainIt:
    'Latency is how long one request takes, throughput is how many requests we complete per second, and bandwidth is the capacity of the network link. I track latency as percentiles rather than averages, because the p99 is what our unluckiest and often busiest users feel. When a request fans out to many services, it waits for the slowest one. Latency also climbs steeply as servers approach full utilization, because random arrivals queue up, so we plan capacity with headroom. Little’s Law, L equals lambda times W, links the three. If requests get slower, more of them are in flight at once. That can use up all the threads or connections even when traffic hasn’t changed.',
  references: [
    {
      title: 'The Tail at Scale',
      url: 'https://research.google/pubs/the-tail-at-scale/',
      source: 'Google Research (Communications of the ACM, 2013)',
      note: 'Why rare slowness becomes common at scale, and the techniques Google uses against it.',
    },
    {
      title: 'Amazon’s Dynamo',
      url: 'https://www.allthingsdistributed.com/2007/10/amazons_dynamo.html',
      source: 'All Things Distributed (Werner Vogels)',
      note: 'The Dynamo paper; its section on service level agreements explains percentile-based targets. Advanced overall.',
    },
    {
      title: 'Chapter 4 - Service Level Objectives',
      url: 'https://sre.google/sre-book/service-level-objectives/',
      source: 'Google, Site Reliability Engineering book',
      note: 'How to choose latency indicators and why percentiles beat averages.',
    },
  ],
});
