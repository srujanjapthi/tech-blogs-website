import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: the class diagram, built up ---------- */

const cBroker: DiagramNode = {
  id: 'broker',
  label: 'Broker',
  kind: 'class',
  x: 190,
  y: 104,
  members: [
    '- topics: Map<String, Topic>',
    '- subscriptions: List<Subscription>',
    '- batchSize: int',
    '---',
    '+ createTopic(name): Topic',
    '+ publish(topic, payload): Message',
    '+ subscribe(topic, name, subscriber): Subscription',
    '+ unsubscribe(subscription): void',
    '+ deliverAll(): void',
  ],
  info: '**Broker** is the class publishers and subscribers talk to. It owns the topics and the subscriptions, and `deliverAll` runs one delivery round, giving each subscription up to `batchSize` messages.',
};

const cTopic: DiagramNode = {
  id: 'topic',
  label: 'Topic',
  kind: 'class',
  x: 600,
  y: 95,
  members: ['- name: String', '- log: List<Message>', '---', '+ append(payload: String): Message', '+ read(fromOffset, maxCount): List<Message>', '+ getEndOffset(): long'],
  hidden: true,
  info: '**Topic** is the notice board: a named log that only grows. It gives each new message the next offset and never changes or reorders old ones.',
};

const cMessage: DiagramNode = {
  id: 'message',
  label: 'Message',
  kind: 'class',
  stereotype: 'record',
  x: 520,
  y: 315,
  members: ['- topic: String', '- offset: long', '- payload: String', '---', '+ id(): String'],
  hidden: true,
  info: '**Message** is one notice on the board. It never changes, and its offset is its position in the topic’s log, starting at 0.',
};

const cSub: DiagramNode = {
  id: 'sub',
  label: 'Subscription',
  kind: 'class',
  x: 190,
  y: 362,
  members: ['- name: String', '- topic: Topic', '- subscriber: Subscriber', '- nextOffset: long', '---', '+ deliverPending(maxCount: int): int', '+ seek(offset: long): void', '+ getLag(): long'],
  hidden: true,
  info: '**Subscription** is one reader’s bookmark in one topic. Its whole state is a single number, `nextOffset`: the offset of the next message to deliver.',
};

const cSubscriber: DiagramNode = {
  id: 'subscriber',
  label: 'Subscriber',
  kind: 'class',
  stereotype: 'interface',
  x: 700,
  y: 470,
  members: ['+ onMessage(message): void'],
  hidden: true,
  info: '**Subscriber** is the code that reacts to a message, such as sending a push notification. Returning normally means “handled”. Throwing means “deliver it again”.',
};

const cPushSender: DiagramNode = {
  id: 'pushsender',
  label: 'PushSender',
  kind: 'class',
  x: 700,
  y: 315,
  members: ['- sentIds: Set<String>', '---', '+ onMessage(message): void'],
  hidden: true,
  info: '**PushSender** is the demo’s subscriber. It sends a push for each notice and remembers the IDs it has sent, so a notice delivered twice buzzes phones only once.',
};

/* ---------- Diagram 2: publishing ---------- */

const pCode: DiagramNode = {
  id: 'code',
  label: 'Your code',
  sublabel: 'the publisher',
  kind: 'generic',
  x: 100,
  y: 200,
  info: 'The publisher: the admin screen in the society app, where Imran posts notices. It knows the topic name and nothing about who reads it.',
};

const pBroker: DiagramNode = {
  id: 'broker',
  label: 'broker: Broker',
  kind: 'object',
  x: 350,
  y: 200,
  w: 170,
  info: 'The broker object. It finds the topic by name and passes the payload on.',
};

const pTopic: DiagramNode = {
  id: 'topic',
  label: 'notices: Topic',
  kind: 'object',
  x: 640,
  y: 200,
  w: 170,
  info: 'The `notices` topic. Its log already holds offsets 0 and 1.',
};

const pPush: DiagramNode = {
  id: 'push',
  label: 'push: Subscription',
  kind: 'object',
  x: 400,
  y: 60,
  w: 200,
  info: 'The subscription that sends push notifications to residents’ phones. Publishing doesn’t touch it.',
};

const pLobby: DiagramNode = {
  id: 'lobby',
  label: 'lobby: Subscription',
  kind: 'object',
  x: 400,
  y: 345,
  w: 210,
  info: 'The subscription behind the screen in the lobby, next to the lift. Publishing doesn’t touch it either.',
};

/* ---------- Diagram 3: delivery, failure and redelivery ---------- */

const dBroker: DiagramNode = {
  id: 'broker',
  label: 'broker: Broker',
  kind: 'object',
  x: 110,
  y: 220,
  w: 170,
  info: 'The broker. Your code calls `deliverAll()` on it, in a loop or on a timer, and it asks each subscription in turn to deliver what is waiting.',
};

const dPush: DiagramNode = {
  id: 'push',
  label: 'push: Subscription',
  kind: 'object',
  x: 390,
  y: 100,
  w: 200,
  info: 'The push subscription. It reads from the topic at its own offset and hands each notice to the push sender.',
};

const dLobby: DiagramNode = {
  id: 'lobby',
  label: 'lobby: Subscription',
  kind: 'object',
  x: 390,
  y: 340,
  w: 210,
  info: 'The lobby screen’s subscription. Same topic, its own bookmark, its own pace.',
};

const dSender: DiagramNode = {
  id: 'sender',
  label: 'sender: PushSender',
  kind: 'object',
  x: 675,
  y: 100,
  w: 200,
  info: 'The subscriber behind the push subscription. It sends a push, then writes its delivery log. In this demo, the log write for offset 1 times out once.',
};

const dTopic: DiagramNode = {
  id: 'topic',
  label: 'notices: Topic',
  kind: 'object',
  x: 675,
  y: 340,
  w: 170,
  info: 'The `notices` topic with three notices, at offsets 0, 1 and 2.',
};

const NOTICE_0 = 'Water supply off on Sunday, 10 am to 2 pm';
const NOTICE_1 = 'Lift B under maintenance on Tuesday';
const NOTICE_2 = 'Maintenance of ₹2,500 due by the 10th';

/* ---------- Diagram 4: Kabir joins and replays ---------- */

const kCode: DiagramNode = {
  id: 'code',
  label: 'Your code',
  sublabel: 'Kabir’s app',
  kind: 'generic',
  x: 100,
  y: 200,
  w: 140,
  info: 'The code on Kabir’s side. It subscribes, checks the lag, seeks back and runs a delivery round, the same calls as the end of the demo.',
};

const kBroker: DiagramNode = {
  id: 'broker',
  label: 'broker: Broker',
  kind: 'object',
  x: 360,
  y: 80,
  w: 170,
  info: 'The same broker as before. It already holds the push and lobby subscriptions, both at offset 3.',
};

const kSub: DiagramNode = {
  id: 'kabir',
  label: 'kabir: Subscription',
  kind: 'object',
  x: 360,
  y: 300,
  w: 210,
  hidden: true,
  info: 'Kabir’s subscription: his own bookmark in the `notices` topic.',
};

const kTopic: DiagramNode = {
  id: 'topic',
  label: 'notices: Topic',
  kind: 'object',
  x: 660,
  y: 80,
  w: 170,
  info: 'The `notices` topic with its three notices, at offsets 0, 1 and 2. Nothing in it changes during this flow.',
};

const kFeed: DiagramNode = {
  id: 'feed',
  label: 'feed: Subscriber',
  kind: 'object',
  x: 660,
  y: 300,
  w: 180,
  hidden: true,
  info: 'Kabir’s subscriber: a lambda that prints each notice with its offset.',
};

/* ---------- Code ---------- */

const messageJava = `public record Message(String topic, long offset, String payload) {
    /** Unique across topics, so subscribers can recognize a message they have seen. */
    public String id() {
        return topic + "-" + offset;
    }
}`;

