import { defineLesson } from '@/content/types';
import type { DiagramEdge, DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: slow work inside the request ---------- */

const browser1: DiagramNode = {
  id: 'browser',
  label: 'Browser',
  sublabel: 'signup form',
  kind: 'browser',
  x: 100,
  y: 150,
  info: 'Asha, filling in the signup form. She sees nothing but a spinner until the server answers.',
};

const app1: DiagramNode = {
  id: 'app',
  label: 'App server',
  sublabel: 'signup handler',
  kind: 'server',
  x: 340,
  y: 150,
  w: 150,
  info: 'Runs the signup code. In this version it does *everything* before it answers: create the account, then send the welcome email.',
};

const db1: DiagramNode = {
  id: 'db',
  label: 'Database',
  sublabel: 'users table',
  kind: 'database',
  x: 630,
  y: 70,
  info: 'Stores the new user row. This part is fast: a single insert.',
};

const email1: DiagramNode = {
  id: 'email',
  label: 'Email provider',
  sublabel: 'external API',
  kind: 'service',
  x: 630,
  y: 230,
  w: 160,
  info: 'A third-party service that sends emails. You don’t control how fast it answers, or whether it’s up at all.',
};

/* ---------- Diagram 2: the same signup with a queue ---------- */

const browser2: DiagramNode = { ...browser1, x: 85, y: 100 };

const app2: DiagramNode = {
  id: 'app',
  label: 'App server',
  sublabel: 'producer',
  kind: 'server',
  x: 270,
  y: 100,
  w: 140,
  info: 'Creates the account, then **publishes** a message describing the email job. It doesn’t send the email itself. In queue terms it’s the **producer**: the waiter clipping a slip to the rail.',
};

const db2: DiagramNode = { ...db1, x: 270, y: 250 };

const queue2: DiagramNode = {
  id: 'queue',
  label: 'Queue',
  sublabel: 'email-jobs',
  kind: 'queue',
  x: 455,
  y: 100,
  w: 140,
  info: 'The rail of order slips: it holds messages until a consumer has processed them. It’s run by a **message broker** such as RabbitMQ, or by a managed service such as Amazon SQS.',
};

const worker2: DiagramNode = {
  id: 'worker',
  label: 'Email worker',
  sublabel: 'consumer',
  kind: 'worker',
  x: 650,
  y: 100,
  w: 150,
  info: 'A separate process that takes messages from the queue and does the slow work. In queue terms it’s the **consumer**: the cook.',
};

const email2: DiagramNode = { ...email1, x: 650, y: 250 };

/* ---------- Diagram 3: crash before ack ---------- */

const queue3: DiagramNode = { ...queue2, x: 140, y: 160 };

const workerA: DiagramNode = {
  id: 'worker-a',
  label: 'Worker A',
  sublabel: 'consumer',
  kind: 'worker',
  x: 430,
  y: 75,
  info: 'One of two identical email workers reading from the same queue.',
};

const workerB: DiagramNode = {
  id: 'worker-b',
  label: 'Worker B',
  sublabel: 'consumer',
  kind: 'worker',
  x: 430,
  y: 245,
  info: 'The second email worker. It’s healthy, and asks the queue for work whenever it’s free.',
};

const email3: DiagramNode = { ...email1, x: 680, y: 160 };

/* ---------- Diagram 4: dead-letter queue ---------- */

const queue4: DiagramNode = { ...queue2, x: 160, y: 100 };

const worker4: DiagramNode = { ...worker2, x: 470, y: 100 };

const dlq4: DiagramNode = {
  id: 'dlq',
  label: 'Dead-letter queue',
  sublabel: 'email-jobs-dlq',
  kind: 'queue',
  x: 160,
  y: 250,
  w: 184,
  info: 'A separate queue for messages that failed too many times: the manager’s spike for slips no cook can make. Nothing processes it automatically. People and tools inspect it.',
};

/* ---------- Diagram 5: competing consumers ---------- */

const producers5: DiagramNode = {
  id: 'producers',
  label: 'Producers',
  sublabel: 'app servers',
  kind: 'server',
  x: 100,
  y: 165,
  info: 'Every app server instance publishes jobs to the same queue. During a busy period, together they publish about 300 messages per second.',
};

const queue5: DiagramNode = { ...queue2, x: 350, y: 165 };

const workerNode = (n: number, y: number, hidden: boolean): DiagramNode => ({
  id: `w${n}`,
  label: `Worker ${n}`,
  sublabel: '~100 jobs/s',
  kind: 'worker',
  x: 620,
  y,
  hidden,
  info: 'An identical consumer: one more cook at the same rail. Each worker can process roughly 100 jobs per second.',
});

const edges5: DiagramEdge[] = [
  { id: 'p-q', from: 'producers', to: 'queue' },
  { id: 'q-w1', from: 'queue', to: 'w1' },
  { id: 'q-w2', from: 'queue', to: 'w2', hidden: true },
  { id: 'q-w3', from: 'queue', to: 'w3', hidden: true },
  { id: 'q-w4', from: 'queue', to: 'w4', hidden: true },
];

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'It’s 7:55 pm and Asha is signing up for a grocery app, hoping to catch the evening delivery slot. She types her email, taps Sign up and watches a spinner. Two seconds. Three. Then: "Signup failed, please try again." She taps again, and this time the app says "This email is already registered."\n\nSo did it work or not? Her account was actually created in a few milliseconds. What took three seconds, and then failed, was the welcome email the server tried to send before answering her. Let’s watch that request from the inside.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Signup with the slow work inside the request',
        width: 800,
        height: 300,
        nodes: [browser1, app1, db1, email1],
        edges: [
          { id: 'b-a', from: 'browser', to: 'app' },
          { id: 'a-d', from: 'app', to: 'db' },
          { id: 'a-e', from: 'app', to: 'email' },
        ],
        steps: [
          {
            title: 'Asha taps Sign up',
            caption: 'Her browser sends the signup details to the server and waits for an answer.',
            focus: ['browser', 'app'],
            activeEdges: ['b-a'],
            packets: [{ path: ['browser', 'app'], label: 'POST /signup' }],
            inspect: [
              {
                label: 'HTTP request',
                content: 'POST /signup HTTP/1.1\nHost: api.example.com\nContent-Type: application/json\n\n{ "email": "asha@example.com", "name": "Asha" }',
              },
            ],
          },
          {
            title: 'The server creates the account',
            caption: 'One insert into the database. It takes a few milliseconds, and the account now exists.',
            focus: ['app', 'db'],
            activeEdges: ['a-d'],
            nodeState: { browser: { note: 'waiting…' }, db: { tone: 'ok', badge: 'user 42 saved' } },
            packets: [
              { path: ['app', 'db'], label: 'INSERT', tone: 'data' },
              { path: ['db', 'app'], label: 'id 42', tone: 'data', delay: 1 },
            ],
            inspect: [{ label: 'SQL', content: "INSERT INTO users (email, name)\nVALUES ('asha@example.com', 'Asha')\nRETURNING id;   -- 42" }],
          },
          {
            title: 'Then it calls the email provider',
            caption: 'Before it can answer, the handler calls a third-party email API to send the welcome email. Asha is still looking at a spinner.',
            focus: ['app', 'email'],
            activeEdges: ['a-e'],
            nodeState: { browser: { note: 'waiting…' } },
            packets: [{ path: ['app', 'email'], label: 'POST /send' }],
            inspect: [
              {
                label: 'HTTP request to the provider',
                content: 'POST /send HTTP/1.1\nHost: email-provider.example\nContent-Type: application/json\n\n{ "to": "asha@example.com", "template": "welcome" }',
              },
            ],
          },
          {
            title: 'The provider is slow today',
            caption: 'Seconds pass. The signup request is stuck until the call returns, and the whole time it holds server resources: typically a thread and an open connection. A thread is one of the limited number of tasks the server can run at once. With many signups at once, stuck requests pile up, and new visitors wait for a free thread.',
            focus: ['browser', 'app', 'email'],
            nodeState: {
              browser: { tone: 'warn', note: 'still waiting…' },
              app: { tone: 'busy', badge: 'blocked' },
              email: { tone: 'warn', badge: '2.8 s…' },
            },
          },
          {
            title: 'The provider fails',
            caption: 'Eventually the email provider answers with an error. Maybe it’s overloaded, maybe it’s down for maintenance. Nothing about Asha’s signup was wrong.',
            focus: ['app', 'email'],
            activeEdges: ['a-e'],
            nodeState: { email: { tone: 'error', badge: '503' } },
            packets: [{ path: ['email', 'app'], label: '503', tone: 'error' }],
            inspect: [{ label: 'Provider response', content: 'HTTP/1.1 503 Service Unavailable\nRetry-After: 30' }],
          },
          {
            title: 'Asha sees an error, but her account exists',
            caption: 'The handler treats the email failure as a signup failure and returns `500`. Asha thinks signup failed. Yet user 42 is sitting in the database.',
            focus: ['browser', 'app', 'db'],
            activeEdges: ['b-a'],
            nodeState: { browser: { tone: 'error', badge: '500' }, db: { tone: 'warn', badge: 'user 42 saved' } },
            packets: [{ path: ['app', 'browser'], label: '500 error', tone: 'error' }],
            inspect: [{ label: 'HTTP response', content: 'HTTP/1.1 500 Internal Server Error\nContent-Type: application/json\n\n{ "error": "Signup failed, please try again" }' }],
          },
          {
            title: 'Asha taps Sign up again',
            caption: 'The message said "try again", so she does. Same email, same name, a fresh request.',
            focus: ['browser', 'app'],
            activeEdges: ['b-a'],
            nodeState: { browser: { tone: 'busy', badge: 'attempt 2' }, db: { badge: 'user 42 saved' } },
            packets: [{ path: ['browser', 'app'], label: 'POST /signup' }],
          },
          {
            title: 'The insert hits the unique email',
            caption: 'The `email` column is unique, and `asha@example.com` is already there from the first attempt. The database refuses the second insert.',
            focus: ['app', 'db'],
            activeEdges: ['a-d'],
            nodeState: { browser: { note: 'waiting…' }, db: { tone: 'warn', badge: 'already exists' } },
            packets: [
              { path: ['app', 'db'], label: 'INSERT', tone: 'data' },
              { path: ['db', 'app'], label: 'duplicate key', tone: 'error', delay: 1 },
            ],
            inspect: [{ label: 'Database error', content: 'ERROR:  duplicate key value violates unique\n        constraint "users_email_key"\nDETAIL:  Key (email)=(asha@example.com) already exists.' }],
          },
          {
            title: '"This email is already registered"',
            caption: 'The server answers `409 Conflict`. Her first signup worked all along. One optional extra, the welcome email, made a working signup look broken, and then confusing.',
            focus: ['browser', 'app'],
            activeEdges: ['b-a'],
            nodeState: { browser: { tone: 'error', badge: '409' }, db: { badge: 'user 42 saved' } },
            packets: [{ path: ['app', 'browser'], label: '409 Conflict', tone: 'error' }],
            inspect: [{ label: 'HTTP response', content: 'HTTP/1.1 409 Conflict\nContent-Type: application/json\n\n{ "error": "This email is already registered." }' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Two problems are tangled together here. The request is **slow**, because Asha waits for an email she doesn’t need right now. And it’s **fragile**, because a failure in an optional step, the email, broke the step that mattered, the signup.\n\nWhat if the server could write down "send Asha a welcome email" somewhere safe, answer her straight away, and let someone else send it a moment later? That’s exactly what a **message queue** does.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'Order slips on the kitchen rail',
      text: 'Watch a busy restaurant at dinner time. A waiter takes a table’s order, writes it on a slip, clips it to the rail above the kitchen counter and goes straight back to the tables. He never stands by the stove waiting for the dal to finish. Cooks pull slips off the rail whenever they’re free. On a packed Saturday the slips pile up on the rail, but nothing is forgotten, and the waiter keeps taking orders.\n\nIn queue terms, the waiter is the **producer**, the slip is a **message**, the rail is the **queue** and each cook is a **consumer**.',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Message', meaning: 'A small piece of data describing something to do or something that happened, such as `{"type": "send_welcome_email", "userId": 42}`.' },
        { term: 'Producer', meaning: 'The code that creates messages and **publishes** (sends) them to the queue. Here, the signup handler.' },
        { term: 'Queue', meaning: 'A buffer that stores messages until they’re processed. It runs inside a **message broker**: a server or service whose only job is to store and deliver messages.' },
        { term: 'Consumer', meaning: 'A process that receives messages from the queue and does the work. Often called a **worker**.' },
        { term: 'Acknowledgement (ack)', meaning: 'The consumer telling the queue "I’ve finished this message, you can delete it."' },
        { term: 'Queue depth', meaning: 'How many messages are waiting. A growing depth is called a **backlog**.' },
      ],
    },
    { kind: 'heading', text: 'Hand the slow work to a queue' },
    {
      kind: 'text',
      text: 'Now the signup handler does only what must happen before it answers Asha: create the account and publish a message. A separate worker process sends the email. Keep an eye on the queue’s state as the message moves.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Signup with a queue',
        width: 800,
        height: 320,
        nodes: [browser2, app2, db2, queue2, worker2, email2],
        edges: [
          { id: 'b-a', from: 'browser', to: 'app' },
          { id: 'a-d', from: 'app', to: 'db' },
          { id: 'a-q', from: 'app', to: 'queue' },
          { id: 'q-w', from: 'queue', to: 'worker' },
          { id: 'w-e', from: 'worker', to: 'email' },
        ],
        steps: [
          {
            title: 'The signup request arrives',
            caption: 'Same request as before. The browser sends Asha’s details and waits.',
            focus: ['browser', 'app'],
            activeEdges: ['b-a'],
            packets: [{ path: ['browser', 'app'], label: 'POST /signup' }],
          },
          {
            title: 'The server creates the account',
            caption: 'The essential work still happens inside the request: the user row is inserted and the database returns its id.',
            focus: ['app', 'db'],
            activeEdges: ['a-d'],
            nodeState: { browser: { note: 'waiting…' }, db: { tone: 'ok', badge: 'user 42 saved' } },
            packets: [
              { path: ['app', 'db'], label: 'INSERT', tone: 'data' },
              { path: ['db', 'app'], label: 'id 42', tone: 'data', delay: 1 },
            ],
          },
          {
            title: 'The server publishes a message',
            caption: 'Instead of calling the email provider, the server **publishes** a message to the `email-jobs` queue. Like a good order slip, the message carries everything a worker needs to do the job later.',
            focus: ['app', 'queue'],
            activeEdges: ['a-q'],
            nodeState: { browser: { note: 'waiting…' } },
            packets: [{ path: ['app', 'queue'], label: 'publish', tone: 'event' }],
            inspect: [
              {
                label: 'Message body',
                content: '{\n  "id": "msg-7f3a",\n  "type": "send_welcome_email",\n  "userId": 42,\n  "email": "asha@example.com"\n}',
              },
            ],
          },
          {
            title: 'The queue stores it and confirms',
            caption: 'A durable queue saves the message to disk before confirming, often with copies on several machines. From now on the job won’t be forgotten, even if the app server restarts.',
            focus: ['app', 'queue'],
            activeEdges: ['a-q'],
            nodeState: { queue: { tone: 'ok', badge: '1 ready' }, browser: { note: 'waiting…' } },
            packets: [{ path: ['queue', 'app'], label: 'stored', tone: 'response' }],
            inspect: [{ label: 'Queue state', content: 'queue: email-jobs\nready:      1   (msg-7f3a)\nin flight:  0' }],
          },
          {
            title: 'Asha gets an answer right away',
            caption: 'The server responds `201 Created` without waiting for any email. The whole request took one insert and one publish: a few tens of milliseconds instead of seconds.',
            focus: ['browser', 'app'],
            activeEdges: ['b-a'],
            nodeState: { browser: { tone: 'ok', badge: '201', note: 'signed up' }, queue: { badge: '1 ready' } },
            packets: [{ path: ['app', 'browser'], label: '201 Created', tone: 'response' }],
            inspect: [{ label: 'HTTP response', content: 'HTTP/1.1 201 Created\nContent-Type: application/json\n\n{ "id": 42, "email": "asha@example.com" }' }],
          },
          {
            title: 'A worker receives the message',
            caption: 'The email worker asks for work and receives `msg-7f3a`. The message is now **in flight**: delivered but not yet acknowledged. The queue keeps it, but won’t hand it to another worker.',
            focus: ['queue', 'worker'],
            activeEdges: ['q-w'],
            nodeState: { queue: { badge: '1 in flight' }, worker: { tone: 'busy', badge: 'msg-7f3a' } },
            packets: [{ path: ['queue', 'worker'], label: 'msg-7f3a', tone: 'event' }],
            inspect: [{ label: 'Queue state', content: 'queue: email-jobs\nready:      0\nin flight:  1   (msg-7f3a, worker 1)' }],
          },
          {
            title: 'The worker sends the email',
            caption: 'The worker calls the email provider. If the provider is slow, only the worker waits. Nobody is staring at a spinner.',
            focus: ['worker', 'email'],
            activeEdges: ['w-e'],
            nodeState: { worker: { tone: 'busy', badge: 'sending' }, queue: { badge: '1 in flight' } },
            packets: [
              { path: ['worker', 'email'], label: 'POST /send' },
              { path: ['email', 'worker'], label: '200 OK', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'The worker acknowledges',
            caption: 'Only after the email has gone out does the worker send an **ack**, and the queue deletes the message. Asha got her answer in milliseconds, and her welcome email still went out.',
            focus: ['queue', 'worker'],
            activeEdges: ['q-w'],
            nodeState: { worker: { tone: 'ok', badge: 'done' }, queue: { tone: 'ok', badge: 'empty' } },
            packets: [{ path: ['worker', 'queue'], label: 'ack msg-7f3a', tone: 'response' }],
            inspect: [{ label: 'Queue state', content: 'queue: email-jobs\nready:      0\nin flight:  0\n(msg-7f3a deleted)' }],
          },
        ],
      },
    },
    {
      kind: 'list',
      items: [
        '**Faster responses.** Asha waits only for the work that matters to her.',
        '**Failure isolation.** If the email provider is down, signups keep working. Messages wait in the queue and go out when it recovers.',
        '**Independent scaling.** You can run 2 email workers or 20 without touching the app servers.',
        '**Loose coupling.** The producer doesn’t know or care which process sends the email, or when.',
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'What you pay',
      text: 'The email now arrives a moment later, and the response can’t tell Asha whether it was sent. You have a new piece of infrastructure, the broker, to run and monitor. And work that used to fail loudly can now fail quietly in the background, unless you watch for it.',
    },
    {
      kind: 'text',
      text: '**The user waits for what matters to them. Everything else goes on the rail.**',
    },
    { kind: 'heading', text: 'Acknowledgements and redelivery' },
    {
      kind: 'text',
      text: 'Back in the kitchen, a cook doesn’t throw a slip away the moment he takes it off the rail. He keeps it at his station until the dish leaves the counter. If he burns his hand and goes home halfway, the slip is still there, and another cook picks it up.\n\nA queue keeps messages the same way, for the same reason: it can’t see inside the worker. Suppose it deleted each message the moment it handed it out. A worker that crashed halfway would take the job with it, and Asha’s email would never go out.\n\nSo the queue keeps every delivered message until it hears an ack. If no ack comes, it delivers the message again. Amazon SQS does this with a **visibility timeout**, 30 seconds by default. A delivered message is hidden from other consumers for that long. If nobody has deleted it by then, it reappears.',
    },
    {
      kind: 'text',
      text: 'RabbitMQ works differently. It notices when a consumer’s connection closes, and puts that consumer’s unacknowledged messages back in the queue. The same happens when the consumer’s **channel** closes. A channel is a lightweight virtual connection; many channels can share one TCP connection.\n\nHere’s a worker dying halfway through Asha’s email, SQS-style.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'A worker crashes before acknowledging (SQS-style visibility timeout)',
        width: 800,
        height: 320,
        nodes: [queue3, workerA, workerB, email3],
        edges: [
          { id: 'q-a', from: 'queue', to: 'worker-a' },
          { id: 'q-b', from: 'queue', to: 'worker-b' },
          { id: 'b-e', from: 'worker-b', to: 'email' },
        ],
        steps: [
          {
            title: 'Worker A receives the message',
            caption: 'At 12:00:00 worker A receives `msg-7f3a`. The queue starts a 30-second visibility timer. Until it runs out, no other consumer can see this message.',
            focus: ['queue', 'worker-a'],
            activeEdges: ['q-a'],
            nodeState: { queue: { badge: 'in flight' }, 'worker-a': { tone: 'busy', badge: 'msg-7f3a' } },
            packets: [{ path: ['queue', 'worker-a'], label: 'msg-7f3a', tone: 'event' }],
            inspect: [{ label: 'msg-7f3a in the queue', content: 'state:          in flight (invisible)\nreceive count:  1\nvisible again:  12:00:30' }],
          },
          {
            title: 'Worker A crashes',
            caption: 'Before it sends the email, worker A’s process dies. Maybe it ran out of memory, or a deploy killed it. No ack is ever sent, and nobody tells the queue anything, so it simply keeps waiting.',
            focus: ['worker-a'],
            nodeState: { 'worker-a': { tone: 'error', badge: 'crashed', note: 'no ack sent' }, queue: { badge: 'in flight' } },
          },
          {
            title: 'Worker B finds nothing to do',
            caption: 'Worker B asks for work. `msg-7f3a` is still invisible, so B doesn’t get it. This hiding is what stops two workers doing the same job at the same time.',
            focus: ['queue', 'worker-b'],
            activeEdges: ['q-b'],
            nodeState: { 'worker-a': { tone: 'error', badge: 'crashed' }, queue: { badge: 'in flight' } },
            packets: [
              { path: ['worker-b', 'queue'], label: 'receive' },
              { path: ['queue', 'worker-b'], label: 'no messages', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'The visibility timeout expires',
            caption: 'At 12:00:30 the timer runs out with no ack. The queue assumes the consumer failed and makes the message visible again.',
            focus: ['queue'],
            nodeState: { queue: { tone: 'warn', badge: 'visible again' }, 'worker-a': { tone: 'error', badge: 'crashed' } },
            inspect: [{ label: 'msg-7f3a in the queue', content: 'state:          ready (visible)\nreceive count:  1' }],
          },
          {
            title: 'Worker B receives it',
            caption: 'The next time worker B asks, it receives `msg-7f3a`. The queue counts this as the second delivery.',
            focus: ['queue', 'worker-b'],
            activeEdges: ['q-b'],
            nodeState: { queue: { badge: 'in flight' }, 'worker-b': { tone: 'busy', badge: 'msg-7f3a' } },
            packets: [{ path: ['queue', 'worker-b'], label: 'msg-7f3a', tone: 'event' }],
            inspect: [{ label: 'msg-7f3a in the queue', content: 'state:          in flight (invisible)\nreceive count:  2\nvisible again:  12:01:02' }],
          },
          {
            title: 'Worker B sends the email',
            caption: 'Worker B does the job that worker A never finished.',
            focus: ['worker-b', 'email'],
            activeEdges: ['b-e'],
            nodeState: { 'worker-b': { tone: 'busy', badge: 'sending' } },
            packets: [
              { path: ['worker-b', 'email'], label: 'POST /send' },
              { path: ['email', 'worker-b'], label: '200 OK', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Worker B acknowledges',
            caption: 'Worker B deletes the message, which is how you acknowledge in SQS. The job counts as done when the work is done, not when it was first handed out.',
            focus: ['queue', 'worker-b'],
            activeEdges: ['q-b'],
            nodeState: { 'worker-b': { tone: 'ok', badge: 'done' }, queue: { tone: 'ok', badge: 'deleted' } },
            packets: [{ path: ['worker-b', 'queue'], label: 'delete', tone: 'response' }],
            inspect: [{ label: 'SQS API call', content: 'DeleteMessage\n  QueueUrl:      …/email-jobs\n  ReceiptHandle: AQEB…   (from this delivery)' }],
          },
        ],
      },
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Redelivery means duplicates are possible',
      text: 'What if worker A *had* sent the email and crashed just before acking? The message would still be redelivered, and Asha would get two welcome emails. Queues that redeliver give you **at-least-once** delivery: every message is processed, sometimes more than once.\n\nSet the visibility timeout comfortably longer than a job normally takes. Otherwise a slow worker will see its message handed to another worker while it’s still working. Making duplicates harmless is the subject of [Delivery Guarantees and Idempotency](lesson:delivery-guarantees-and-idempotency).',
    },
    {
      kind: 'text',
      text: '**A message is gone for good only when a worker says it’s done.**',
    },
    { kind: 'heading', text: 'When a job keeps failing: retries and dead-letter queues' },
    {
      kind: 'text',
      text: 'Many failures are temporary: the email provider is briefly down, or a database is restarting. Delivering the message again later usually fixes them, so a queue gives you retries almost for free. (How to space retries out is covered in [Timeouts, Retries and Backoff](lesson:timeouts-retries-and-backoff).)\n\nSome failures are permanent. Think of a slip for a dish that isn’t on the menu. No cook can make it, however many times it goes back on the rail. A message with a malformed email address, or one that triggers a bug, is the same: it fails every single time. It’s called a **poison message**. Without a limit, it would be retried forever, wasting work and sometimes blocking the messages behind it.\n\nA sensible kitchen moves that slip to a separate spike for the manager and keeps cooking. The queue version is a **dead-letter queue (DLQ)**: after a set number of failed attempts, the message is moved aside.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'A poison message ends up in the dead-letter queue',
        width: 800,
        height: 320,
        nodes: [queue4, worker4, dlq4],
        edges: [
          { id: 'q-w', from: 'queue', to: 'worker' },
          { id: 'q-d', from: 'queue', to: 'dlq', dashed: true },
        ],
        steps: [
          {
            title: 'First delivery',
            caption: 'The worker receives `msg-91c2`. Look at the email address: it can never be delivered.',
            focus: ['queue', 'worker'],
            activeEdges: ['q-w'],
            nodeState: { worker: { tone: 'busy', badge: 'attempt 1' } },
            packets: [{ path: ['queue', 'worker'], label: 'msg-91c2', tone: 'event' }],
            inspect: [{ label: 'Message body', content: '{\n  "id": "msg-91c2",\n  "type": "send_welcome_email",\n  "userId": 77,\n  "email": "kabir@@example"\n}' }],
          },
          {
            title: 'Attempt 1 fails',
            caption: 'The worker can’t send to an invalid address, so it doesn’t ack. The message will become available again after the visibility timeout. It comes back straight away if the worker explicitly rejects it. That rejection is a "negative acknowledgement", which RabbitMQ calls a **nack**.',
            focus: ['worker'],
            nodeState: { worker: { tone: 'error', badge: 'failed', note: 'invalid address' } },
            inspect: [{ label: 'msg-91c2', content: 'receive count:  1\nmax attempts:   3' }],
          },
          {
            title: 'Attempt 2 fails the same way',
            caption: 'The message is delivered again. Nothing has changed, so it fails again.',
            focus: ['queue', 'worker'],
            activeEdges: ['q-w'],
            nodeState: { worker: { tone: 'error', badge: 'failed', note: 'invalid address' } },
            packets: [{ path: ['queue', 'worker'], label: 'msg-91c2', tone: 'event' }],
            inspect: [{ label: 'msg-91c2', content: 'receive count:  2\nmax attempts:   3' }],
          },
          {
            title: 'Attempt 3 fails',
            caption: 'Third delivery, third failure. Retrying clearly isn’t going to help.',
            focus: ['queue', 'worker'],
            activeEdges: ['q-w'],
            nodeState: { worker: { tone: 'error', badge: 'failed', note: 'invalid address' } },
            packets: [{ path: ['queue', 'worker'], label: 'msg-91c2', tone: 'event' }],
            inspect: [{ label: 'msg-91c2', content: 'receive count:  3\nmax attempts:   3' }],
          },
          {
            title: 'The queue moves it to the DLQ',
            caption: 'The attempt limit is reached. Instead of delivering it a fourth time, the queue moves `msg-91c2` to the dead-letter queue.',
            focus: ['queue', 'dlq'],
            activeEdges: ['q-d'],
            nodeState: { queue: { badge: 'moved to DLQ' }, dlq: { tone: 'warn', badge: '1 message' } },
            packets: [{ path: ['queue', 'dlq'], label: 'msg-91c2', tone: 'error' }],
            inspect: [{ label: 'Queue settings', content: 'queue:         email-jobs\ndead-letter:   email-jobs-dlq\nmax attempts:  3\n(SQS calls this maxReceiveCount)' }],
          },
          {
            title: 'Everything else keeps flowing',
            caption: 'The main queue is no longer clogged by a message that can never succeed. An alert on the DLQ’s depth tells the team something needs a look. Once the cause is fixed, many systems let you move dead-lettered messages back to the main queue to try again.',
            focus: ['queue', 'worker', 'dlq'],
            activeEdges: ['q-w'],
            nodeState: { worker: { tone: 'ok', badge: 'working' }, dlq: { tone: 'warn', badge: '1 message', note: 'waiting for a human' } },
            packets: [{ path: ['queue', 'worker'], label: 'next message', tone: 'event' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'In Amazon SQS, you attach a dead-letter queue with a **redrive policy**. It’s a queue setting that names the DLQ and sets `maxReceiveCount`.\n\nRabbitMQ has one extra piece. Producers there don’t write into a queue directly. They write into an **exchange**, a routing component that decides which queue or queues get each message. Rejected or expired messages can be routed to a **dead-letter exchange**, which delivers them to a queue of your choice.\n\nThe names differ, but the rule is the same: **never retry forever, and never quietly drop a message you couldn’t process.**',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Slack’s job queue',
      text: 'Slack has described its job queue in [Scaling Slack’s Job Queue](https://slack.engineering/scaling-slacks-job-queue/) (2017, updated 2020). It runs the work that’s too slow for a web request: every message post, push notification, calendar reminder and billing calculation. It also runs every URL unfurl, the preview card under a pasted link. On its busiest days it processed over 1.4 billion jobs, at a peak of 33,000 per second.\n\nA failed job is retried a set number of times. Then it moves to a list of permanently failed jobs that engineers inspect and repair: the same idea as a dead-letter queue.',
    },
    { kind: 'heading', text: 'Absorbing spikes, and when to push back' },
    {
      kind: 'text',
      text: 'It’s 10 am and a big sale has just opened. For five minutes, producers publish 500 jobs per second, but your workers can finish only 200 per second. Without a queue, the extra 300 requests every second would be slow or rejected.\n\nWith a queue, they simply wait, like slips on the rail on a packed Saturday. The backlog grows by about 300 every second while the rush lasts. It shrinks once traffic falls back below 200 per second. Producers never notice.\n\nThe cost is waiting time. A rough rule: wait ≈ backlog ÷ processing rate. Say 6,000 jobs are waiting and workers clear 200 per second. A new job then waits about 30 seconds. That’s why the two numbers to watch on any queue are **queue depth** and the **age of the oldest message**.',
    },
    {
      kind: 'text',
      text: 'But a buffer only helps if the backlog drains eventually. If producers are faster than consumers *all the time*, the backlog grows without end, and something has to give. Some brokers let you cap a queue’s length and choose what happens when it’s full, such as rejecting new messages or dropping the oldest ones. Amazon SQS has very high limits, but it deletes messages older than the queue’s retention period (4 days by default, up to 14 days).\n\nEither way, the right answer is **backpressure**: tell the producers to slow down instead of pretending you can keep up. For example, reject publishes, or return `503` to clients. A good restaurant does the same on a mad night. The person at the door stops seating new tables for a while, instead of taking orders the kitchen can’t cook.\n\n**A queue can absorb a rush. It can’t absorb a kitchen that’s always too slow.**',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      text: 'The same Slack post describes what happens when a queue has nowhere left to grow. Slack’s queue was held in Redis, an in-memory data store. A database slowdown made jobs run slowly, and the backlog filled Redis to its configured memory limit. New jobs couldn’t be added, so every Slack operation that needed to enqueue a job failed.\n\nSlack’s fix was to put Kafka in front of Redis as a buffer. Kafka is a durable log on disk, covered in the next lesson. A relay moves jobs from Kafka into Redis at a configurable rate.',
    },
    { kind: 'heading', text: 'Scaling consumers: competing consumers' },
    {
      kind: 'text',
      text: 'When the slips pile up, a restaurant doesn’t hire faster cooks. It puts more cooks at the same rail. Queues scale the same way. Each message is independent, so you run more consumers on one queue, and they **compete** for messages: each message goes to exactly one of them.\n\nMany teams change the number of workers automatically, which is called [autoscaling](lesson:vertical-vs-horizontal-scaling). The trigger is usually queue depth or message age. For example: "add a worker whenever more than 1,000 messages are waiting, remove one when the queue is nearly empty".',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Adding consumers to keep up',
        width: 800,
        height: 330,
        nodes: [producers5, queue5, workerNode(1, 50, false), workerNode(2, 125, true), workerNode(3, 200, true), workerNode(4, 275, true)],
        edges: edges5,
        steps: [
          {
            title: 'Producers publish 300 jobs per second',
            caption: 'A busy period: all app servers together publish about 300 messages per second into the queue.',
            focus: ['producers', 'queue'],
            activeEdges: ['p-q'],
            loop: true,
            packets: [
              { path: ['producers', 'queue'], label: '300/s', tone: 'event' },
              { path: ['producers', 'queue'], tone: 'event', delay: 0.5 },
            ],
          },
          {
            title: 'One worker can’t keep up',
            caption: 'A single worker finishes about 100 jobs per second. The other 200 per second pile up: after 10 seconds there are about 2,000 waiting.',
            focus: ['queue', 'w1'],
            activeEdges: ['p-q', 'q-w1'],
            loop: true,
            nodeState: { queue: { tone: 'warn', badge: 'depth 2,000' }, w1: { tone: 'busy', badge: '100%' } },
            packets: [
              { path: ['producers', 'queue'], tone: 'event' },
              { path: ['queue', 'w1'], tone: 'event', delay: 1 },
            ],
            inspect: [{ label: 'Queue metrics', content: 'published:  ~300 / s\nprocessed:  ~100 / s\ndepth:      +200 every second' }],
          },
          {
            title: 'Two more workers start',
            caption: 'You start two more copies of the same worker. They connect to the same queue. Nothing about the producers or the queue changes.',
            show: ['w2', 'w3', 'q-w2', 'q-w3'],
            focus: ['w1', 'w2', 'w3'],
            nodeState: { queue: { tone: 'warn', badge: 'depth 2,000' }, w2: { badge: 'new' }, w3: { badge: 'new' } },
          },
          {
            title: 'Each message goes to one worker',
            caption: 'The queue hands `msg-1` to worker 1, `msg-2` to worker 2 and `msg-3` to worker 3. While a message is in flight with one worker, the others can’t see it. So in normal operation, no job is done twice.',
            focus: ['queue', 'w1', 'w2', 'w3'],
            activeEdges: ['q-w1', 'q-w2', 'q-w3'],
            nodeState: { w1: { tone: 'busy', badge: 'msg-1' }, w2: { tone: 'busy', badge: 'msg-2' }, w3: { tone: 'busy', badge: 'msg-3' } },
            packets: [
              { path: ['queue', 'w1'], label: 'msg-1', tone: 'event' },
              { path: ['queue', 'w2'], label: 'msg-2', tone: 'event', delay: 0.4 },
              { path: ['queue', 'w3'], label: 'msg-3', tone: 'event', delay: 0.8 },
            ],
          },
          {
            title: 'The backlog stops growing, but doesn’t shrink',
            caption: 'Three workers process about 300 per second, exactly what arrives. The backlog stays at about 2,000. To drain it, you need *more* capacity than the arrival rate.',
            focus: ['producers', 'queue', 'w1', 'w2', 'w3'],
            activeEdges: ['p-q', 'q-w1', 'q-w2', 'q-w3'],
            loop: true,
            nodeState: { queue: { tone: 'warn', badge: 'depth 2,000' } },
            packets: [
              { path: ['producers', 'queue'], tone: 'event' },
              { path: ['queue', 'w1'], tone: 'event', delay: 1 },
              { path: ['queue', 'w2'], tone: 'event', delay: 1 },
              { path: ['queue', 'w3'], tone: 'event', delay: 1 },
            ],
            inspect: [{ label: 'Queue metrics', content: 'published:  ~300 / s\nprocessed:  ~300 / s\ndepth:      steady at ~2,000' }],
          },
          {
            title: 'A fourth worker starts',
            caption: 'You add one more copy. Together the workers can now finish about 400 jobs per second, while about 300 arrive. An autoscaler watching queue depth would make this same move for you.',
            show: ['w4', 'q-w4'],
            focus: ['queue', 'w4'],
            nodeState: { queue: { tone: 'warn', badge: 'depth 2,000' }, w4: { badge: 'new' } },
          },
          {
            title: 'Now the backlog drains',
            caption: 'The queue shrinks by about 100 jobs every second, so the 2,000 waiting are gone in about 20 seconds. A backlog drains only when consumers are faster than producers.',
            focus: ['producers', 'queue', 'w1', 'w2', 'w3', 'w4'],
            activeEdges: ['p-q', 'q-w1', 'q-w2', 'q-w3', 'q-w4'],
            loop: true,
            nodeState: { queue: { tone: 'ok', badge: 'depth falling' } },
            packets: [
              { path: ['producers', 'queue'], tone: 'event' },
              { path: ['queue', 'w1'], tone: 'event', delay: 1 },
              { path: ['queue', 'w2'], tone: 'event', delay: 1 },
              { path: ['queue', 'w3'], tone: 'event', delay: 1 },
              { path: ['queue', 'w4'], tone: 'event', delay: 1 },
            ],
            inspect: [{ label: 'Queue metrics', content: 'published:  ~300 / s\nprocessed:  ~400 / s\ndepth:      -100 every second\nempty in:   ~2,000 ÷ 100 = about 20 s' }],
          },
        ],
      },
    },
    { kind: 'heading', text: 'A caveat about ordering' },
    {
      kind: 'text',
      text: 'Two tables order a minute apart, and two cooks take the slips. The second table’s food can easily come out first. Queues behave the same way. A queue hands messages out roughly in the order they arrived, but that doesn’t mean they’re *processed* in that order. With several consumers, `msg-1` and `msg-2` run at the same time, and `msg-2` may finish first. A message that fails and is redelivered gets processed after messages that arrived later.\n\nAmazon SQS standard queues only make a best effort at ordering in the first place. SQS FIFO queues keep strict order within a **message group**, at a lower maximum throughput. A message group is a label the producer attaches to each message, such as the order id. Messages with the same group id are handed out one at a time, in the order they were sent. Different groups are processed in parallel.',
    },
    {
      kind: 'text',
      text: 'For jobs like "send this email", order rarely matters. When it does, you have two choices. Design messages so order doesn’t matter, or send all messages for one entity (one order, one user) through a single ordered lane. The next lesson shows how event logs do exactly that with partitions.',
    },
    {
      kind: 'think',
      question: 'Your queue carries "order paid" and "order shipped" messages, processed by several workers. A customer gets the "your order has shipped" email before the "payment received" email. What happened, and what could you do?',
      answer:
        'The two messages were picked up by different workers, and the second one finished first. (Or the first one failed and was retried.) You have three options. Make each email self-contained, so order doesn’t matter. Have the consumer check the order’s current state before acting. Or route all messages for one order through an ordered lane, such as an SQS FIFO message group keyed by order id, so they’re processed one at a time, in order. Each option costs something: extra lookups, or less parallel work for a single order.',
    },
    { kind: 'heading', text: 'Real systems' },
    {
      kind: 'table',
      caption: 'Common choices. All of them support acknowledgements, redelivery and dead-lettering in some form.',
      columns: ['System', 'What it is', 'How consumers get messages', 'After processing'],
      rows: [
        ['RabbitMQ', 'Open-source message broker you run yourself or buy as a hosted service. Producers publish to **exchanges**, which route messages into queues.', 'The broker pushes messages to subscribed consumers. An optional **prefetch count** limits how many unacknowledged messages one consumer may hold at once.', 'The consumer acks and the message is removed.'],
        ['Amazon SQS', 'Fully managed queue service on AWS. Standard queues (best-effort order) and FIFO queues (ordered per message group).', 'Consumers **poll**: they ask repeatedly with `ReceiveMessage`. Each call can wait up to 20 seconds for a message to arrive, instead of returning empty at once. This is called long polling, explained in [Real-Time Communication](lesson:real-time-communication).', 'The consumer calls `DeleteMessage`.'],
        ['Apache Kafka', 'A distributed, append-only **log**, not a classic queue. Covered in the next lesson.', 'Consumers pull records and track their own position in the log.', 'Records stay until the retention period ends, whether or not anyone has read them.'],
      ],
    },
    { kind: 'heading', text: 'Try it yourself' },
    {
      kind: 'text',
      text: 'Here’s a queue you can push around. Producers are on the left, consumers on the right, and the dead-letter queue sits underneath. Push the publish rate above what the consumers can handle, fire a traffic spike, make jobs fail and click a busy consumer to crash it mid-job. Watch the queue depth and the age of the oldest message.\n\nTwo numbers are scaled down so you don’t have to wait. The visibility timeout is 4 seconds instead of SQS’s 30, and the queue holds at most 1,000 jobs. Past that, new jobs are rejected: backpressure you can see. A failed job goes straight back to the front of the queue, as if the consumer had sent a nack.',
    },
    { kind: 'lab', lab: 'message-queue' },
  ],
  takeaways: [
    'Do only the essential work inside a request. Publish a **message** for slow or optional work, and let a **consumer** do it later.',
    'A queue keeps each message until the consumer **acknowledges** it. If no ack arrives, after a crash or a timeout, the message is delivered again, so duplicates are possible.',
    'Limit retries, and move messages that keep failing to a **dead-letter queue** instead of retrying forever.',
    'A queue absorbs spikes, but a backlog drains only when consumers are faster than producers. Watch **queue depth** and **oldest message age**, and apply backpressure when it never drains.',
    'Scale by adding **competing consumers**: each message goes to one of them. More consumers means less ordering, so don’t rely on processing order unless you design for it.',
  ],
  explainIt:
    'Instead of sending the welcome email inside the signup request, the server saves the user, publishes a "send welcome email" message to a queue and responds straight away. A pool of workers takes messages from the queue, does the work and acknowledges each one. If a worker crashes before acking, the message becomes visible again and another worker retries it. So jobs can run more than once and should be safe to repeat. Messages that keep failing go to a dead-letter queue. The queue also absorbs traffic spikes. I scale by adding consumers, and I watch queue depth and the age of the oldest message to know when I’m falling behind.',
  references: [
    {
      title: 'Amazon SQS visibility timeout',
      url: 'https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-visibility-timeout.html',
      source: 'AWS documentation',
      note: 'How SQS hides in-flight messages, the 30-second default, extending the timeout and pairing it with a dead-letter queue.',
    },
    {
      title: 'Consumer Acknowledgements and Publisher Confirms',
      url: 'https://www.rabbitmq.com/docs/confirms',
      source: 'RabbitMQ documentation',
      note: 'Manual and automatic acks, nacks, prefetch, and what happens to unacknowledged messages when a channel closes.',
    },
    {
      title: 'Scaling Slack’s Job Queue',
      url: 'https://slack.engineering/scaling-slacks-job-queue/',
      source: 'Slack Engineering',
      note: 'A real job queue at scale, the incident where its backlog ran out of memory, and how Kafka was added as a buffer.',
    },
  ],
});
