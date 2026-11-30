import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: fan-out ---------- */

const publisher: DiagramNode = {
  id: 'orders',
  label: 'Order service',
  sublabel: 'publisher',
  kind: 'service',
  x: 110,
  y: 185,
  w: 150,
  info: 'Publishes an `OrderPlaced` event whenever a customer places an order. It does not know who is listening.',
};

const topic: DiagramNode = {
  id: 'topic',
  label: 'Topic',
  sublabel: 'orders',
  kind: 'queue',
  x: 350,
  y: 185,
  info: 'A named channel for one kind of event. Publishers send to the topic. Each receiving service attaches its own **subscription** to it, like one mailbox per household on a newsletter list. Every subscription receives its own copy of each event.',
};

const subscriber = (id: string, label: string, y: number, info: string, hidden = false): DiagramNode => ({
  id,
  label,
  sublabel: 'own subscription',
  kind: 'service',
  x: 630,
  y,
  w: 160,
  hidden,
  info,
});

const subEmail = subscriber('email', 'Email', 50, 'Sends the customer a receipt. It has its own subscription, so it gets every order event.');
const subInventory = subscriber('inventory', 'Inventory', 140, 'Reserves stock for the items in each order.');
const subAnalytics = subscriber('analytics', 'Analytics', 230, 'Counts orders and revenue for dashboards. Nobody is waiting on it in real time.');
const subFraud = subscriber('fraud', 'Fraud check', 320, 'A new team’s service, added later without changing the order service at all.', true);

/* ---------- Diagram 2: producing to partitions ---------- */

const producer: DiagramNode = {
  id: 'producer',
  label: 'Order service',
  sublabel: 'producer',
  kind: 'service',
  x: 120,
  y: 175,
  w: 150,
  info: 'Produces order events to the `orders` topic. Each record has a **key** (here the customer id) and a **value** (the event).',
};

const partition = (n: number, y: number): DiagramNode => ({
  id: `p${n}`,
  label: `Partition ${n}`,
  sublabel: 'append-only log',
  kind: 'queue',
  x: 540,
  y,
  w: 170,
  info: `One of the three ordered logs that make up the topic. New records are only ever added to the end, and each gets the next **offset** in partition ${n}.`,
});

/* ---------- Diagram 3: consumer groups ---------- */

const logP0: DiagramNode = {
  id: 'p0',
  label: 'Partition 0',
  sublabel: 'offsets 0–5',
  kind: 'queue',
  x: 120,
  y: 130,
  w: 150,
  info: 'Holds six records, offsets 0 to 5. The next record written will get offset 6, so 6 is its **log-end offset**.',
};

const logP1: DiagramNode = {
  id: 'p1',
  label: 'Partition 1',
  sublabel: 'offsets 0–8',
  kind: 'queue',
  x: 120,
  y: 270,
  w: 150,
  info: 'Holds nine records, offsets 0 to 8. Its log-end offset is 9.',
};

const consumer = (id: string, group: string, y: number, info: string, hidden = false): DiagramNode => ({
  id,
  label: id,
  sublabel: `group: ${group}`,
  kind: 'worker',
  x: 470,
  y,
  w: 160,
  hidden,
  info,
});