const messageTs = `class Message {
  readonly topic: string;
  readonly offset: number;
  readonly payload: string;

  constructor(topic: string, offset: number, payload: string) {
    this.topic = topic;
    this.offset = offset;
    this.payload = payload;
  }

  /** Unique across topics, so subscribers can recognize a message they have seen. */
  id(): string {
    return \`\${this.topic}-\${this.offset}\`;
  }
}`;

const topicJava = `import java.util.ArrayList;
import java.util.List;

public class Topic {
    private final String name;
    private final List<Message> log = new ArrayList<>();

    public Topic(String name) {
        this.name = name;
    }

    public String getName() {
        return name;
    }

    /** Appends a message and gives it the next offset. */
    public synchronized Message append(String payload) {
        Message message = new Message(name, log.size(), payload);
        log.add(message);
        return message;
    }

    /** Up to maxCount messages, in order, starting at fromOffset. */
    public synchronized List<Message> read(long fromOffset, int maxCount) {
        int from = (int) Math.min(fromOffset, log.size());
        int to = (int) Math.min(log.size(), from + (long) maxCount);
        return List.copyOf(log.subList(from, to));
    }

    /** The offset the next published message will get. */
    public synchronized long getEndOffset() {
        return log.size();
    }
}`;

const topicTs = `class Topic {
  private readonly name: string;
  private readonly log: Message[] = [];

  constructor(name: string) {
    this.name = name;
  }

  getName(): string {
    return this.name;
  }

  /** Appends a message and gives it the next offset. */
  append(payload: string): Message {
    const message = new Message(this.name, this.log.length, payload);
    this.log.push(message);
    return message;
  }

  /** Up to maxCount messages, in order, starting at fromOffset. */
  read(fromOffset: number, maxCount: number): Message[] {
    return this.log.slice(fromOffset, fromOffset + maxCount);
  }

  /** The offset the next published message will get. */
  getEndOffset(): number {
    return this.log.length;
  }
}`;

const subscriberJava = `@FunctionalInterface
public interface Subscriber {
    /** Handles one message. Throwing means "not handled": it will be delivered again. */
    void onMessage(Message message);
}`;

const subscriberTs = `interface Subscriber {
  /** Handles one message. Throwing means "not handled": it will be delivered again. */
  onMessage(message: Message): void;
}`;

const subscriptionJava = `public class Subscription {
    private final String name;
    private final Topic topic;
    private final Subscriber subscriber;
    private long nextOffset;

    Subscription(String name, Topic topic, Subscriber subscriber, long startOffset) {
        this.name = name;
        this.topic = topic;
        this.subscriber = subscriber;
        this.nextOffset = startOffset;
    }

    public String getName() {
        return name;
    }

    public synchronized long getNextOffset() {
        return nextOffset;
    }

    /** How many published messages this subscription has not handled yet. */
    public synchronized long getLag() {
        return topic.getEndOffset() - nextOffset;
    }

    /** Moves to another offset: back to replay history, or forward to skip it. */
    public synchronized void seek(long offset) {
        if (offset < 0 || offset > topic.getEndOffset()) {
            throw new IllegalArgumentException("offset out of range: " + offset);
        }
        nextOffset = offset;
    }

    /** Delivers waiting messages in order and stops at the first failure. */
    public synchronized int deliverPending(int maxCount) {
        int delivered = 0;
        for (Message message : topic.read(nextOffset, maxCount)) {
            try {
                subscriber.onMessage(message);
            } catch (RuntimeException e) {
                System.out.println("[" + name + "] failed at offset " + message.offset()
                        + " (" + e.getMessage() + "), will retry");
                break;
            }
            nextOffset = message.offset() + 1;
            delivered++;
        }
        return delivered;
    }
}`;

const subscriptionTs = `class Subscription {
  private readonly name: string;
  private readonly topic: Topic;
  private readonly subscriber: Subscriber;
  private nextOffset: number;

  constructor(name: string, topic: Topic, subscriber: Subscriber, startOffset: number) {
    this.name = name;
    this.topic = topic;
    this.subscriber = subscriber;
    this.nextOffset = startOffset;
  }

  getName(): string {
    return this.name;
  }

  getNextOffset(): number {
    return this.nextOffset;
  }

  /** How many published messages this subscription has not handled yet. */
  getLag(): number {
    return this.topic.getEndOffset() - this.nextOffset;
  }

  /** Moves to another offset: back to replay history, or forward to skip it. */
  seek(offset: number): void {
    if (!Number.isInteger(offset) || offset < 0 || offset > this.topic.getEndOffset()) {
      throw new RangeError(\`offset out of range: \${offset}\`);
    }
    this.nextOffset = offset;
  }

  /** Delivers waiting messages in order and stops at the first failure. */
  deliverPending(maxCount: number): number {
    let delivered = 0;
    for (const message of this.topic.read(this.nextOffset, maxCount)) {
      try {
        this.subscriber.onMessage(message);
      } catch (e) {
        console.log(\`[\${this.name}] failed at offset \${message.offset} (\${(e as Error).message}), will retry\`);
        break;
      }
      this.nextOffset = message.offset + 1;
      delivered++;
    }
    return delivered;
  }
}`;

const brokerJava = `import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.CopyOnWriteArrayList;

public class Broker {
    private final Map<String, Topic> topics = new HashMap<>();
    private final List<Subscription> subscriptions = new CopyOnWriteArrayList<>();
    private final int batchSize;

    public Broker(int batchSize) {
        if (batchSize <= 0) {
            throw new IllegalArgumentException("batch size must be positive: " + batchSize);
        }
        this.batchSize = batchSize;
    }

    public synchronized Topic createTopic(String name) {
        if (topics.containsKey(name)) {
            throw new IllegalArgumentException("topic already exists: " + name);
        }
        Topic topic = new Topic(name);
        topics.put(name, topic);
        return topic;
    }

    public Message publish(String topicName, String payload) {
        return topic(topicName).append(payload);
    }

    /** A new subscription starts at the end: it receives messages published from now on. */
    public Subscription subscribe(String topicName, String subscriptionName, Subscriber subscriber) {
        Topic topic = topic(topicName);
        Subscription subscription = new Subscription(subscriptionName, topic, subscriber, topic.getEndOffset());
        subscriptions.add(subscription);
        return subscription;
    }

    public void unsubscribe(Subscription subscription) {
        subscriptions.remove(subscription);
    }

    /** One delivery round: each subscription gets up to batchSize waiting messages. */
    public void deliverAll() {
        for (Subscription subscription : subscriptions) {
            subscription.deliverPending(batchSize);
        }
    }

    private synchronized Topic topic(String name) {
        Topic topic = topics.get(name);
        if (topic == null) {
            throw new IllegalArgumentException("no such topic: " + name);
        }
        return topic;
    }
}`;

const brokerTs = `class Broker {
  private readonly topics = new Map<string, Topic>();
  private readonly subscriptions: Subscription[] = [];
  private readonly batchSize: number;

  constructor(batchSize: number) {
    if (!Number.isInteger(batchSize) || batchSize <= 0) {
      throw new RangeError(\`batch size must be positive: \${batchSize}\`);
    }
    this.batchSize = batchSize;
  }

  createTopic(name: string): Topic {
    if (this.topics.has(name)) {
      throw new RangeError(\`topic already exists: \${name}\`);
    }
    const topic = new Topic(name);
    this.topics.set(name, topic);
    return topic;
  }

  publish(topicName: string, payload: string): Message {
    return this.topic(topicName).append(payload);
  }

  /** A new subscription starts at the end: it receives messages published from now on. */
  subscribe(topicName: string, subscriptionName: string, subscriber: Subscriber): Subscription {
    const topic = this.topic(topicName);
    const subscription = new Subscription(subscriptionName, topic, subscriber, topic.getEndOffset());
    this.subscriptions.push(subscription);
    return subscription;
  }

  unsubscribe(subscription: Subscription): void {
    const index = this.subscriptions.indexOf(subscription);
    if (index >= 0) {
      this.subscriptions.splice(index, 1);
    }
  }

  /** One delivery round: each subscription gets up to batchSize waiting messages. */
  deliverAll(): void {
    for (const subscription of [...this.subscriptions]) {
      subscription.deliverPending(this.batchSize);
    }
  }

  private topic(name: string): Topic {
    const topic = this.topics.get(name);
    if (topic === undefined) {
      throw new RangeError(\`no such topic: \${name}\`);
    }
    return topic;
  }
}`;

