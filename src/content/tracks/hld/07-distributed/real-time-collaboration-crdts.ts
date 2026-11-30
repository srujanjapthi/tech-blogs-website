import { defineLesson } from '@/content/types';
import type { DiagramEdge, DiagramNode } from '@/engine/diagram/types';

// ---------- Shared editor nodes ----------

const aliceInfo = 'Alice’s editor (a browser tab). It applies her keystrokes to its own copy of the document immediately, then sends them to others.';
const bobInfo = 'Bob’s editor, with its own copy of the same document.';

const alice: DiagramNode = { id: 'alice', label: 'Alice’s editor', kind: 'browser', x: 130, y: 170, w: 170, info: aliceInfo };
const bob: DiagramNode = { id: 'bob', label: 'Bob’s editor', kind: 'browser', x: 670, y: 170, w: 170, info: bobInfo };
const peerEdges: DiagramEdge[] = [{ id: 'a-b', from: 'alice', to: 'bob', both: true }];

// ---------- OT diagram ----------

const aliceOt: DiagramNode = { ...alice, y: 260 };
const bobOt: DiagramNode = { ...bob, y: 260 };
const server: DiagramNode = {
  id: 'server',
  label: 'Collab server',
  sublabel: 'orders operations',
  kind: 'server',
  x: 400,
  y: 80,
  w: 160,
  info: 'The central server in an OT system. It decides one official order for all operations, numbering them as revisions, and transforms late operations so they still mean what their author intended.',
};
const otEdges: DiagramEdge[] = [
  { id: 's-a', from: 'server', to: 'alice', both: true },
  { id: 's-b', from: 'server', to: 'bob', both: true },
];

// ---------- G-Counter diagram ----------