const email1 = consumer('email-1', 'email', 50, 'One of two instances of the email service. Both belong to the consumer group `email`, so they share the work.');
const email2 = consumer('email-2', 'email', 140, 'The second instance of the email service, in the same group as email-1.');
const analytics1 = consumer('analytics-1', 'analytics', 250, 'The only instance of the analytics service, in its own consumer group `analytics`. It reads every partition.');
const fraud1 = consumer('fraud-1', 'fraud', 350, 'A brand-new service in a new consumer group `fraud`. It starts from the beginning of the log.', true);

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'In the [previous lesson](lesson:message-queues) each message was a job, and each job was done by exactly one worker. Now think about what happens when a customer places an order. The email service should send a receipt. The inventory service should reserve stock. Analytics should count the sale. And next month, a fraud team will want to check every order too.\n\nThe order service could send a separate message to each of them. But then it has to know about every interested service, and change every time a new one appears. What you want is to announce "an order was placed" **once** and let anyone who cares react to it.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      text: 'A work queue is like a shared to-do list: when one person takes a task, nobody else does it. Pub/sub is like a newsletter: you publish one issue and every subscriber gets their own copy. Event streaming is like a newspaper archive: every issue is kept, and a new reader can start from any date.',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Event', meaning: 'A record of something that happened, named in the past tense: `OrderPlaced`, `PaymentFailed`. Compare with a command like `SendEmail`, which asks for something to be done.' },
        { term: 'Publish/subscribe (pub/sub)', meaning: 'A pattern where publishers send events to a **topic** without knowing who receives them. A topic is a named channel, such as `orders`. Each receiving service attaches its own **subscription** to the topic and gets its own copy of every event.' },
        { term: 'Fan-out', meaning: 'One event delivered to many independent receivers.' },
        { term: 'Log', meaning: 'An ordered, append-only sequence of records. New records are added to the end; existing ones are never changed.' },
        { term: 'Partition', meaning: 'One of several logs that together make up a topic, so it can be spread across machines. The same idea as [sharding](lesson:sharding).' },
        { term: 'Offset', meaning: 'A record’s position number within its partition: 0, 1, 2, and so on.' },
      ],
    },
    { kind: 'heading', text: 'One event, many subscribers' },
    {
      kind: 'diagram',
      diagram: {
        title: 'Fan-out: one OrderPlaced event, three subscribers',
        width: 800,
        height: 380,
        nodes: [publisher, topic, subEmail, subInventory, subAnalytics, subFraud],
        edges: [
          { id: 'o-t', from: 'orders', to: 'topic' },
          { id: 't-e', from: 'topic', to: 'email' },
          { id: 't-i', from: 'topic', to: 'inventory' },
          { id: 't-a', from: 'topic', to: 'analytics' },
          { id: 't-f', from: 'topic', to: 'fraud', hidden: true },
        ],
        steps: [
          {
            title: 'The order service publishes one event',
            caption: 'A customer places order 1001. The order service publishes a single `OrderPlaced` event to the `orders` topic and moves on. It does not know which services are subscribed.',
            focus: ['orders', 'topic'],
            activeEdges: ['o-t'],
            packets: [{ path: ['orders', 'topic'], label: 'OrderPlaced', tone: 'event' }],
            inspect: [
              {
                label: 'Event',
                content: '{\n  "type": "OrderPlaced",\n  "orderId": 1001,\n  "customerId": 42,\n  "total": 59.90,\n  "placedAt": "2026-03-14T10:02:11Z"\n}',
              },
            ],
          },
          {
            title: 'Every subscription gets its own copy',
            caption: 'The topic has three subscriptions, so it delivers three copies: one each to email, inventory and analytics. This is **fan-out**.',
            focus: ['topic', 'email', 'inventory', 'analytics'],
            activeEdges: ['t-e', 't-i', 't-a'],
            packets: [
              { path: ['topic', 'email'], label: 'copy', tone: 'event' },
              { path: ['topic', 'inventory'], tone: 'event' },
              { path: ['topic', 'analytics'], tone: 'event' },
            ],
            inspect: [{ label: 'Topic: orders', content: 'subscriptions:\n  email-sub      1 new message\n  inventory-sub  1 new message\n  analytics-sub  1 new message' }],
          },
          {
            title: 'Each subscriber reacts on its own',
            caption: 'Each service does its own job with its copy and acknowledges it separately. Each one moves at its own pace: a slow analytics job does not slow down receipts.',
            focus: ['email', 'inventory', 'analytics'],
            nodeState: {
              email: { tone: 'ok', badge: 'receipt sent' },
              inventory: { tone: 'ok', badge: 'stock reserved' },
              analytics: { tone: 'busy', badge: 'counting' },
            },
          },
          {
            title: 'One subscriber is down',
            caption: 'The next event arrives while analytics is down. Email and inventory are unaffected. A **durable** subscription stores events while its subscriber is away, like a mailbox holding letters while you are on vacation. With one, analytics’ copy waits and is delivered when it comes back.',
            focus: ['topic', 'email', 'inventory', 'analytics'],
            activeEdges: ['t-e', 't-i'],
            nodeState: {
              analytics: { tone: 'error', badge: 'down', note: 'its copy waits in its subscription' },
              email: { tone: 'ok' },
              inventory: { tone: 'ok' },
            },
            packets: [
              { path: ['topic', 'email'], label: 'order 1002', tone: 'event' },
              { path: ['topic', 'inventory'], tone: 'event' },
            ],
          },
          {
            title: 'A new team subscribes',
            caption: 'The fraud team creates a new subscription on the same topic. The order service is not changed or redeployed. In a plain pub/sub system, the new subscription receives events published from now on.',
            show: ['fraud', 't-f'],
            focus: ['topic', 'fraud'],
            nodeState: { fraud: { badge: 'new' }, analytics: { tone: 'ok', badge: 'caught up' } },
          },
          {
            title: 'The next event goes to four',
            caption: 'Order 1003 is published once and delivered four times. Adding a consumer cost the publisher nothing.',
            focus: ['orders', 'topic', 'email', 'inventory', 'analytics', 'fraud'],
            activeEdges: ['o-t', 't-e', 't-i', 't-a', 't-f'],
            packets: [
              { path: ['orders', 'topic', 'email'], label: 'order 1003', tone: 'event' },
              { path: ['orders', 'topic', 'inventory'], tone: 'event' },
              { path: ['orders', 'topic', 'analytics'], tone: 'event' },
              { path: ['orders', 'topic', 'fraud'], tone: 'event' },
            ],
          },
        ],
      },
    },
    {
      kind: 'table',
      caption: 'Within one subscription you can still run several instances of a service that share the work, exactly like competing consumers on a queue.',
      columns: ['', 'Work queue', 'Pub/sub'],
      rows: [
        ['Who gets a message', 'Exactly one consumer', 'Every subscription gets a copy'],
        ['Typical message', 'A command: "resize image 88"', 'An event: "image 88 was uploaded"'],
        ['Adding a receiver', 'Shares the existing work (more throughput)', 'Gets its own copy of everything (new behavior)'],
        ['Publisher knows receivers?', 'It knows which queue does the job', 'No. It only knows the topic'],
      ],
    },
    {
      kind: 'callout',
      tone: 'real-world',
      text: 'On AWS, a common way to build fan-out is to combine two managed services. Amazon SNS (Simple Notification Service) provides the topic. Each consuming service subscribes its own Amazon SQS queue to it. AWS documents this pattern as [fanout to Amazon SQS queues](https://docs.aws.amazon.com/sns/latest/dg/sns-sqs-as-subscriber.html): one publish to the topic puts a copy of the message in every subscribed queue.\n\nEach service reads its own queue. So a slow or broken service only builds a backlog in its own queue. And each queue gets everything from the previous lesson: acks, retries and dead-letter queues.',
    },
    { kind: 'heading', text: 'Event streaming: a log you can read again' },
    {
      kind: 'text',
      text: 'A queue deletes a message once it is acknowledged. An **event streaming** platform such as Apache Kafka works differently: a topic is a durable, append-only **log**. Records are written to the end and kept for a configured **retention** period, whether or not anyone has read them. Kafka’s default is 7 days. Reading a record does not remove it. Instead, each reader remembers its own position, its **offset**, and moves forward through the log.\n\nOne log on one machine would be a bottleneck. So a topic is split into **partitions** spread across machines, and each partition is its own ordered log. Each partition is also copied to other machines, in the same way as [database replication](lesson:database-replication), so losing one machine does not lose data.\n\nThe producer decides which partition each record goes to, usually from the record’s **key**. The key is a value attached to each record, such as the customer id, that says which thing the event is about.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Producing records to a topic with three partitions',
        width: 800,
        height: 340,
        nodes: [producer, partition(0, 75), partition(1, 175), partition(2, 275)],
        edges: [
          { id: 'pr-p0', from: 'producer', to: 'p0' },
          { id: 'pr-p1', from: 'producer', to: 'p1' },
          { id: 'pr-p2', from: 'producer', to: 'p2' },
        ],
        groups: [{ id: 'topic', label: 'Topic: orders', x: 430, y: 14, w: 220, h: 316 }],
        steps: [
          {
            title: 'Pick a partition from the key',
            caption: 'Customer 42 places an order. The record’s key is `customer-42`. By default, Kafka hashes the key and takes the result modulo the number of partitions. This is the `hash mod N` idea from [Consistent Hashing](lesson:consistent-hashing). So the same key always lands in the same partition, as long as the partition count stays the same.',
            focus: ['producer'],
            inspect: [
              { label: 'Record', content: 'key:   "customer-42"\nvalue: { "type": "OrderPlaced", "orderId": 1001 }' },
              { label: 'Choosing a partition', content: 'hash("customer-42") % 3  =  1\n(hash value is illustrative)' },
            ],
          },
          {
            title: 'Appended to partition 1 at offset 7',
            caption: 'The record is added to the end of partition 1, which already held offsets 0 to 6. It gets offset 7. Nothing already in the log moves or changes.',
            focus: ['producer', 'p1'],
            activeEdges: ['pr-p1'],
            nodeState: { p1: { tone: 'ok', badge: 'offset 7' } },
            packets: [{ path: ['producer', 'p1'], label: 'customer-42', tone: 'event' }],
            inspect: [{ label: 'Partition 1', content: 'offset  key           value\n  5     customer-8    OrderPlaced 998\n  6     customer-15   OrderPlaced 999\n  7     customer-42   OrderPlaced 1001   <- new' }],
          },
          {
            title: 'Same key, same partition, next offset',
            caption: 'Customer 42 pays. That record also has key `customer-42`, so it also goes to partition 1 and gets offset 8, after the order. Every reader of partition 1 will see 7 before 8.',
            focus: ['producer', 'p1'],
            activeEdges: ['pr-p1'],
            nodeState: { p1: { tone: 'ok', badge: 'offset 8' } },
            packets: [{ path: ['producer', 'p1'], label: 'customer-42', tone: 'event' }],
            inspect: [{ label: 'Partition 1', content: 'offset  key           value\n  6     customer-15   OrderPlaced 999\n  7     customer-42   OrderPlaced 1001\n  8     customer-42   OrderPaid   1001   <- new' }],
          },
          {
            title: 'A different key can go elsewhere',
            caption: 'Customer 7’s order hashes to partition 0 and becomes offset 4 there. Partitions are written independently, so the three of them can be handled by different machines in parallel.',
            focus: ['producer', 'p0'],
            activeEdges: ['pr-p0'],
            nodeState: { p0: { tone: 'ok', badge: 'offset 4' }, p1: { badge: 'offset 8' } },
            packets: [{ path: ['producer', 'p0'], label: 'customer-7', tone: 'event' }],
            inspect: [{ label: 'Choosing a partition', content: 'hash("customer-7") % 3  =  0\n(hash value is illustrative)' }],
          },
          {
            title: 'Order exists only within a partition',
            caption: 'Within partition 1, offset 7 always comes before offset 8. Between partitions there is no defined order: a reader may see customer 7’s order before or after customer 42’s. If two events must stay in order, give them the same key.',
            focus: ['p0', 'p1', 'p2'],
            nodeState: { p0: { badge: 'next: 5' }, p1: { badge: 'next: 9' }, p2: { badge: 'next: 12' } },
          },
        ],
      },
    },
    { kind: 'heading', text: 'Consumer groups: sharing the work and reading independently' },
    {
      kind: 'text',
      text: 'Kafka combines both patterns from the start of this lesson with **consumer groups**. Every consumer belongs to a group, usually one group per service. Each partition is assigned to exactly one member of a group at a time, so the members split the work like competing consumers. Different groups read the same log completely independently, like separate subscriptions. For each partition, a group records the offset of the next record it will read. This is its **committed offset**.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Two consumer groups, then a third, reading the same topic',
        width: 800,
        height: 410,
        nodes: [logP0, logP1, email1, email2, analytics1, fraud1],
        edges: [
          { id: 'p0-e1', from: 'p0', to: 'email-1' },
          { id: 'p1-e2', from: 'p1', to: 'email-2' },
          { id: 'p1-e1', from: 'p1', to: 'email-1', hidden: true },
          { id: 'p0-an', from: 'p0', to: 'analytics-1' },
          { id: 'p1-an', from: 'p1', to: 'analytics-1' },
          { id: 'p0-fr', from: 'p0', to: 'fraud-1', hidden: true },
          { id: 'p1-fr', from: 'p1', to: 'fraud-1', hidden: true },
        ],
        steps: [
          {
            title: 'The topic has two partitions',
            caption: 'To keep the picture small, `orders` has two partitions here. Partition 0 holds offsets 0 to 5 and partition 1 holds offsets 0 to 8.',
            focus: ['p0', 'p1'],
            inspect: [{ label: 'Topic: orders', content: 'partition  first  last  log-end offset\n    0        0      5        6\n    1        0      8        9' }],
          },
          {
            title: 'Group "email" splits the partitions',
            caption: 'The email service runs two instances in group `email`. Kafka assigns partition 0 to email-1 and partition 1 to email-2. Each record is handled by one email instance only.',
            focus: ['p0', 'p1', 'email-1', 'email-2'],
            activeEdges: ['p0-e1', 'p1-e2'],
            nodeState: { 'email-1': { badge: 'owns P0' }, 'email-2': { badge: 'owns P1' } },
            inspect: [{ label: 'Group email: assignment', content: 'email-1  ->  partition 0\nemail-2  ->  partition 1' }],
          },
          {
            title: 'email-1 reads offset 5 and commits 6',
            caption: 'email-1 reads the record at offset 5, sends the receipt, then commits offset 6: "next time, start at 6". The record stays in the log.',
            focus: ['p0', 'email-1'],
            activeEdges: ['p0-e1'],
            nodeState: { 'email-1': { tone: 'ok', badge: 'committed 6' }, 'email-2': { badge: 'owns P1' } },
            packets: [{ path: ['p0', 'email-1'], label: 'offset 5', tone: 'event' }],
            inspect: [{ label: 'Committed offsets', content: 'GROUP   PARTITION  COMMITTED  LOG-END  LAG\nemail       0          6         6      0\nemail       1          9         9      0' }],
          },
          {
            title: 'Group "analytics" reads at its own pace',
            caption: 'Analytics has one instance, so it owns both partitions. It was restarted earlier and is behind: it is reading offset 2 of partition 0 and offset 3 of partition 1. Its **lag** is how many records it is behind the end of each partition: 4 + 6 = 10. Its position has no effect on the email group.',
            focus: ['p0', 'p1', 'analytics-1'],
            activeEdges: ['p0-an', 'p1-an'],
            nodeState: { 'analytics-1': { tone: 'warn', badge: 'lag 10' } },
            packets: [
              { path: ['p0', 'analytics-1'], label: 'offset 2', tone: 'event' },
              { path: ['p1', 'analytics-1'], label: 'offset 3', tone: 'event' },
            ],
            inspect: [{ label: 'Committed offsets', content: 'GROUP      PARTITION  COMMITTED  LOG-END  LAG\nemail          0          6         6      0\nemail          1          9         9      0\nanalytics      0          2         6      4\nanalytics      1          3         9      6' }],
          },
          {
            title: 'A new service replays history',
            caption: 'The fraud service starts in a new group with no committed offsets. It is configured to start from the earliest record, so it reads both partitions from offset 0. That means every order still within retention, including ones placed before the service existed.',
            show: ['fraud-1', 'p0-fr', 'p1-fr'],
            focus: ['p0', 'p1', 'fraud-1'],
            activeEdges: ['p0-fr', 'p1-fr'],
            nodeState: { 'fraud-1': { tone: 'busy', badge: 'replaying' } },
            packets: [
              { path: ['p0', 'fraud-1'], label: 'offset 0', tone: 'event' },
              { path: ['p1', 'fraud-1'], label: 'offset 0', tone: 'event' },
            ],
            inspect: [{ label: 'fraud-1 consumer config', content: 'group.id=fraud\nauto.offset.reset=earliest\n(no committed offsets yet, so start at 0)' }],
          },
          {
            title: 'A member fails and the group rebalances',
            caption: 'email-2 crashes. The group **rebalances**: partition 1 is reassigned to email-1. It resumes from the group’s committed offset for partition 1. Records that email-2 processed after its last commit will be read again.',
            show: ['p1-e1'],
            hide: ['p1-e2'],
            focus: ['p0', 'p1', 'email-1', 'email-2'],
            activeEdges: ['p0-e1', 'p1-e1'],
            nodeState: { 'email-2': { tone: 'error', badge: 'crashed' }, 'email-1': { tone: 'busy', badge: 'owns P0 + P1' } },
            inspect: [{ label: 'Group email: assignment', content: 'email-1  ->  partitions 0, 1\nemail-2  ->  (gone)\nP1 resumes from committed offset 9' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Two consequences follow from "one member per partition". First, **the number of partitions limits how many members of a group can work in parallel**. With 6 partitions, at most 6 members of one group do useful work. Second, ordering survives scaling. A partition is only read by one member at a time, so records with the same key are processed in order, even when the group has many members.',
    },
    {
      kind: 'think',
      question: 'Your topic has 6 partitions. To handle a busy period, you scale the consumer group from 6 instances to 10. What happens?',
      answer:
        'Only 6 of the 10 instances get a partition. The other 4 sit idle as standbys, and throughput does not improve. To use more consumers, you need more partitions. That is why teams often create topics with more partitions than they need today. Adding partitions later is possible in Kafka, but it changes which partition each key maps to. So per-key ordering can break around the change.',
    },
    { kind: 'heading', text: 'Choosing a partition key' },
    {
      kind: 'list',
      items: [
        '**Key by the thing whose events must stay in order.** For order events, the order id or customer id. All events for that entity then go to one partition, in order.',
        '**Watch for hot keys.** If one customer produces half of all events, their partition gets half of the load and one consumer has to keep up with it. A key with many evenly used values spreads load best.',
        '**No key means no per-entity order.** Records without a key are spread across partitions for balance, so two events about the same thing may be processed in either order.',
        '**Plan the partition count.** It limits how many consumers can work in parallel, and changing it later remaps keys.',
      ],
    },
    { kind: 'heading', text: 'Retention and replay' },
    {
      kind: 'text',
      text: 'Because the log keeps records for the whole retention period, a reader can go back. A new service can build its data from history instead of starting empty. And if a bug corrupted a consumer’s output, you can repair it.\n\nSay the analytics service counted every refund as a sale for two days. You fix the code and reset the `analytics` group’s offsets to just before the bug was deployed. Then you let it process those two days of records again.\n\nRetention can be set by time or by size. In Kafka, it can also use **log compaction**, which keeps only the latest record for each key.\n\nThe costs: you pay to store the log, and consumers must cope with seeing records again, both on replay and after a rebalance. That is the subject of the next lesson. Records are also usually small facts, not large files. Put big payloads in [object storage](lesson:object-storage) and send a reference.',
    },
    { kind: 'heading', text: 'Real systems' },
    {
      kind: 'table',
      caption: 'Features vary by version and configuration. This is the general shape of each.',
      columns: ['System', 'Model', 'Ordering', 'Replay'],
      rows: [
        ['Apache Kafka', 'Open-source distributed log. Topics split into partitions; consumer groups share partitions.', 'Within a partition', 'Yes: reset offsets to any point within retention'],
        ['Amazon Kinesis Data Streams', 'Managed stream on AWS. A stream is split into **shards**, its word for partitions. A partition key picks the shard.', 'Within a shard (by sequence number)', 'Yes, within retention: 24 hours by default, extendable up to 365 days'],
        ['Google Cloud Pub/Sub', 'Managed pub/sub. Topics and subscriptions. Each subscription gets every message, and subscribers acknowledge messages one by one.', 'Optional, per ordering key', 'Yes, by **seeking** (rewinding) a subscription to an earlier time or to a saved snapshot, when retention is configured'],
        ['Redis Streams', 'An append-only log data structure inside Redis, with consumer groups (`XREADGROUP`) and acknowledgements (`XACK`).', 'Within a stream', 'Yes: read from any entry ID still in the stream'],
      ],
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Kafka began at LinkedIn',
      text: 'LinkedIn [says](https://www.linkedin.com/blog/engineering/open-source/apache-kafka-trillion-messages) Kafka was originally developed in-house as a stream processing platform and was later open-sourced. In [Running Kafka At Scale](https://engineering.linkedin.com/kafka/running-kafka-scale) (March 2015), LinkedIn wrote that its Kafka ecosystem was sent over 800 billion messages per day, more than 175 terabytes. They were handled by over 1,100 Kafka servers (brokers) in more than 60 clusters. That is the kind of volume where splitting each topic into partitions spread over many machines stops being optional.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Redis Pub/Sub is not Redis Streams',
      text: 'Redis also has a separate, older **Pub/Sub** feature. It is fire-and-forget: a message is delivered only to subscribers connected at that moment and is not stored. That makes it useful for live notifications between servers, but not for events you cannot afford to lose. You will see it in [Real-Time Communication](lesson:real-time-communication).',
    },
  ],
  takeaways: [
    'A **work queue** gives each message to one consumer. **Pub/sub** gives every subscription its own copy (fan-out), so publishers do not need to know who is listening.',
    'An **event log** keeps records for a retention period. Readers track their own **offset** instead of deleting what they read, so many services can read the same data independently.',
    'A topic is split into **partitions**. Order is guaranteed only within a partition, so records that must stay in order need the same **key**.',
    'In a **consumer group**, each partition is read by exactly one member. The partition count limits how many members can work in parallel. Separate groups read independently.',
    'Retention enables **replay**: new services can read history and fixed consumers can reprocess, as long as they handle seeing records more than once.',
  ],
  explainIt:
    'When an order is placed, the order service publishes one OrderPlaced event to a topic. Every interested service gets its own copy, so adding a new consumer never touches the publisher. With an event log like Kafka, the topic is split into partitions. Records are appended with an offset and kept for a retention period, and each consumer group tracks its own offsets. Inside a group, each partition goes to one consumer. That gives parallelism up to the partition count and keeps records with the same key in order. Because the log is retained, a new service can replay history from the beginning.',
  references: [
    {
      title: 'Introduction',
      url: 'https://kafka.apache.org/44/getting-started/introduction/',
      source: 'Apache Kafka documentation',
      note: 'Kafka’s own short tour of events, topics, partitions, keys and retention.',
    },
    {
      title: 'Design',
      url: 'https://kafka.apache.org/44/design/design/',
      source: 'Apache Kafka documentation',
      note: 'Why Kafka is built as a log: consumer positions, delivery semantics and log compaction.',
    },
    {
      title: 'Running Kafka At Scale',
      url: 'https://engineering.linkedin.com/kafka/running-kafka-scale',
      source: 'LinkedIn Engineering',
      note: 'How the company that created Kafka was running it in 2015, and at what scale.',
    },
    {
      title: 'Fanout Amazon SNS notifications to Amazon SQS queues for asynchronous processing',
      url: 'https://docs.aws.amazon.com/sns/latest/dg/sns-sqs-as-subscriber.html',
      source: 'AWS documentation',
      note: 'The managed version of fan-out: one topic, one queue per consuming service.',
    },
  ],
});