const senderJava = `import java.util.HashSet;
import java.util.Set;

public class PushSender implements Subscriber {
    private final Set<String> sentIds = new HashSet<>();
    private final long logTimeoutAtOffset;
    private boolean timedOut;

    /** For the demo: writing the delivery log for one offset times out once. */
    public PushSender(long logTimeoutAtOffset) {
        this.logTimeoutAtOffset = logTimeoutAtOffset;
    }

    @Override
    public void onMessage(Message message) {
        if (sentIds.contains(message.id())) {
            System.out.println("[push] " + message.id() + " already sent, not sending again");
        } else {
            System.out.println("[push] sent: " + message.payload());
            sentIds.add(message.id());
        }
        writeDeliveryLog(message);
    }

    private void writeDeliveryLog(Message message) {
        if (message.offset() == logTimeoutAtOffset && !timedOut) {
            timedOut = true;
            throw new IllegalStateException("delivery log timed out");
        }
    }
}`;

const senderTs = `class PushSender implements Subscriber {
  private readonly sentIds = new Set<string>();
  private readonly logTimeoutAtOffset: number;
  private timedOut = false;

  /** For the demo: writing the delivery log for one offset times out once. */
  constructor(logTimeoutAtOffset: number) {
    this.logTimeoutAtOffset = logTimeoutAtOffset;
  }

  onMessage(message: Message): void {
    if (this.sentIds.has(message.id())) {
      console.log(\`[push] \${message.id()} already sent, not sending again\`);
    } else {
      console.log(\`[push] sent: \${message.payload}\`);
      this.sentIds.add(message.id());
    }
    this.writeDeliveryLog(message);
  }

  private writeDeliveryLog(message: Message): void {
    if (message.offset === this.logTimeoutAtOffset && !this.timedOut) {
      this.timedOut = true;
      throw new Error('delivery log timed out');
    }
  }
}`;

const mainJava = `public class Main {
    public static void main(String[] args) {
        Broker broker = new Broker(10);
        broker.createTopic("notices");

        Subscription push = broker.subscribe("notices", "push", new PushSender(1));
        Subscription lobby = broker.subscribe("notices", "lobby",
                message -> System.out.println("[lobby] showing notice " + message.offset()));

        broker.publish("notices", "${NOTICE_0}");
        broker.publish("notices", "${NOTICE_1}");
        broker.publish("notices", "${NOTICE_2}");

        System.out.println("-- round 1");
        broker.deliverAll();
        System.out.println("push next=" + push.getNextOffset() + ", lobby next=" + lobby.getNextOffset());

        System.out.println("-- round 2");
        broker.deliverAll();
        System.out.println("push next=" + push.getNextOffset() + ", lobby next=" + lobby.getNextOffset());

        System.out.println("-- Kabir joins and scrolls back");
        Subscription kabir = broker.subscribe("notices", "kabir",
                message -> System.out.println("[kabir] " + message.offset() + " " + message.payload()));
        System.out.println("kabir lag=" + kabir.getLag());
        kabir.seek(0);
        System.out.println("kabir lag=" + kabir.getLag());
        broker.deliverAll();
    }
}`;

const mainTs = `const broker = new Broker(10);
broker.createTopic('notices');

const push = broker.subscribe('notices', 'push', new PushSender(1));
const lobby = broker.subscribe('notices', 'lobby', {
  onMessage: (message) => console.log(\`[lobby] showing notice \${message.offset}\`),
});

broker.publish('notices', '${NOTICE_0}');
broker.publish('notices', '${NOTICE_1}');
broker.publish('notices', '${NOTICE_2}');

console.log('-- round 1');
broker.deliverAll();
console.log(\`push next=\${push.getNextOffset()}, lobby next=\${lobby.getNextOffset()}\`);

console.log('-- round 2');
broker.deliverAll();
console.log(\`push next=\${push.getNextOffset()}, lobby next=\${lobby.getNextOffset()}\`);

console.log('-- Kabir joins and scrolls back');
const kabir = broker.subscribe('notices', 'kabir', {
  onMessage: (message) => console.log(\`[kabir] \${message.offset} \${message.payload}\`),
});
console.log(\`kabir lag=\${kabir.getLag()}\`);
kabir.seek(0);
console.log(\`kabir lag=\${kabir.getLag()}\`);
broker.deliverAll();`;

const demoOutput = `-- round 1
[push] sent: ${NOTICE_0}
[push] sent: ${NOTICE_1}
[push] failed at offset 1 (delivery log timed out), will retry
[lobby] showing notice 0
[lobby] showing notice 1
[lobby] showing notice 2
push next=1, lobby next=3
-- round 2
[push] notices-1 already sent, not sending again
[push] sent: ${NOTICE_2}
push next=3, lobby next=3
-- Kabir joins and scrolls back
kabir lag=0
kabir lag=3
[kabir] 0 ${NOTICE_0}
[kabir] 1 ${NOTICE_1}
[kabir] 2 ${NOTICE_2}`;

/** Appends the demo's real output as comments, so both language tabs show it. */
function withOutput(code: string): string {
  const comments = demoOutput
    .split('\n')
    .map((line) => `// ${line}`)
    .join('\n');
  return `${code}\n\n// Output:\n${comments}`;
}