const replica = (id: string, label: string, x: number, y: number): DiagramNode => ({
  id,
  label,
  sublabel: 'like counter',
  kind: 'database',
  x,
  y,
  w: 150,
  info: 'One replica of a grow-only counter. It keeps one slot per replica and only ever increments its own slot.',
});
const ra = replica('ra', 'Replica A', 140, 90);
const rb = replica('rb', 'Replica B', 660, 90);
const rc = replica('rc', 'Replica C', 400, 290);
const counterEdges: DiagramEdge[] = [
  { id: 'ra-rb', from: 'ra', to: 'rb', both: true, dashed: true },
  { id: 'rb-rc', from: 'rb', to: 'rc', both: true, dashed: true },
  { id: 'ra-rc', from: 'ra', to: 'rc', both: true, dashed: true },
];

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'In a collaborative editor, several people type into the same document at once and see each other’s changes within a fraction of a second. To feel instant, each editor applies your keystrokes to **its own copy** right away and sends them to everyone else in the background, usually over a [WebSocket](lesson:real-time-communication). So there are always several copies of the document, each a little ahead of the others in different ways.\n\nThe challenge is making every copy end up **identical** and still matching what each person meant, no matter in which order the edits arrive. This lesson shows why the obvious approach fails, then the two families of solutions: **operational transformation (OT)** and **CRDTs**.',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Operation', meaning: 'One edit, described so it can be sent and replayed: `insert("s", at 3)` or `delete(at 5)`.' },
        { term: 'Convergence', meaning: 'Every copy that has received the same set of edits shows the same document.' },
        { term: 'Operational transformation (OT)', meaning: 'Adjusting an operation to account for concurrent operations that were applied before it, for example shifting an insert position.' },
        { term: 'CRDT', meaning: 'Conflict-free replicated data type: a data structure whose copies can be updated independently and merged in any order, always converging to the same value.' },
        { term: 'Presence', meaning: 'Temporary information about who is in the document: cursors, selections, who is online. Not part of the document itself.' },
      ],
    },
    { kind: 'heading', text: 'Why naive edits break' },
    {
      kind: 'text',
      text: 'The obvious design: send each edit as "insert this character at this index" and apply it on arrival. Positions count from 0. Watch two people edit the word "cat" at the same moment.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Index-based edits diverge',
        width: 800,
        height: 320,
        nodes: [alice, bob],
        edges: peerEdges,
        steps: [
          {
            title: 'Both copies say "cat"',
            caption: 'Alice and Bob have the same document. Positions: c = 0, a = 1, t = 2.',
            nodeState: { alice: { badge: '"cat"' }, bob: { badge: '"cat"' } },
          },
          {
            title: 'Alice adds "s" at the end',
            caption: 'Alice types "s" after "t". Her editor applies it at once and creates the operation insert("s", at 3).',
            focus: ['alice'],
            nodeState: { alice: { tone: 'busy', badge: '"cats"', note: 'op: insert("s", 3)' }, bob: { badge: '"cat"' } },
          },
          {
            title: 'At the same moment, Bob adds "h"',
            caption: 'Bob, who has not seen Alice’s edit, types "h" after "c": insert("h", at 1). His copy now reads "chat".',
            focus: ['bob'],
            nodeState: { alice: { badge: '"cats"' }, bob: { tone: 'busy', badge: '"chat"', note: 'op: insert("h", 1)' } },
          },
          {
            title: 'The operations cross',
            caption: 'Each editor sends its operation to the other.',
            activeEdges: ['a-b'],
            nodeState: { alice: { badge: '"cats"' }, bob: { badge: '"chat"' } },
            packets: [
              { path: ['alice', 'bob'], label: 'insert("s", 3)', tone: 'event' },
              { path: ['bob', 'alice'], label: 'insert("h", 1)', tone: 'event' },
            ],
          },
          {
            title: 'Alice applies Bob’s edit',
            caption: 'Alice inserts "h" at index 1 of "cats" and gets "chats". That is what both of them intended.',
            focus: ['alice'],
            nodeState: { alice: { tone: 'ok', badge: '"chats"' }, bob: { badge: '"chat"' } },
            inspect: [{ label: 'On Alice’s copy', content: '"cats"  insert("h", 1)\n c|ats  ->  c h ats  ->  "chats"' }],
          },
          {
            title: 'Bob applies Alice’s edit: wrong',
            caption: 'Bob inserts "s" at index 3 of "chat". But index 3 is now before the "t", because his own "h" shifted everything. He gets "chast". The copies have **diverged**, and nothing will ever fix them.',
            focus: ['bob', 'alice'],
            nodeState: { alice: { tone: 'ok', badge: '"chats"' }, bob: { tone: 'error', badge: '"chast"', note: 'diverged' } },
            inspect: [{ label: 'On Bob’s copy', content: '"chat"  insert("s", 3)\n cha|t  ->  cha s t  ->  "chast"\n\nAlice: "chats"   Bob: "chast"' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'The problem is that "index 3" meant "after the t" in the document Alice was looking at, but not in Bob’s. An operation’s meaning depends on which other operations have already been applied.',
    },
    { kind: 'heading', text: 'Operational transformation' },
    {
      kind: 'text',
      text: '**Operational transformation** fixes this by **transforming** an operation against the concurrent operations that were applied before it. The rule for two inserts is simple: if another insert landed at an earlier position, shift my position right by the length of that insert. In practice, OT systems use a **central server** that puts all operations into one official order (revision 1, 2, 3, …) and transforms any operation that was written against an older revision.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'OT with a central server',
        width: 800,
        height: 360,
        nodes: [server, aliceOt, bobOt],
        edges: otEdges,
        steps: [
          {
            title: 'Everyone is at revision 0',
            caption: 'The server and both editors have "cat" at revision 0.',
            nodeState: { server: { badge: 'rev 0: "cat"' }, alice: { badge: '"cat"' }, bob: { badge: '"cat"' } },
          },
          {
            title: 'Alice types and sends',
            caption: 'Alice inserts "s" at 3 locally ("cats") and sends the operation, noting that she wrote it against revision 0.',
            focus: ['alice', 'server'],
            activeEdges: ['s-a'],
            nodeState: { server: { badge: 'rev 0: "cat"' }, alice: { tone: 'busy', badge: '"cats"', note: 'waiting for ack' }, bob: { badge: '"cat"' } },
            packets: [{ path: ['alice', 'server'], label: 'ins("s",3) @r0', tone: 'event' }],
            inspect: [{ label: 'Alice sends', content: '{ "op": { "insert": "s", "at": 3 },\n  "baseRevision": 0, "client": "alice" }' }],
          },
          {
            title: 'Bob types and sends',
            caption: 'At the same time Bob inserts "h" at 1 locally ("chat") and sends it, also against revision 0.',
            focus: ['bob', 'server'],
            activeEdges: ['s-b'],
            nodeState: { server: { badge: 'rev 0: "cat"' }, alice: { badge: '"cats"', note: 'waiting for ack' }, bob: { tone: 'busy', badge: '"chat"', note: 'waiting for ack' } },
            packets: [{ path: ['bob', 'server'], label: 'ins("h",1) @r0', tone: 'event' }],
          },
          {
            title: 'Bob’s operation arrives first',
            caption: 'The server takes Bob’s operation first. It was written against revision 0, which is still current, so it applies as is and becomes **revision 1**.',
            focus: ['server'],
            nodeState: { server: { tone: 'ok', badge: 'rev 1: "chat"' }, alice: { badge: '"cats"' }, bob: { badge: '"chat"' } },
            inspect: [{ label: 'Server history', content: 'rev 1  bob    insert("h", 1)    "chat"' }],
          },
          {
            title: 'The server transforms Alice’s operation',
            caption: 'Alice’s operation was written against revision 0, but revision 1 has happened since. Bob inserted 1 character at position 1, before Alice’s position 3, so her position shifts to 4. Applied, it becomes **revision 2**: "chats".',
            focus: ['server'],
            nodeState: { server: { tone: 'ok', badge: 'rev 2: "chats"' }, alice: { badge: '"cats"' }, bob: { badge: '"chat"' } },
            inspect: [
              { label: 'Transform', content: 'mine:    insert("s", 3)   based on rev 0\nmissed:  insert("h", 1)   (rev 1)\n1 < 3, so shift right by 1\nresult:  insert("s", 4)' },
              { label: 'Server history', content: 'rev 1  bob    insert("h", 1)    "chat"\nrev 2  alice  insert("s", 4)    "chats"' },
            ],
          },
          {
            title: 'Alice receives Bob’s operation',
            caption: 'The server sends Alice revision 1 and acknowledges her own operation as revision 2. Her copy already contains her "s" at 3; Bob’s insert at 1 is before it, so it applies unchanged: "chats".',
            focus: ['server', 'alice'],
            activeEdges: ['s-a'],
            nodeState: { server: { badge: 'rev 2: "chats"' }, alice: { tone: 'ok', badge: '"chats"', note: 'at rev 2' }, bob: { badge: '"chat"' } },
            packets: [{ path: ['server', 'alice'], label: 'r1: ins("h",1)', tone: 'event' }],
          },
          {
            title: 'Bob receives the transformed operation',
            caption: 'Bob gets revision 2, insert("s", 4), which already accounts for his own "h". "chat" becomes "chats". Both copies match the server, and each person’s intent survived.',
            focus: ['server', 'bob'],
            activeEdges: ['s-b'],
            nodeState: { server: { badge: 'rev 2: "chats"' }, alice: { tone: 'ok', badge: '"chats"' }, bob: { tone: 'ok', badge: '"chats"', note: 'at rev 2' } },
            packets: [{ path: ['server', 'bob'], label: 'r2: ins("s",4)', tone: 'event' }],
          },
        ],
      },
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'Simplified',
      text: 'Real OT also transforms deletes against inserts and deletes, breaks ties when two people insert at the same position (for example by client id), and each editor transforms incoming operations against its own unacknowledged ones. Getting all of these cases right is notoriously difficult, which is one reason a single central server that defines the order is the common design.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Google Docs',
      text: 'In a 2010 series on the Google Drive blog, Google explained that Google Docs resolves conflicting edits with operational transformation.',
    },
    { kind: 'heading', text: 'CRDTs: data that merges itself' },
    {
      kind: 'text',
      text: 'A **CRDT** takes a different approach. Instead of fixing operations after the fact, it uses a data structure designed so that **concurrent updates never conflict**. Replicas can receive updates in different orders, receive the same update twice, and merge with any other replica at any time, and they still converge. No central ordering is required.\n\nCRDTs come in two styles. **State-based** CRDTs sync by sending their whole state and merging it, like the counter below. **Operation-based** CRDTs send each edit as a small operation, like the text example later in this lesson. Operation-based CRDTs usually still need an edit’s causes to arrive first: you can’t insert after a character you haven’t received yet.\n\nStart with the simplest one: a **grow-only counter** (G-Counter), such as a like count updated in three places at once.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'A grow-only counter merging in any order',
        width: 800,
        height: 380,
        nodes: [ra, rb, rc],
        edges: counterEdges,
        steps: [
          {
            title: 'One slot per replica',
            caption: 'Each replica stores a slot for every replica, not a single total. The counter’s value is the sum of the slots. Everyone starts at 0.',
            nodeState: { ra: { badge: 'value 0', note: '{A:0, B:0, C:0}' }, rb: { badge: 'value 0', note: '{A:0, B:0, C:0}' }, rc: { badge: 'value 0', note: '{A:0, B:0, C:0}' } },
          },
          {
            title: 'Replica A counts two likes',
            caption: 'Two likes arrive at replica A. It increments **only its own slot**, to 2.',
            focus: ['ra'],
            nodeState: { ra: { tone: 'busy', badge: 'value 2', note: '{A:2, B:0, C:0}' }, rb: { badge: 'value 0', note: '{A:0, B:0, C:0}' }, rc: { badge: 'value 0', note: '{A:0, B:0, C:0}' } },
          },
          {
            title: 'Replica B counts one like',
            caption: 'Independently, replica B receives one like and increments its own slot. A and B now disagree, which is fine for now.',
            focus: ['rb'],
            nodeState: { ra: { badge: 'value 2', note: '{A:2, B:0, C:0}' }, rb: { tone: 'busy', badge: 'value 1', note: '{A:0, B:1, C:0}' }, rc: { badge: 'value 0', note: '{A:0, B:0, C:0}' } },
          },
          {
            title: 'A and B exchange state and merge',
            caption: 'They send each other their whole state. **Merge** takes the maximum of each slot: {A: max(2,0), B: max(0,1), C: 0}. Both now say 3, the correct total.',
            focus: ['ra', 'rb'],
            activeEdges: ['ra-rb'],
            nodeState: { ra: { tone: 'ok', badge: 'value 3', note: '{A:2, B:1, C:0}' }, rb: { tone: 'ok', badge: 'value 3', note: '{A:2, B:1, C:0}' }, rc: { badge: 'value 0', note: '{A:0, B:0, C:0}' } },
            packets: [
              { path: ['ra', 'rb'], label: '{A:2,B:0,C:0}', tone: 'data' },
              { path: ['rb', 'ra'], label: '{A:0,B:1,C:0}', tone: 'data' },
            ],
            inspect: [{ label: 'Merge on A', content: 'mine:     {A:2, B:0, C:0}\nreceived: {A:0, B:1, C:0}\nmax:      {A:2, B:1, C:0}   value = 3' }],
          },
          {
            title: 'A duplicate merge changes nothing',
            caption: 'The network delivers B’s old state to A a second time. max(2,0) and max(1,1) leave everything as it was. If replicas just added incoming totals, this duplicate would have double-counted.',
            focus: ['ra', 'rb'],
            activeEdges: ['ra-rb'],
            nodeState: { ra: { tone: 'ok', badge: 'still 3', note: '{A:2, B:1, C:0}' }, rb: { badge: 'value 3', note: '{A:2, B:1, C:0}' }, rc: { badge: 'value 0', note: '{A:0, B:0, C:0}' } },
            packets: [{ path: ['rb', 'ra'], label: '{A:0,B:1,C:0}', tone: 'data' }],
          },
          {
            title: 'Replica C catches up later',
            caption: 'Replica C was offline. When it reconnects it merges with B and gets {A:2, B:1, C:0}. It did not matter in which order, or how many times, the states were exchanged: every replica converges to 3.',
            focus: ['rb', 'rc'],
            activeEdges: ['rb-rc'],
            nodeState: { ra: { tone: 'ok', badge: 'value 3' }, rb: { tone: 'ok', badge: 'value 3' }, rc: { tone: 'ok', badge: 'value 3', note: '{A:2, B:1, C:0}' } },
            packets: [{ path: ['rb', 'rc'], label: '{A:2,B:1,C:0}', tone: 'data' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'The merge works because taking a maximum does not care about order (max(a, b) = max(b, a)), grouping, or repetition (max(a, a) = a). CRDTs that sync by exchanging whole states, like this counter, are all built around a merge with those properties. A few other simple ones:',
    },
    {
      kind: 'list',
      items: [
        '**PN-Counter**: two G-Counters, one for increments and one for decrements; the value is the difference. Supports likes and unlikes.',
        '**Last-writer-wins register**: a single value plus a timestamp; merge keeps the value with the higher timestamp (ties broken by replica id). It always converges, but one of two concurrent writes is discarded, with the clock problems from [Time, Clocks and Ordering](lesson:time-clocks-and-ordering).',
        '**Sets**: grow-only sets merge by union; more advanced sets also support removal.',
      ],
    },
    { kind: 'heading', text: 'Sequence CRDTs for text' },
    {
      kind: 'text',
      text: 'Text is a sequence, and the trouble with sequences was positions that shift. **Sequence CRDTs** stop using positions. Every character gets a **unique, permanent id**, here written as a counter plus the replica that created it, like `3A`. An insert says "put this character right after the character with id X". Ids never change, so the operation means the same thing on every copy, whatever else has been inserted.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The same edits with character ids',
        width: 800,
        height: 320,
        nodes: [alice, bob],
        edges: peerEdges,
        steps: [
          {
            title: 'Every character has an id',
            caption: 'Both copies hold "cat", but internally each character carries an id: c is 1A, a is 2A, t is 3A.',
            nodeState: { alice: { badge: '"cat"' }, bob: { badge: '"cat"' } },
            inspect: [{ label: 'Both copies', content: 'char:  c    a    t\nid:    1A   2A   3A' }],
          },
          {
            title: 'Alice inserts "s" after t',
            caption: 'Alice’s new character gets a fresh id, 4A. The operation refers to t by its id, not by an index.',
            focus: ['alice'],
            nodeState: { alice: { tone: 'busy', badge: '"cats"', note: 's (4A) after 3A' }, bob: { badge: '"cat"' } },
            inspect: [{ label: 'Alice’s operation', content: '{ "insert": "s", "id": "4A", "after": "3A" }' }],
          },
          {
            title: 'Bob inserts "h" after c',
            caption: 'Concurrently, Bob inserts "h" with id 4B, placed after c (1A).',
            focus: ['bob'],
            nodeState: { alice: { badge: '"cats"' }, bob: { tone: 'busy', badge: '"chat"', note: 'h (4B) after 1A' } },
            inspect: [{ label: 'Bob’s operation', content: '{ "insert": "h", "id": "4B", "after": "1A" }' }],
          },
          {
            title: 'The operations cross',
            caption: 'As before, the two operations pass each other on the network. No server needs to order them.',
            activeEdges: ['a-b'],
            nodeState: { alice: { badge: '"cats"' }, bob: { badge: '"chat"' } },
            packets: [
              { path: ['alice', 'bob'], label: 's 4A after 3A', tone: 'event' },
              { path: ['bob', 'alice'], label: 'h 4B after 1A', tone: 'event' },
            ],
          },
          {
            title: 'Alice places "h" after 1A',
            caption: 'Alice finds the character with id 1A (the c) and puts "h" right after it: "chats".',
            focus: ['alice'],
            nodeState: { alice: { tone: 'ok', badge: '"chats"' }, bob: { badge: '"chat"' } },
            inspect: [{ label: 'Alice’s copy', content: 'char:  c    h    a    t    s\nid:    1A   4B   2A   3A   4A' }],
          },
          {
            title: 'Bob places "s" after 3A',
            caption: 'Bob finds 3A (the t), even though it has moved to index 3 in his copy, and puts "s" after it: "chats". Both copies are identical, character by character.',
            focus: ['bob', 'alice'],
            nodeState: { alice: { tone: 'ok', badge: '"chats"' }, bob: { tone: 'ok', badge: '"chats"' } },
            inspect: [{ label: 'Bob’s copy', content: 'char:  c    h    a    t    s\nid:    1A   4B   2A   3A   4A' }],
          },
          {
            title: 'Both insert at the same spot',
            caption: 'Now both type at the end at once: Alice adds "!" (5A) after s, Bob adds "?" (5B) after s. Each sees only their own character so far.',
            focus: ['alice', 'bob'],
            activeEdges: ['a-b'],
            nodeState: { alice: { tone: 'busy', badge: '"chats!"' }, bob: { tone: 'busy', badge: '"chats?"' } },
            packets: [
              { path: ['alice', 'bob'], label: '! 5A after 4A', tone: 'event' },
              { path: ['bob', 'alice'], label: '? 5B after 4A', tone: 'event' },
            ],
          },
          {
            title: 'A fixed rule breaks the tie',
            caption: 'Two characters claim the same spot. Every replica applies the same **deterministic** rule, meaning it gives the same answer on every machine. Here, the lower replica id goes first, so 5A comes before 5B. Both end with "chats!?". Neither edit is lost.',
            focus: ['alice', 'bob'],
            nodeState: { alice: { tone: 'ok', badge: '"chats!?"' }, bob: { tone: 'ok', badge: '"chats!?"' } },
            inspect: [{ label: 'Both copies', content: 'char:  c   h   a   t   s   !   ?\nid:    1A  4B  2A  3A  4A  5A  5B\n\ntie after 4A: 5A before 5B (A < B)' }],
          },
        ],
      },
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'Simplified',
      text: 'Real sequence CRDTs (with names like RGA, YATA and Fugue) use more careful ordering rules, for example to avoid or reduce the interleaving of letters when two people type whole words at the same spot. Deleted characters are usually kept as hidden markers called **tombstones**, because later operations may still refer to their ids. Libraries compress all of this metadata heavily, so the overhead is much smaller than one id per character suggests.',
    },
    {
      kind: 'think',
      question: 'Why does the G-Counter keep a slot per replica? Wouldn’t it be simpler for each replica to store one total and merge by adding?',
      answer:
        'Adding is not safe to repeat: if the same state arrives twice, the likes are counted twice, and networks do deliver duplicates. Merging single totals with max is safe to repeat but loses updates: max(2, 1) = 2, not 3. Per-replica slots get both properties. Each slot is only ever increased by its own replica, so max per slot never loses an increment, and repeating a merge changes nothing.',
    },
    { kind: 'heading', text: 'OT or CRDT?' },
    {
      kind: 'text',
      text: 'Two terms appear in the comparison below. **Peer-to-peer** means editors exchange changes directly with each other, with no server in the middle. **Local-first** apps keep the main copy of your data on your own device, so they work fully offline and sync with others when a connection is available.',
    },
    {
      kind: 'table',
      columns: ['', 'Operational transformation', 'CRDTs'],
      rows: [
        ['Ordering', 'Typically a central server defines one order', 'No central order needed; replicas merge directly'],
        ['Offline editing', 'Possible, but long offline periods mean many operations to transform', 'A natural fit: edit offline, merge when you reconnect'],
        ['Peer-to-peer', 'Hard without a server', 'Works well'],
        ['Metadata', 'Small: operations use plain positions', 'Ids and tombstones per element, though modern libraries keep this compact'],
        ['Track record', 'Long production history in server-based editors', 'Increasingly common, especially for local-first and offline-capable apps'],
      ],
    },
    {
      kind: 'text',
      text: 'These are typical patterns, not absolute rules: CRDT-based products often still use a central server to relay and store updates, and OT systems can support some offline editing. Open-source libraries such as **Yjs** and **Automerge** implement CRDTs for text, lists and maps, so most teams use one of these rather than writing their own.',
    },
    { kind: 'heading', text: 'Presence is separate' },
    {
      kind: 'text',
      text: 'Cursors, selections and "Bob is viewing" badges change constantly and only matter right now. They are **presence**, kept apart from the document: sent over the same connection, but never stored in the document history and never merged with the same care. If a cursor update is lost, the next one replaces it a moment later. When a user disconnects, their presence simply expires. Keeping it separate keeps the document’s history small and its merge logic focused on content.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'A typical architecture',
      text: 'Each editor holds the document locally and keeps a WebSocket open to a collaboration service. Edits are applied locally first, sent to the service, relayed to everyone else in the same document, and persisted, usually as a log of updates plus periodic snapshots so a document can be loaded without replaying its whole history. To scale, all editors of one document go to the same server, while different documents are spread across many servers. One way to pick that server is to hash the document id, as in [Consistent Hashing](lesson:consistent-hashing).',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Figma’s multiplayer',
      text: 'In 2019, Figma explained that OT was too complex for a design tool, so it built a simpler system inspired by CRDTs. Its server keeps the last value sent for each property, so when two people edit the same text at once, one version wins.',
    },
  ],
  takeaways: [
    'Collaborative editors apply edits locally first, so several copies of a document change concurrently and must converge.',
    'Sending raw index-based edits makes copies diverge, because an index means different things in different copies.',
    '**OT** transforms each operation against concurrent ones (for example shifting an insert position); it typically relies on a central server to define one order.',
    '**CRDTs** are data structures whose replicas merge in any order, any number of times, and converge. Simple ones: G-Counter, LWW register; sequence CRDTs give each character a unique, ordered id.',
    'CRDTs suit peer-to-peer and offline editing; OT suits server-centered editors. Libraries like Yjs and Automerge do the heavy lifting.',
    '**Presence** (cursors, who is online) is separate, short-lived state.',
  ],
  explainIt:
    'In a collaborative editor every client applies edits locally and sends them out, so copies change concurrently; if edits are just "insert at index 3", copies diverge because indexes shift. Operational transformation fixes this by having a central server put operations in one order and transform late operations against earlier ones, like shifting an insert position to the right. CRDTs instead use data structures that merge in any order: a G-Counter keeps a slot per replica and merges by taking the maximum, and a sequence CRDT gives every character a unique id and inserts relative to ids, with a deterministic tie-break. I would use a library like Yjs or Automerge, especially for offline support, and keep cursors and presence as separate, short-lived state.',
  references: [
    {
      title: 'How Figma\'s multiplayer technology works',
      url: 'https://www.figma.com/blog/how-figmas-multiplayer-technology-works/',
      source: 'Figma blog',
      note: 'Why Figma rejected OT, how its CRDT-inspired, server-ordered design works, and what it gives up.',
    },
    {
      title: 'What\'s different about the new Google Docs: Conflict resolution',
      url: 'https://drive.googleblog.com/2010/09/whats-different-about-new-google-docs_22.html',
      source: 'Google Drive blog',
      note: 'Google’s own introduction to operational transformation in Docs, from its 2010 series on collaboration.',
    },
    {
      title: 'About CRDTs • Conflict-free Replicated Data Types',
      url: 'https://crdt.tech/',
      source: 'crdt.tech',
      note: 'A community hub that explains CRDTs and links to the key papers, resources and implementations.',
    },
  ],
});