const LOG_THREE = `0  "${NOTICE_0}"\n1  "${NOTICE_1}"\n2  "${NOTICE_2}"`;

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'It’s Friday evening in a 240-flat housing society in Pune. Imran, the society secretary, opens the society app and posts a notice: “Water supply off on Sunday, 10 am to 2 pm.” Within seconds, phones across the society buzz. The screen in the lobby, next to the lift, shows the notice. Lakshmi aunty opens the app only on Saturdays; she’ll see it then, under a “3 new” badge. And Kabir, who moves into B-204 next month, will be able to scroll back and read it too.\n\nOne notice, four kinds of readers, each reading at its own time.',
    },
    {
      kind: 'text',
      text: 'The first version of the notice service calls every reader itself: send the push notifications, update the lobby screen, write the archive. Then the push provider has a slow afternoon, and Imran’s Post button spins for a minute. Adding a WhatsApp message means editing the notice service again. And Kabir sees nothing posted before he joined, because nothing kept it.\n\nA **publish-subscribe** system (pub-sub) fixes all three. Imran’s app publishes one message to a topic called `notices` and gets on with its day. Every interested part subscribes to that topic and reads it at its own pace. In this project you build one inside a single process, with message order and failed deliveries handled correctly. [Pub/Sub and Event Streaming](lesson:system-design/pub-sub-and-event-streaming) shows the same idea across many machines.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'The notice board in the society app',
      text: 'Think about how the Notices section of a society app works for you as a resident. Every notice the secretary posts goes on one board, in order, and stays there. Nobody edits or reorders old notices.\n\nYour phone remembers where you stopped reading, the way a WhatsApp chat shows an “unread messages” line. If you’re busy for a week, nothing is lost: the line just sits further back, with a bigger number next to it. Your neighbor’s phone keeps its own line. And a new resident can scroll all the way back to the first notice.',
    },
    {
      kind: 'table',
      caption: 'Every part of the society board has a partner in the design.',
      columns: ['On the society board', 'In the pub-sub system'],
      rows: [
        ['The Notices board', 'A topic, `notices`'],
        ['Imran posting a notice', 'A publisher calling `publish`'],
        ['A notice’s place on the board: first, second, third', 'Its offset: 0, 1, 2'],
        ['Each phone’s “unread from here” line', 'A subscription’s `nextOffset`: its bookmark'],
        ['“3 new”', 'The subscription’s lag'],
        ['Reading whenever you like', 'Each subscription pulls from its own offset'],
        ['A new resident scrolling back to the start', '`seek(0)`: replay'],
      ],
    },
    {
      kind: 'text',
      text: '**One copy of every notice. One bookmark per reader.**',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Topic', meaning: 'A named stream of messages, such as `notices`. Publishers write to it; subscribers read from it.' },
        { term: 'Publisher', meaning: 'Code that sends a message to a topic. It doesn’t know who will receive it.' },
        { term: 'Subscriber', meaning: 'Code that receives every message on a topic and reacts to it.' },
        { term: 'Offset', meaning: 'A message’s position in its topic: 0 for the first, 1 for the second, and so on. It never changes.' },
        { term: 'At-least-once delivery', meaning: 'A promise that no message is lost. The price is that a message may sometimes arrive twice.' },
        { term: 'Idempotent', meaning: 'Safe to repeat. Handling the same message twice has the same effect as handling it once.' },
      ],
    },
    { kind: 'heading', text: 'Requirements' },
    {
      kind: 'list',
      items: [
        '`createTopic(name)` creates a topic. `publish(topic, payload)` adds a message to it.',
        '`subscribe(topic, name, subscriber)` registers a subscriber. Every subscription receives every message published after it subscribed.',
        '**Order:** each subscription receives a topic’s messages in the order they were published.',
        '**At-least-once:** a message counts as delivered only when the subscriber handles it without an error. Otherwise it is delivered again.',
        '**Isolation:** a subscriber that keeps failing must not hold back the others, and one with a huge backlog must not starve them.',
        '**Replay:** a subscription can move back to an earlier offset and receive old messages again.',
        '**Out of scope:** saving messages to disk, networking, deleting old messages, and splitting a topic across workers. The Extensions section shows where each would fit.',
      ],
    },
    {
      kind: 'table',
      caption: 'Clarifying questions an interviewer expects, with the answers this design uses.',
      columns: ['Question', 'Answer here'],
      rows: [
        ['Does the broker push messages, or do subscribers pull them?', 'Each subscription pulls from the topic at its own offset, during a delivery round the broker runs.'],
        ['Where does a new subscriber start?', 'At the end: it receives only new messages. It can `seek` back to replay history.'],
        ['Exactly once?', 'No. At-least-once, with subscribers made idempotent. The design decisions below explain why.'],
        ['What if one message always fails?', 'Here it is retried every round and blocks that subscription. The Extensions section adds a dead-letter topic.'],
        ['Are messages ever deleted?', 'Not in this version. Retention is an extension.'],
      ],
    },
    { kind: 'heading', text: 'Core entities' },
    {
      kind: 'table',
      columns: ['Class', 'Responsibility'],
      rows: [
        ['`Broker`', 'The entry point. Owns topics and subscriptions, routes `publish` to the right topic, and runs delivery rounds.'],
        ['`Topic`', 'A log of messages that only grows. Gives out offsets and serves reads from any offset.'],
        ['`Message`', 'One message that never changes: topic name, offset and payload.'],
        ['`Subscription`', 'One subscriber’s bookmark in one topic: the next offset to deliver. Delivers in order and stops at a failure.'],
        ['`Subscriber`', 'An interface for the code that handles a message.'],
        ['`PushSender`', 'A sample subscriber used in the demo. It sends push notifications and skips notices it has already sent.'],
      ],
    },
    {
      kind: 'text',
      text: 'The key decision hides in the `Topic` and `Subscription` rows. Messages are stored **once**, in the topic’s log. Each subscription keeps only a number: how far through that log it has got. Three subscribers don’t mean three copies of every notice, and a subscriber that falls behind simply has a smaller number.',
    },
    { kind: 'heading', text: 'Class diagram' },
    {
      kind: 'text',
      text: 'Here’s the structure, one class at a time. To keep the boxes narrow, some methods list parameter names without types. Topic names, subscription names and payloads are all `String`.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The pub-sub system, class by class',
        width: 800,
        height: 520,
        nodes: [cBroker, cTopic, cMessage, cSub, cSubscriber, cPushSender],
        edges: [
          { id: 'broker-topic', from: 'broker', to: 'topic', relation: 'composition', fromLabel: '1', toLabel: '*', hidden: true },
          { id: 'topic-message', from: 'topic', to: 'message', relation: 'composition', fromLabel: '1', toLabel: '*', hidden: true },
          { id: 'broker-sub', from: 'broker', to: 'sub', relation: 'composition', fromLabel: '1', toLabel: '*', hidden: true },
          { id: 'sub-topic', from: 'sub', to: 'topic', relation: 'association', fromLabel: '*', toLabel: '1', hidden: true },
          { id: 'sub-subscriber', from: 'sub', to: 'subscriber', relation: 'association', fromLabel: '*', toLabel: '1', hidden: true },
          { id: 'subscriber-message', from: 'subscriber', to: 'message', relation: 'dependency', hidden: true },
          { id: 'pushsender-subscriber', from: 'pushsender', to: 'subscriber', relation: 'implements', hidden: true },
        ],
        steps: [
          {
            title: 'The public API',
            caption: '`Broker` is the only class publishers and subscribers need to know. Imran’s app publishes through it, and every reader subscribes through it. `batchSize` caps how many messages one subscription gets in a round.',
            focus: ['broker'],
          },
          {
            title: 'Topics',
            caption: 'The broker creates and owns its topics. Composition, the filled diamond, says a topic belongs to exactly one broker.',
            show: ['topic', 'broker-topic'],
            focus: ['broker', 'topic'],
            activeEdges: ['broker-topic'],
          },
          {
            title: 'The log',
            caption: 'Each topic owns a list of messages, the log. New messages go on the end. Nothing in the log is ever changed or reordered, so a message’s offset is stable forever.',
            show: ['message', 'topic-message'],
            focus: ['topic', 'message'],
            activeEdges: ['topic-message'],
          },
          {
            title: 'Subscriptions',
            caption: 'The broker also owns the subscriptions it creates in `subscribe`. Each one has a name and a `nextOffset`: its bookmark.',
            show: ['sub', 'broker-sub'],
            focus: ['broker', 'sub'],
            activeEdges: ['broker-sub'],
          },
          {
            title: 'A subscription reads one topic',
            caption: 'A subscription points at the topic it reads. Many subscriptions can read one topic, each at its own offset. The topic has no line back: it doesn’t know who reads it.',
            show: ['sub-topic'],
            focus: ['sub', 'topic'],
            activeEdges: ['sub-topic'],
          },
          {
            title: 'The code that handles messages',
            caption: 'Each subscription holds one `Subscriber`, an interface with a single method, `onMessage`. The subscription decides *when* to deliver; the subscriber decides *what to do*.',
            show: ['subscriber', 'sub-subscriber'],
            focus: ['sub', 'subscriber'],
            activeEdges: ['sub-subscriber'],
          },
          {
            title: 'Subscribers only see messages',
            caption: 'The dashed arrow is a dependency: a `Subscriber` receives a `Message` as a parameter and keeps no reference to the topic or the broker.',
            show: ['subscriber-message'],
            focus: ['subscriber', 'message'],
            activeEdges: ['subscriber-message'],
          },
          {
            title: 'A subscriber that copes with repeats',
            caption: '`PushSender` implements `Subscriber`. It keeps the IDs of notices it has already pushed in `sentIds`, so if a notice comes again, nobody’s phone buzzes twice.',
            show: ['pushsender', 'pushsender-subscriber'],
            focus: ['pushsender', 'subscriber'],
            activeEdges: ['pushsender-subscriber'],
          },
          {
            title: 'Publishers and subscribers never meet',
            caption: 'Follow the lines: a publisher reaches the topic through the broker, and a subscriber is reached through its subscription. No class links a publisher to a subscriber.',
            focus: ['broker', 'topic', 'message', 'sub', 'subscriber', 'pushsender'],
            activeEdges: ['broker-topic', 'topic-message', 'broker-sub', 'sub-topic', 'sub-subscriber', 'subscriber-message', 'pushsender-subscriber'],
          },
        ],
      },
    },
    { kind: 'heading', text: 'Key flows' },
    {
      kind: 'text',
      text: 'Publishing is short on purpose. Watch what it doesn’t do.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Publishing a notice',
        width: 800,
        height: 400,
        nodes: [pCode, pBroker, pTopic, pPush, pLobby],
        edges: [
          { id: 'c-b', from: 'code', to: 'broker' },
          { id: 'b-t', from: 'broker', to: 'topic' },
        ],
        steps: [
          {
            title: 'Two notices so far',
            caption: 'The `notices` topic holds offsets 0 and 1. Both subscriptions have handled them, so each will next ask for offset 2.',
            focus: ['topic', 'push', 'lobby'],
            inspect: [
              { label: 'notices log', content: `0  "${NOTICE_0}"\n1  "${NOTICE_1}"`, language: 'text' },
              { label: 'Subscriptions', content: 'push   nextOffset = 2\nlobby  nextOffset = 2', language: 'text' },
            ],
          },
          {
            title: 'Imran posts a notice',
            caption: 'Imran posts the maintenance reminder. His app calls `publish("notices", "Maintenance of ₹2,500 due by the 10th")`. It names a topic, not a reader.',
            focus: ['code', 'broker'],
            activeEdges: ['c-b'],
            packets: [{ path: ['code', 'broker'], label: 'publish(...)' }],
          },
          {
            title: 'The broker finds the topic',
            caption: 'The broker looks up `notices` by name and calls `append` on it.',
            focus: ['broker', 'topic'],
            activeEdges: ['b-t'],
            packets: [{ path: ['broker', 'topic'], label: 'append(...)', tone: 'data' }],
          },
          {
            title: 'The topic gives it the next offset',
            caption: 'The log has two messages, so the new one gets offset 2 and goes on the end. In Java, `append` is `synchronized`, so two publishers can never get the same offset.',
            focus: ['topic'],
            nodeState: { topic: { tone: 'ok', badge: 'offset 2' } },
            inspect: [{ label: 'notices log', content: LOG_THREE, language: 'text' }],
          },
          {
            title: 'The message comes back',
            caption: 'Imran’s app gets the stored `Message`, with its offset, and his Post button stops spinning. Publishing took two short calls, however many subscribers there are.',
            focus: ['code', 'broker', 'topic'],
            activeEdges: ['c-b', 'b-t'],
            packets: [{ path: ['topic', 'broker', 'code'], label: 'Message(2)', tone: 'response' }],
          },
          {
            title: 'No subscriber was called',
            caption: 'Nothing has happened to the subscriptions yet. Each now has a lag of 1, like a “1 new” badge. They will pull the notice in the next delivery round, at their own pace.',
            focus: ['push', 'lobby'],
            nodeState: { push: { badge: 'lag 1' }, lobby: { badge: 'lag 1' } },
            inspect: [{ label: 'Subscriptions', content: 'push   nextOffset = 2   lag = 1\nlobby  nextOffset = 2   lag = 1', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**Publishing is writing on the board. Delivering is someone else’s job.**\n\nDelivery is where the guarantees live. The demo below starts with all three notices on the board and two fresh subscriptions, both at offset 0. The push sender does two things for each notice: it sends the push to residents’ phones, then writes a line in its delivery log, so the committee can see who was told. For offset 1, writing the log times out once.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Delivery, a failure, and redelivery',
        width: 800,
        height: 420,
        nodes: [dBroker, dPush, dLobby, dSender, dTopic],
        edges: [
          { id: 'b-p', from: 'broker', to: 'push' },
          { id: 'b-l', from: 'broker', to: 'lobby' },
          { id: 'p-s', from: 'push', to: 'sender' },
          { id: 'p-t', from: 'push', to: 'topic' },
          { id: 'l-t', from: 'lobby', to: 'topic' },
        ],
        steps: [
          {
            title: 'Three notices waiting',
            caption: 'Both subscriptions start at offset 0, so each has three notices to handle.',
            focus: ['topic', 'push', 'lobby'],
            nodeState: { push: { badge: 'next = 0' }, lobby: { badge: 'next = 0' } },
            inspect: [
              { label: 'notices log', content: LOG_THREE, language: 'text' },
              { label: 'Subscriptions', content: 'push   nextOffset = 0\nlobby  nextOffset = 0', language: 'text' },
            ],
          },
          {
            title: 'Round 1 starts with push',
            caption: 'Your code calls `deliverAll()`. The broker asks the push subscription to deliver up to 10 waiting messages.',
            focus: ['broker', 'push'],
            activeEdges: ['b-p'],
            packets: [{ path: ['broker', 'push'], label: 'deliverPending(10)' }],
          },
          {
            title: 'Read from its own bookmark',
            caption: 'The subscription reads from the topic starting at its `nextOffset`, 0, and gets all three notices in order.',
            focus: ['push', 'topic'],
            activeEdges: ['p-t'],
            packets: [
              { path: ['push', 'topic'], label: 'read(0, 10)', tone: 'data' },
              { path: ['topic', 'push'], label: '3 messages', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Offset 0 is handled',
            caption: 'The sender pushes the water notice to every phone, writes its log, and returns normally. Only now does the subscription move `nextOffset` to 1. Moving the bookmark is the acknowledgment.',
            focus: ['push', 'sender'],
            activeEdges: ['p-s'],
            packets: [
              { path: ['push', 'sender'], label: 'onMessage(0)', tone: 'event' },
              { path: ['sender', 'push'], label: 'ok', tone: 'response', delay: 1 },
            ],
            nodeState: { push: { tone: 'ok', badge: 'next = 1' } },
            inspect: [{ label: 'Console', content: `[push] sent: ${NOTICE_0}`, language: 'text' }],
          },
          {
            title: 'Offset 1 fails after the push went out',
            caption: 'The sender pushes the lift notice, then the delivery log times out and it throws. The phones have already buzzed, but the subscription can’t know that.',
            focus: ['push', 'sender'],
            activeEdges: ['p-s'],
            packets: [
              { path: ['push', 'sender'], label: 'onMessage(1)', tone: 'event' },
              { path: ['sender', 'push'], label: 'exception', tone: 'error', delay: 1 },
            ],
            nodeState: { sender: { tone: 'error', badge: 'timed out' }, push: { badge: 'next = 1' } },
            inspect: [{ label: 'Console', content: `[push] sent: ${NOTICE_1}\n[push] failed at offset 1 (delivery log timed out), will retry`, language: 'text' }],
          },
          {
            title: 'Stop, and keep the bookmark',
            caption: 'The subscription stops at the failure. `nextOffset` stays 1, and offset 2 isn’t delivered yet. Skipping ahead would break the order; moving the bookmark would lose notice 1. `deliverPending` returns 1: one notice delivered.',
            focus: ['broker', 'push'],
            activeEdges: ['b-p'],
            packets: [{ path: ['push', 'broker'], label: '1', tone: 'response' }],
            nodeState: { push: { tone: 'warn', badge: 'next = 1' } },
          },
          {
            title: 'The lobby screen reads its own way',
            caption: 'The broker moves on to the lobby subscription. It reads from its own bookmark, 0, and gets the same three notices. The push failure didn’t touch it.',
            focus: ['broker', 'lobby', 'topic'],
            activeEdges: ['b-l', 'l-t'],
            packets: [
              { path: ['broker', 'lobby'], label: 'deliverPending(10)' },
              { path: ['lobby', 'topic'], label: 'read(0, 10)', tone: 'data', delay: 1 },
              { path: ['topic', 'lobby'], label: '3 messages', tone: 'response', delay: 2 },
            ],
            nodeState: { push: { tone: 'warn', badge: 'next = 1' }, lobby: { badge: 'next = 0' } },
          },
          {
            title: 'The lobby screen isn’t held back',
            caption: 'The lobby’s subscriber, the screen next to the lift, shows notices 0, 1 and 2. Each one succeeds, so the bookmark moves to 3, and `deliverPending` returns 3. Round 1 is over.',
            focus: ['broker', 'lobby'],
            activeEdges: ['b-l'],
            packets: [{ path: ['lobby', 'broker'], label: '3', tone: 'response' }],
            nodeState: { push: { tone: 'warn', badge: 'next = 1' }, lobby: { tone: 'ok', badge: 'next = 3' } },
            inspect: [{ label: 'Console', content: '[lobby] showing notice 0\n[lobby] showing notice 1\n[lobby] showing notice 2\npush next=1, lobby next=3', language: 'text' }],
          },
          {
            title: 'Round 2 reads from 1',
            caption: 'Your code calls `deliverAll()` again. The push subscription reads from its bookmark, 1, and gets notices 1 and 2.',
            focus: ['broker', 'push', 'topic'],
            activeEdges: ['b-p', 'p-t'],
            packets: [
              { path: ['broker', 'push'], label: 'deliverPending(10)' },
              { path: ['push', 'topic'], label: 'read(1, 10)', tone: 'data', delay: 1 },
              { path: ['topic', 'push'], label: '2 messages', tone: 'response', delay: 2 },
            ],
            nodeState: { push: { badge: 'next = 1' }, lobby: { tone: 'ok', badge: 'next = 3' } },
          },
          {
            title: 'Offset 1 again, spotted as a repeat',
            caption: 'Notice 1 arrives a second time. That is at-least-once delivery: nothing was lost, and one message came twice. The sender remembers it already sent `notices-1`, so no phone buzzes again. Its log write works this time, and it returns normally.',
            focus: ['push', 'sender'],
            activeEdges: ['p-s'],
            packets: [
              { path: ['push', 'sender'], label: 'onMessage(1)', tone: 'event' },
              { path: ['sender', 'push'], label: 'ok', tone: 'response', delay: 1 },
            ],
            nodeState: { sender: { tone: 'ok', badge: 'skipped dup' }, push: { tone: 'ok', badge: 'next = 2' } },
            inspect: [{ label: 'Console', content: '[push] notices-1 already sent, not sending again', language: 'text' }],
          },
          {
            title: 'Offset 2 goes out',
            caption: 'The maintenance notice is new, so the sender pushes it, writes its log and returns normally. The bookmark moves to 3.',
            focus: ['push', 'sender'],
            activeEdges: ['p-s'],
            packets: [
              { path: ['push', 'sender'], label: 'onMessage(2)', tone: 'event' },
              { path: ['sender', 'push'], label: 'ok', tone: 'response', delay: 1 },
            ],
            nodeState: { push: { tone: 'ok', badge: 'next = 3' } },
            inspect: [{ label: 'Console', content: `[push] sent: ${NOTICE_2}`, language: 'text' }],
          },
          {
            title: 'Caught up, in order',
            caption: '`deliverPending` returns 2. The lobby is already at 3, so its turn finds nothing new. Every notice was handled, every phone buzzed once per notice, and the maintenance notice went out only after the lift notice.',
            focus: ['broker', 'push', 'lobby'],
            activeEdges: ['b-p'],
            packets: [{ path: ['push', 'broker'], label: '2', tone: 'response' }],
            nodeState: { push: { tone: 'ok', badge: 'next = 3' }, lobby: { tone: 'ok', badge: 'next = 3' } },
            inspect: [{ label: 'Console', content: 'push next=3, lobby next=3', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'think',
      question: 'What would change if `deliverPending` moved `nextOffset` forward *before* calling `onMessage`?',
      answer: 'Delivery would become at-most-once. When the log write failed, the bookmark would already point past notice 1, so it would never be delivered again. Here the push had gone out, so residents wouldn’t notice. But if the failure had come *before* the push, nobody would ever hear that Lift B is under maintenance. Saving the position after the work gives at-least-once; saving it before gives at-most-once. Neither alone gives exactly-once.',
    },
    {
      kind: 'text',
      text: 'One more flow: replay. Next month, Kabir moves into B-204. A new subscription starts at the end of the log, so the notices posted before he arrived are invisible to him until he scrolls back.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Kabir joins and scrolls back',
        width: 800,
        height: 400,
        nodes: [kCode, kBroker, kSub, kTopic, kFeed],
        edges: [
          { id: 'c-b', from: 'code', to: 'broker' },
          { id: 'b-t', from: 'broker', to: 'topic' },
          { id: 'b-k', from: 'broker', to: 'kabir', hidden: true },
          { id: 'c-k', from: 'code', to: 'kabir', hidden: true },
          { id: 'k-t', from: 'kabir', to: 'topic', hidden: true },
          { id: 'k-f', from: 'kabir', to: 'feed', hidden: true },
        ],
        steps: [
          {
            title: 'Kabir moves in',
            caption: 'After round 2, push and lobby are both at 3. Kabir’s app subscribes to `notices` with a subscriber that prints each notice it receives.',
            focus: ['code', 'broker'],
            activeEdges: ['c-b'],
            packets: [{ path: ['code', 'broker'], label: 'subscribe(...)' }],
            inspect: [
              { label: 'notices log', content: LOG_THREE, language: 'text' },
              { label: 'Subscriptions', content: 'push   nextOffset = 3\nlobby  nextOffset = 3', language: 'text' },
            ],
          },
          {
            title: 'A new subscription starts at the end',
            caption: '`subscribe` asks the topic for its end offset: 3, the offset the next notice will get.',
            focus: ['broker', 'topic'],
            activeEdges: ['b-t'],
            packets: [
              { path: ['broker', 'topic'], label: 'getEndOffset()' },
              { path: ['topic', 'broker'], label: '3', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Kabir’s bookmark is created at 3',
            caption: 'The broker creates the subscription with `nextOffset` = 3, adds it to its list after push and lobby, and returns it. It points at the topic and at Kabir’s subscriber.',
            show: ['kabir', 'feed', 'b-k', 'k-t', 'k-f'],
            focus: ['code', 'broker', 'kabir', 'feed'],
            activeEdges: ['b-k', 'c-b'],
            packets: [{ path: ['broker', 'code'], label: 'Subscription', tone: 'response' }],
            nodeState: { kabir: { badge: 'next = 3' } },
          },
          {
            title: 'Lag 0: nothing to read',
            caption: 'Lag is the end offset minus `nextOffset`: 3 − 3 = 0. Every notice was posted before Kabir joined, so a delivery round now would give him none of them.',
            show: ['c-k'],
            focus: ['code', 'kabir'],
            activeEdges: ['c-k'],
            packets: [
              { path: ['code', 'kabir'], label: 'getLag()' },
              { path: ['kabir', 'code'], label: '0', tone: 'response', delay: 1 },
            ],
            nodeState: { kabir: { badge: 'next = 3' } },
            inspect: [{ label: 'Console', content: 'kabir lag=0', language: 'text' }],
          },
          {
            title: 'Scroll back to the start',
            caption: '`seek(0)` checks that 0 lies between 0 and the end offset, 3, and moves the bookmark. Nothing is copied: replay is just a smaller number. Asked again, `getLag()` now says 3, the “3 new” badge.',
            focus: ['code', 'kabir'],
            activeEdges: ['c-k'],
            packets: [{ path: ['code', 'kabir'], label: 'seek(0)' }],
            nodeState: { kabir: { tone: 'warn', badge: 'next = 0' } },
            inspect: [{ label: 'Console', content: 'kabir lag=3', language: 'text' }],
          },
          {
            title: 'The next round reaches Kabir',
            caption: 'Your code calls `deliverAll()`. Push and lobby are at the end, so their turns find nothing. Then the broker reaches Kabir’s subscription, the last one in its list.',
            focus: ['code', 'broker', 'kabir'],
            activeEdges: ['c-b', 'b-k'],
            packets: [
              { path: ['code', 'broker'], label: 'deliverAll()' },
              { path: ['broker', 'kabir'], label: 'deliverPending(10)', delay: 1 },
            ],
            nodeState: { kabir: { tone: 'warn', badge: 'next = 0' } },
          },
          {
            title: 'Read from offset 0',
            caption: 'Kabir’s subscription reads from its bookmark, 0, and gets all three notices, the same copies the other readers saw.',
            focus: ['kabir', 'topic'],
            activeEdges: ['k-t'],
            packets: [
              { path: ['kabir', 'topic'], label: 'read(0, 10)', tone: 'data' },
              { path: ['topic', 'kabir'], label: '3 messages', tone: 'response', delay: 1 },
            ],
            nodeState: { kabir: { tone: 'warn', badge: 'next = 0' } },
          },
          {
            title: 'Every notice, oldest first',
            caption: 'The subscription hands the notices to Kabir’s subscriber one by one, in order. Each call returns normally, so the bookmark moves past each one, ending at 3.',
            focus: ['kabir', 'feed'],
            activeEdges: ['k-f'],
            packets: [
              { path: ['kabir', 'feed'], label: 'onMessage(0)', tone: 'event' },
              { path: ['kabir', 'feed'], label: 'onMessage(1)', tone: 'event', delay: 1 },
              { path: ['kabir', 'feed'], label: 'onMessage(2)', tone: 'event', delay: 2 },
            ],
            nodeState: { kabir: { tone: 'ok', badge: 'next = 3' } },
            inspect: [{ label: 'Console', content: `[kabir] 0 ${NOTICE_0}\n[kabir] 1 ${NOTICE_1}\n[kabir] 2 ${NOTICE_2}`, language: 'text' }],
          },
          {
            title: 'Kabir is caught up',
            caption: '`deliverPending` returns 3, and the round is over, so `deliverAll` returns too. Kabir has read the whole board, yet the topic still holds one copy of each notice. Replay cost one number.',
            focus: ['code', 'broker', 'kabir', 'topic'],
            activeEdges: ['b-k', 'c-b'],
            packets: [
              { path: ['kabir', 'broker'], label: '3', tone: 'response' },
              { path: ['broker', 'code'], label: 'return', tone: 'response', delay: 1 },
            ],
            nodeState: { kabir: { tone: 'ok', badge: 'next = 3' } },
          },
        ],
      },
    },
    { kind: 'heading', text: 'The code' },
    {
      kind: 'text',
      text: 'The classes come in dependency order. `Message` is a Java record: immutable, with accessors `topic()`, `offset()` and `payload()`. TypeScript uses a class with `readonly` public fields. The `id()` method joins topic and offset, as in `notices-1`. That is unique, because offsets never repeat within a topic.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Message.java',
      caption: 'One published message.',
      code: messageJava,
      alternatives: [{ language: 'ts', filename: 'message.ts', code: messageTs }],
    },
    {
      kind: 'text',
      text: 'Next, the board. `Topic` is a list that only grows. `append` uses the current size as the new offset, so offsets start at 0 and have no gaps. `read` returns a copy of a slice, so a caller can never change the log.\n\nIn Java, the three methods are `synchronized`. Many publisher threads may append at once, and without the lock two of them could read the same size and claim the same offset. TypeScript runs this code on one thread, so it needs no lock.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Topic.java',
      caption: 'A log of messages that only grows.',
      code: topicJava,
      alternatives: [{ language: 'ts', filename: 'topic.ts', code: topicTs }],
    },
    {
      kind: 'text',
      text: '`Subscriber` is the contract for handling a message. Its rule is simple: return normally when the message is handled, and throw when it isn’t. In Java it is a functional interface, so a lambda can be a subscriber; TypeScript accepts any object with an `onMessage` method.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Subscriber.java',
      caption: 'The code that reacts to a message.',
      code: subscriberJava,
      alternatives: [{ language: 'ts', filename: 'subscriber.ts', code: subscriberTs }],
    },
    {
      kind: 'text',
      text: 'Now the bookmark. `Subscription` is where order and at-least-once delivery are enforced, in `deliverPending`. Read its loop slowly. It hands each message to the subscriber. Only if that returns normally does it move `nextOffset` past the message. On the first exception it stops, leaving `nextOffset` on the failed message.\n\n`getLag()` is the “3 new” badge: how far behind the subscription is. A lag that keeps growing means the subscriber is too slow, or stuck. The Java constructor is package-private, so only the broker creates subscriptions.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Subscription.java',
      caption: 'One subscriber’s bookmark in one topic.',
      code: subscriptionJava,
      alternatives: [{ language: 'ts', filename: 'subscription.ts', code: subscriptionTs }],
    },
    {
      kind: 'text',
      text: 'The broker ties it together. `subscribe` starts a new subscription at the topic’s end offset, so it receives only messages published from now on. `deliverAll` runs one round: every subscription gets up to `batchSize` waiting messages. The batch limit stops one subscription with a huge backlog from hogging a whole round.\n\nIn Java, the subscriptions list is a `CopyOnWriteArrayList`. Every change makes a fresh copy of the list’s array, so `deliverAll` can loop over it while another thread subscribes. The TypeScript version loops over a copy for the same reason: a subscriber could subscribe or unsubscribe during delivery.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Broker.java',
      caption: 'Topics, subscriptions and delivery rounds.',
      code: brokerJava,
      alternatives: [{ language: 'ts', filename: 'broker.ts', code: brokerTs }],
    },
    {
      kind: 'text',
      text: '`PushSender` is the demo’s subscriber, and it shows the other half of at-least-once delivery: the subscriber must cope with duplicates. It remembers the IDs of notices it has already pushed and skips the push on a repeat. The constructor argument exists only to make the demo’s timeout happen at a known offset.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'PushSender.java',
      caption: 'An idempotent subscriber: a redelivered notice never buzzes a phone twice.',
      code: senderJava,
      alternatives: [{ language: 'ts', filename: 'pushSender.ts', code: senderTs }],
    },
    {
      kind: 'text',
      text: 'The demo runs both flows from the diagrams: the delivery rounds with the failed log write, then Kabir joining and seeking back to 0.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Main.java',
      caption: 'Fan-out, a failure, redelivery and replay. The output is at the bottom, the same in both languages.',
      code: withOutput(mainJava),
      alternatives: [{ language: 'ts', filename: 'main.ts', code: withOutput(mainTs) }],
    },
    {
      kind: 'text',
      text: '**What just happened.** Three notices were stored once, and three readers went through them at their own pace. In round 1 the push stopped at notice 1 with its bookmark still on 1, while the lobby screen read all three. In round 2 the push saw notice 1 again, recognized it, and didn’t buzz anyone twice. Kabir’s lag was 0 when he joined, 3 after `seek(0)`, and then he read the board from the top.\n\nThe `sentIds` set lives in memory, which is enough for a demo. A real push service would store the IDs in a database, ideally in the same transaction as its delivery log, so the record and the work can’t get out of step.',
    },
    { kind: 'heading', text: 'Design decisions' },
    {
      kind: 'table',
      columns: ['Decision', 'Pattern or technique', 'Why'],
      rows: [
        ['Store messages once, in a log; each subscription keeps an offset', 'Log-based messaging', 'No copy per subscriber. Replay is just moving a number. A subscriber that falls behind just has a smaller number.'],
        ['Subscriptions pull from their own offset', 'Pull model', 'Each subscriber goes at its own speed; a slow one falls behind instead of being flooded.'],
        ['Move the offset only after the subscriber returns', 'Acknowledge after processing', 'Gives at-least-once delivery: a failure means the message comes again.'],
        ['Stop at the first failure', 'Ordered, per-subscription delivery', 'Keeps order within a topic. The cost is that one bad message blocks that subscription.'],
        ['`Subscriber` interface', 'Close to [Observer](lesson:observer)', 'Any class or lambda can subscribe; the broker never names concrete subscribers.'],
        ['Subscribers handle duplicates', 'Idempotent consumer', 'Duplicates can’t be ruled out, so the subscriber makes them harmless.'],
      ],
    },
    {
      kind: 'callout',
      tone: 'real-world',
      text: 'Apache Kafka is built on the same ideas. Its design documentation says a consumer’s position in each partition "is just a single integer, the offset of the next message to consume". It explains that Kafka consumers pull, and that "A pull-based system has the nicer property that the consumer simply falls behind and catches up when it can". It also describes at-least-once delivery exactly as above: read the messages, process them, then save the position, so a crash in between means some messages are processed again ([Kafka documentation: Design](https://kafka.apache.org/42/design/design/)).',
    },
    {
      kind: 'text',
      text: 'Pub-sub looks like the Observer pattern, and the two are related. Think of a railway station announcement: “The Chennai Express will arrive on platform 3.” Whoever is on the platform hears it, right then. Arrive five minutes later and it’s gone. That’s Observer: the subject calls its listeners at the moment of the change. The society board is pub-sub: the notice stays, and each reader picks it up when ready.',
    },
    {
      kind: 'table',
      columns: ['', 'Observer', 'This pub-sub system'],
      rows: [
        ['Who holds the listener list?', 'The subject itself', 'The broker; the topic knows no one'],
        ['When do listeners run?', 'Inside the subject’s method, before it returns', 'Later, in a delivery round, at each subscriber’s pace'],
        ['Can a listener receive old events?', 'No', 'Yes, by seeking back in the log'],
        ['What happens when a listener fails?', 'The error reaches the subject, unless it catches it', 'The message is retried for that subscriber only'],
      ],
    },
    {
      kind: 'text',
      text: '**An announcement is heard once, by whoever is there. A notice waits for every reader.**\n\nOne alternative design gives every subscriber its own queue and copies each published message into all of them. It is simple and common, and each queue can delete messages as they are handled. It can’t replay history, though, and memory grows with the number of subscribers. The log design suits many subscribers and replay; per-subscriber queues suit work that should disappear once done.',
    },
    { kind: 'heading', text: 'Concurrency and edge cases' },
    {
      kind: 'list',
      items: [
        '**Offsets must be unique.** `Topic.append` reads the size and adds in one `synchronized` step. Two threads doing it at once without the lock is a check-then-act race (see [Concurrency Basics](lesson:concurrency-basics)).',
        '**One delivery at a time per subscription.** `deliverPending` is `synchronized`. If two threads delivered for the same subscription at once, both could read offset 5, and message 5 would be handled twice in parallel and possibly out of order.',
        '**Different subscriptions can run in parallel.** Order matters only within a subscription. In this version one thread runs every round, so a push provider that takes 2 seconds per notice holds up every subscription after it in the round. A broker can hand each subscription to a thread pool, as in [Concurrency Patterns](lesson:concurrency-patterns), so a slow push service never delays the lobby screen.',
        '**No lock cycle.** A delivering thread holds a subscription’s lock and then briefly takes the topic’s lock to read. Publishing takes only the topic’s lock. Locks are always taken in the order subscription, then topic, so they can’t deadlock (see [Locks, Semaphores and Deadlocks](lesson:locks-and-synchronization)).',
      ],
    },
    {
      kind: 'table',
      caption: 'Edge cases and how the design handles them.',
      columns: ['Case', 'Behavior'],
      rows: [
        ['Publish to a topic that doesn’t exist', '`IllegalArgumentException` (`RangeError` in TypeScript). Some systems create topics on first use instead; that hides typos.'],
        ['Creating a topic twice', 'Rejected, so two parts of the code can’t silently share or replace a topic.'],
        ['A message that always fails (a poison message)', 'Retried every round, blocking that subscription forever. The Extensions section fixes this with a retry limit and a dead-letter topic.'],
        ['`seek` past the end, or below 0', 'Rejected. Seeking exactly to the end is allowed: it means “skip everything so far”.'],
        ['A subscriber that unsubscribes during delivery', 'Safe. The round loops over a snapshot of the list.'],
        ['A subscriber that is slow but healthy', 'Its lag grows, and watching lag is how you notice. With one delivery thread it also slows every round for the others, which a thread per subscription fixes.'],
      ],
    },
    {
      kind: 'think',
      question: 'An interviewer says: “Make it exactly-once.” What do you answer?',
      answer: 'In general the broker can’t do it alone. The problem is the moment between doing the work and recording that it was done: a crash there forces a choice between losing the message and repeating it. Two practical answers exist. Make the subscriber idempotent, as `PushSender` does, so a repeat has no extra effect. Or store the subscriber’s offset in the same place, and the same transaction, as the result of its work, so both are saved or neither is. Kafka’s documentation describes the second approach for writing to external systems.',
    },
    { kind: 'heading', text: 'Extensions' },
    {
      kind: 'list',
      items: [
        '**Partitions and consumer groups.** One subscription is handled one message at a time, which limits throughput. Split a topic into partitions, each its own log, and send messages with the same key (such as a flat number) to the same partition. Several workers can then share a subscription, one partition each. Order then holds per partition, not per topic.',
        '**Retry limit and dead-letter topic.** Count failed attempts per message. After, say, five failures, publish the message to a separate `notices.dead-letter` topic for a person to inspect, and move on. This trades strict order for progress.',
        '**Retention.** The log grows forever. Delete messages older than a set age, or below the smallest `nextOffset` of all subscriptions. Keep offsets stable by remembering the offset of the first message still stored.',
        '**Waiting instead of rounds.** Instead of your code calling `deliverAll` on a timer, let each subscription block until new messages arrive, then deliver at once. Kafka calls this a long poll. The [Task Scheduler](lesson:project-task-scheduler) project shows the wait-and-wake technique.',
      ],
    },
    {
      kind: 'callout',
      tone: 'real-world',
      text: 'Kafka’s introduction describes the partition rule from the first extension. Events with the same key, such as a customer or vehicle ID, are written to the same partition. A consumer of that partition "will always read that partition’s events in exactly the same order as they were written" ([Kafka documentation: Introduction](https://kafka.apache.org/42/getting-started/introduction/)).',
    },
  ],
  takeaways: [
    'Store each message **once** in a log per topic that only grows. Each subscription keeps only an **offset**, its bookmark: the next message it needs.',
    'Publishing appends and returns. Subscribers pull at their own pace, so one that falls behind only grows its own lag.',
    '**Move the offset after the subscriber succeeds** to get at-least-once delivery; moving it before gives at-most-once.',
    'Stopping at the first failure keeps messages **in order**, at the cost of one bad message blocking that subscription.',
    'At-least-once means duplicates are possible, so make subscribers **idempotent**, for example by remembering message IDs.',
  ],
  explainIt:
    'I would give each topic a log that only grows, where a message’s offset is its position, and give each subscription a single number: the offset of the next message to deliver, like a reader’s bookmark. Publishing just appends under a lock and returns, so the publisher never waits for subscribers. A delivery round lets each subscription read from its own offset and hand messages to its subscriber in order. The offset moves forward only after the subscriber returns successfully, which gives at-least-once delivery. On a failure the subscription stops and retries the same message later, which keeps order, so I would add a retry limit and a dead-letter topic. Because duplicates are possible, subscribers should be idempotent.',
  references: [
    {
      title: 'Design | Apache Kafka',
      url: 'https://kafka.apache.org/42/design/design/',
      source: 'Apache Kafka documentation',
      note: 'The sections on push versus pull, consumer position and delivery semantics explain the choices in this lesson.',
    },
    {
      title: 'Introduction | Apache Kafka',
      url: 'https://kafka.apache.org/42/getting-started/introduction/',
      source: 'Apache Kafka documentation',
      note: 'A short overview of topics, partitions, keys and ordering.',
    },
    {
      title: 'Class CopyOnWriteArrayList',
      url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/CopyOnWriteArrayList.html',
      source: 'Java SE 21 API documentation (Oracle)',
      note: 'The list behind the broker’s subscriptions, and when copying on every change is a good trade.',
    },
  ],
});
