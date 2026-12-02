import { defineLesson } from '@/content/types';
import type { DiagramEdge, DiagramNode } from '@/engine/diagram/types';

// ---------- Shared editor nodes ----------

const priyaInfo = 'Priya’s editor (a browser tab). It applies her keystrokes to its own copy of the document right away, then sends them to the others.';
const raviInfo = 'Ravi’s editor, with its own copy of the same document.';

const priya: DiagramNode = { id: 'priya', label: 'Priya’s editor', kind: 'browser', x: 130, y: 170, w: 170, info: priyaInfo };
const ravi: DiagramNode = { id: 'ravi', label: 'Ravi’s editor', kind: 'browser', x: 670, y: 170, w: 170, info: raviInfo };
const peerEdges: DiagramEdge[] = [{ id: 'p-r', from: 'priya', to: 'ravi', both: true }];

// ---------- OT diagram ----------

const priyaOt: DiagramNode = { ...priya, y: 260 };
const raviOt: DiagramNode = { ...ravi, y: 260 };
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
  { id: 's-p', from: 'server', to: 'priya', both: true },
  { id: 's-r', from: 'server', to: 'ravi', both: true },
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
  info: 'One replica of a grow-only counter. It keeps one slot per replica and only ever increases its own slot.',
});
const ra = replica('ra', 'Replica A', 140, 90);
const rb = replica('rb', 'Replica B', 660, 90);
const rc = replica('rc', 'Replica C', 400, 290);
const counterEdges: DiagramEdge[] = [
  { id: 'ra-rb', from: 'ra', to: 'rb', both: true, dashed: true },
  { id: 'rb-rc', from: 'rb', to: 'rc', both: true, dashed: true },
];

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Priya and Ravi are planning a Goa trip in a shared document. Priya is typing the packing list at the top. Ravi is fixing the hotel name further down. Each can see the other’s cursor move, and every letter shows up on the other screen in a blink. Nobody waits for a turn.\n\nHow does that work? Each editor applies your keystrokes to **its own copy** right away, then sends them to everyone else in the background, usually over a [WebSocket](lesson:real-time-communication). So there are always several copies of the document, each a little ahead of the others in different ways.\n\nThe hard part is making every copy end up **identical**, while still matching what each person meant, whatever order the edits arrive in. Let’s see why the obvious approach fails, then meet the two families of fixes: **operational transformation (OT)** and **CRDTs**.',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Operation', meaning: 'One edit, described so it can be sent and replayed: `insert("s", at 3)` or `delete(at 5)`.' },
        { term: 'Convergence', meaning: 'Every copy that has received the same set of edits shows the same document.' },
        { term: 'Operational transformation (OT)', meaning: 'Adjusting an operation to account for concurrent operations that were applied before it, for example by shifting an insert position.' },
        { term: 'CRDT', meaning: 'Conflict-free replicated data type: a data structure whose copies can be updated independently and merged in any order, always converging to the same value.' },
        { term: 'Presence', meaning: 'Short-lived information about who is in the document: cursors, selections, who is online. It isn’t part of the document itself.' },
      ],
    },
    { kind: 'heading', text: 'Why naive edits break' },
    {
      kind: 'text',
      text: 'The obvious design: send each edit as "insert this character at this index", and apply it when it arrives. Positions count from 0. Let’s shrink the document to one word, "cat", so we can watch every character while Priya and Ravi edit it at the same moment.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Index-based edits diverge',
        width: 800,
        height: 320,
        nodes: [priya, ravi],
        edges: peerEdges,
        steps: [
          {
            title: 'Both copies say "cat"',
            caption: 'Priya and Ravi have the same document. Positions: c = 0, a = 1, t = 2. Each is about to make one edit at the same moment.',
            nodeState: { priya: { badge: '"cat"' }, ravi: { badge: '"cat"' } },
          },
          {
            title: 'Priya adds "s" at the end',
            caption: 'Priya types "s" after "t". Her editor applies it at once and creates the operation insert("s", at 3).',
            focus: ['priya'],
            nodeState: { priya: { tone: 'busy', badge: '"cats"', note: 'op: insert("s", 3)' }, ravi: { badge: '"cat"' } },
          },
          {
            title: 'At the same moment, Ravi adds "h"',
            caption: 'Ravi hasn’t seen Priya’s edit yet. He types "h" after "c": insert("h", at 1). His copy now reads "chat".',
            focus: ['ravi'],
            nodeState: { priya: { badge: '"cats"' }, ravi: { tone: 'busy', badge: '"chat"', note: 'op: insert("h", 1)' } },
          },
          {
            title: 'The operations cross',
            caption: 'Each editor sends its operation to the other.',
            activeEdges: ['p-r'],
            nodeState: { priya: { badge: '"cats"' }, ravi: { badge: '"chat"' } },
            packets: [
              { path: ['priya', 'ravi'], label: 'insert("s", 3)', tone: 'event' },
              { path: ['ravi', 'priya'], label: 'insert("h", 1)', tone: 'event' },
            ],
          },
          {
            title: 'Priya applies Ravi’s edit',
            caption: 'Priya inserts "h" at index 1 of "cats" and gets "chats". That’s what both of them meant.',
            focus: ['priya'],
            nodeState: { priya: { tone: 'ok', badge: '"chats"' }, ravi: { badge: '"chat"' } },
            inspect: [{ label: 'On Priya’s copy', content: '"cats"  insert("h", 1)\n c|ats  ->  c h ats  ->  "chats"' }],
          },
          {
            title: 'Ravi applies Priya’s edit: wrong',
            caption: 'Ravi inserts "s" at index 3 of "chat". But index 3 is now before the "t", because his own "h" pushed everything right. He gets "chast". The copies have **diverged**, and nothing will ever fix them.',
            focus: ['ravi', 'priya'],
            nodeState: { priya: { tone: 'ok', badge: '"chats"' }, ravi: { tone: 'error', badge: '"chast"', note: 'diverged' } },
            inspect: [{ label: 'On Ravi’s copy', content: '"chat"  insert("s", 3)\n cha|t  ->  cha s t  ->  "chast"\n\nPriya: "chats"   Ravi: "chast"' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'What went wrong? To Priya, "index 3" meant "after the t". In Ravi’s copy, the t had already moved. An operation’s meaning depends on which other operations have already been applied.\n\n**An index only means something in the copy it was written for.**',
    },
    { kind: 'heading', text: 'Operational transformation' },
    {
      kind: 'text',
      text: 'Look at Ravi’s copy again. If his editor had shifted Priya’s position from 3 to 4, to make room for his own "h", everything would have matched. That’s the whole idea of **operational transformation**: before applying an operation, **transform** it against the concurrent operations that were applied before it.\n\nThe rule for two inserts is simple. If another insert landed at an earlier position, shift my position right by the length of that insert. In practice, OT systems use a **central server** that puts all operations into one official order (revision 1, 2, 3, …). It transforms any operation that was written against an older revision.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'OT with a central server',
        width: 800,
        height: 360,
        nodes: [server, priyaOt, raviOt],
        edges: otEdges,
        steps: [
          {
            title: 'Everyone is at revision 0',
            caption: 'The server and both editors have "cat" at revision 0.',
            nodeState: { server: { badge: 'rev 0: "cat"' }, priya: { badge: '"cat"' }, ravi: { badge: '"cat"' } },
          },
          {
            title: 'Priya types and sends',
            caption: 'Priya inserts "s" at 3 on her own copy ("cats") and sends the operation, noting that she wrote it against revision 0.',
            focus: ['priya', 'server'],
            activeEdges: ['s-p'],
            nodeState: { server: { badge: 'rev 0: "cat"' }, priya: { tone: 'busy', badge: '"cats"', note: 'waiting for ack' }, ravi: { badge: '"cat"' } },
            packets: [{ path: ['priya', 'server'], label: 'ins("s",3) @r0', tone: 'event' }],
            inspect: [{ label: 'Priya sends', content: '{ "op": { "insert": "s", "at": 3 },\n  "baseRevision": 0, "client": "priya" }' }],
          },
          {
            title: 'Ravi types and sends',
            caption: 'At the same time, Ravi inserts "h" at 1 on his copy ("chat") and sends it, also against revision 0.',
            focus: ['ravi', 'server'],
            activeEdges: ['s-r'],
            nodeState: { server: { badge: 'rev 0: "cat"' }, priya: { badge: '"cats"', note: 'waiting for ack' }, ravi: { tone: 'busy', badge: '"chat"', note: 'waiting for ack' } },
            packets: [{ path: ['ravi', 'server'], label: 'ins("h",1) @r0', tone: 'event' }],
          },
          {
            title: 'Ravi’s operation arrives first',
            caption: 'The server takes Ravi’s operation first. It was written against revision 0, which is still current, so it applies as is, becomes **revision 1**, and the server confirms it to Ravi.',
            focus: ['server', 'ravi'],
            activeEdges: ['s-r'],
            nodeState: { server: { tone: 'ok', badge: 'rev 1: "chat"' }, priya: { badge: '"cats"', note: 'waiting for ack' }, ravi: { badge: '"chat"', note: 'at rev 1' } },
            packets: [{ path: ['server', 'ravi'], label: 'ack: r1', tone: 'response' }],
            inspect: [{ label: 'Server history', content: 'rev 1  ravi   insert("h", 1)    "chat"' }],
          },
          {
            title: 'The server transforms Priya’s operation',
            caption: 'Priya’s operation was written against revision 0, but revision 1 has happened since. Ravi inserted 1 character at position 1, before Priya’s position 3, so her position shifts to 4. Applied, it becomes **revision 2**: "chats".',
            focus: ['server'],
            nodeState: { server: { tone: 'ok', badge: 'rev 2: "chats"' }, priya: { badge: '"cats"', note: 'waiting for ack' }, ravi: { badge: '"chat"', note: 'at rev 1' } },
            inspect: [
              { label: 'Transform', content: 'mine:    insert("s", 3)   based on rev 0\nmissed:  insert("h", 1)   (rev 1)\n1 < 3, so shift right by 1\nresult:  insert("s", 4)' },
              { label: 'Server history', content: 'rev 1  ravi   insert("h", 1)    "chat"\nrev 2  priya  insert("s", 4)    "chats"' },
            ],
          },
          {
            title: 'Priya receives Ravi’s operation',
            caption: 'The server sends Priya revision 1 and confirms her own operation as revision 2. Her copy already has her "s" at 3. Ravi’s insert at 1 comes before it, so it applies unchanged: "chats".',
            focus: ['server', 'priya'],
            activeEdges: ['s-p'],
            nodeState: { server: { badge: 'rev 2: "chats"' }, priya: { tone: 'ok', badge: '"chats"', note: 'at rev 2' }, ravi: { badge: '"chat"', note: 'at rev 1' } },
            packets: [
              { path: ['server', 'priya'], label: 'r1: ins("h",1)', tone: 'event' },
              { path: ['server', 'priya'], label: 'ack: r2', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Ravi receives the transformed operation',
            caption: 'Ravi gets revision 2, insert("s", 4), which already accounts for his own "h". "chat" becomes "chats". Both copies match the server, and each person’s intent survived.',
            focus: ['server', 'ravi'],
            activeEdges: ['s-r'],
            nodeState: { server: { badge: 'rev 2: "chats"' }, priya: { tone: 'ok', badge: '"chats"' }, ravi: { tone: 'ok', badge: '"chats"', note: 'at rev 2' } },
            packets: [{ path: ['server', 'ravi'], label: 'r2: ins("s",4)', tone: 'event' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**OT keeps plain positions, and fixes them up as operations arrive late.**',
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'Simplified',
      text: 'Real OT also transforms deletes against inserts and deletes, and breaks ties when two people insert at the same position (for example by client id). Each editor also transforms incoming operations against its own unacknowledged ones. Getting all of these cases right is famously hard, which is one reason a single central server that defines the order is the common design.',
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
      text: 'A **CRDT** takes a different route. Instead of fixing operations after the fact, it uses a data structure designed so that **concurrent updates never conflict**. Replicas can receive updates in different orders, receive the same update twice, and merge with any other replica at any time, and they still converge. No central ordering is needed.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'A shared shopping list',
      text: 'Priya, Ravi and Asha share one grocery list on their phones. Priya adds "milk" on the metro, with no signal. Ravi adds "atta" at home, and Asha adds "milk" too. Later the phones reconnect one by one, in no particular order, and one phone even sends its list twice. Everyone still ends up with the same list: milk and atta. Nobody had to decide whose list wins.\n\nOne simple rule makes that work. To merge two lists, keep every item that’s on either of them. It doesn’t matter who merges with whom first, and merging the same list twice changes nothing.',
    },
    {
      kind: 'text',
      text: 'That merge rule is the heart of every CRDT. CRDTs come in two styles. **State-based** CRDTs sync by sending their whole state and merging it, like the shopping list and the counter below. **Operation-based** CRDTs send each edit as a small operation, like the text example later on. They’re designed so that concurrent operations give the same result in either order. They usually still need an edit’s causes to arrive first: you can’t insert after a character you haven’t received yet.\n\nStart with the simplest one: a **grow-only counter** (G-Counter), such as a like count updated in three places at once.',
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
            caption: 'Two likes arrive at replica A. It increases **only its own slot**, to 2.',
            focus: ['ra'],
            nodeState: { ra: { tone: 'busy', badge: 'value 2', note: '{A:2, B:0, C:0}' }, rb: { badge: 'value 0', note: '{A:0, B:0, C:0}' }, rc: { badge: 'value 0', note: '{A:0, B:0, C:0}' } },
          },
          {
            title: 'Replica B counts one like',
            caption: 'Separately, replica B receives one like and increases its own slot. A and B now disagree, and that’s fine for now.',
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
            caption: 'The network delivers B’s old state to A a second time. max(2,0) and max(1,1) leave everything as it was. If replicas just added incoming totals, this duplicate would have counted twice.',
            focus: ['ra', 'rb'],
            activeEdges: ['ra-rb'],
            nodeState: { ra: { tone: 'ok', badge: 'still 3', note: '{A:2, B:1, C:0}' }, rb: { badge: 'value 3', note: '{A:2, B:1, C:0}' }, rc: { badge: 'value 0', note: '{A:0, B:0, C:0}' } },
            packets: [{ path: ['rb', 'ra'], label: '{A:0,B:1,C:0}', tone: 'data' }],
          },
          {
            title: 'Replica C catches up later',
            caption: 'Replica C was offline. When it reconnects, it merges with B and gets {A:2, B:1, C:0}. It didn’t matter in which order, or how many times, the states were exchanged: every replica converges to 3.',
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
      text: 'Why does this always work? Taking a maximum doesn’t care about order, since max(a, b) = max(b, a). It doesn’t care about grouping either: merge A with B and then with C, or B with C first, and you get the same slots. And it doesn’t care about repetition, since max(a, a) = a. Those three properties have names: **commutative**, **associative** and **idempotent**. Keeping every item from both shopping lists has all three as well. CRDTs that sync by exchanging whole states are all built around a merge like this.\n\n**If the merge ignores order, grouping and repeats, the copies can’t help but agree.** A few other simple CRDTs:',
    },
    {
      kind: 'list',
      items: [
        '**PN-Counter**: two G-Counters, one for increments and one for decrements; the value is the difference. It supports likes and unlikes.',
        '**Last-writer-wins register**: a single value plus a timestamp. Merge keeps the value with the higher timestamp, with ties broken by replica id. It always converges, but one of two concurrent writes is thrown away, with the clock problems from [Time, Clocks and Ordering](lesson:time-clocks-and-ordering).',
        '**Sets**: grow-only sets merge by union, exactly like the shopping list. Ticking an item off is harder, so sets that also support removal need extra bookkeeping.',
      ],
    },
    { kind: 'heading', text: 'Sequence CRDTs for text' },
    {
      kind: 'text',
      text: 'Text is a sequence, and the trouble with sequences was positions that shift. So **sequence CRDTs** stop using positions. Every character gets a **unique, permanent id**, here written as a counter plus the replica that created it, like `3P` for Priya. An insert says "put this character right after the character with id X". Ids never change, so the operation means the same thing on every copy, whatever else has been inserted.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The same edits with character ids',
        width: 800,
        height: 320,
        nodes: [priya, ravi],
        edges: peerEdges,
        steps: [
          {
            title: 'Every character has an id',
            caption: 'Both copies hold "cat", but inside, each character carries an id: c is 1P, a is 2P, t is 3P.',
            nodeState: { priya: { badge: '"cat"' }, ravi: { badge: '"cat"' } },
            inspect: [{ label: 'Both copies', content: 'char:  c    a    t\nid:    1P   2P   3P' }],
          },
          {
            title: 'Priya inserts "s" after t',
            caption: 'Priya’s new character gets a fresh id, 4P. The operation points at the t by its id, not by an index.',
            focus: ['priya'],
            nodeState: { priya: { tone: 'busy', badge: '"cats"', note: 's (4P) after 3P' }, ravi: { badge: '"cat"' } },
            inspect: [{ label: 'Priya’s operation', content: '{ "insert": "s", "id": "4P", "after": "3P" }' }],
          },
          {
            title: 'Ravi inserts "h" after c',
            caption: 'At the same time, Ravi inserts "h" with id 4R, placed after the c (1P).',
            focus: ['ravi'],
            nodeState: { priya: { badge: '"cats"' }, ravi: { tone: 'busy', badge: '"chat"', note: 'h (4R) after 1P' } },
            inspect: [{ label: 'Ravi’s operation', content: '{ "insert": "h", "id": "4R", "after": "1P" }' }],
          },
          {
            title: 'The operations cross',
            caption: 'As before, the two operations pass each other on the network. No server needs to order them.',
            activeEdges: ['p-r'],
            nodeState: { priya: { badge: '"cats"' }, ravi: { badge: '"chat"' } },
            packets: [
              { path: ['priya', 'ravi'], label: 's 4P after 3P', tone: 'event' },
              { path: ['ravi', 'priya'], label: 'h 4R after 1P', tone: 'event' },
            ],
          },
          {
            title: 'Priya places "h" after 1P',
            caption: 'Priya’s editor finds the character with id 1P (the c) and puts "h" right after it: "chats".',
            focus: ['priya'],
            nodeState: { priya: { tone: 'ok', badge: '"chats"' }, ravi: { badge: '"chat"' } },
            inspect: [{ label: 'Priya’s copy', content: 'char:  c    h    a    t    s\nid:    1P   4R   2P   3P   4P' }],
          },
          {
            title: 'Ravi places "s" after 3P',
            caption: 'Ravi’s editor finds 3P (the t), even though it has moved to index 3 in his copy, and puts "s" after it: "chats". Both copies are identical, character by character.',
            focus: ['ravi', 'priya'],
            nodeState: { priya: { tone: 'ok', badge: '"chats"' }, ravi: { tone: 'ok', badge: '"chats"' } },
            inspect: [{ label: 'Ravi’s copy', content: 'char:  c    h    a    t    s\nid:    1P   4R   2P   3P   4P' }],
          },
          {
            title: 'Both insert at the same spot',
            caption: 'Now both type at the end at once: Priya adds "!" (5P) after s, and Ravi adds "?" (5R) after s. Each sees only their own character so far.',
            focus: ['priya', 'ravi'],
            nodeState: { priya: { tone: 'busy', badge: '"chats!"', note: '! (5P) after 4P' }, ravi: { tone: 'busy', badge: '"chats?"', note: '? (5R) after 4P' } },
          },
          {
            title: 'Two inserts after the same character',
            caption: 'The operations cross again. This time both point at the same character, 4P. Each editor must decide which new character goes first.',
            activeEdges: ['p-r'],
            nodeState: { priya: { badge: '"chats!"' }, ravi: { badge: '"chats?"' } },
            packets: [
              { path: ['priya', 'ravi'], label: '! 5P after 4P', tone: 'event' },
              { path: ['ravi', 'priya'], label: '? 5R after 4P', tone: 'event' },
            ],
          },
          {
            title: 'A fixed rule breaks the tie',
            caption: 'Two characters claim the same spot. Every replica applies the same **deterministic** rule, meaning it gives the same answer on every machine. Here, the lower replica id goes first, so 5P comes before 5R. Both end with "chats!?". Neither edit is lost.',
            focus: ['priya', 'ravi'],
            nodeState: { priya: { tone: 'ok', badge: '"chats!?"' }, ravi: { tone: 'ok', badge: '"chats!?"' } },
            inspect: [{ label: 'Both copies', content: 'char:  c   h   a   t   s   !   ?\nid:    1P  4R  2P  3P  4P  5P  5R\n\ntie after 4P: 5P before 5R (P < R)' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**Point at a character, not at a position, and late edits still land in the right place.**',
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'Simplified',
      text: 'Real sequence CRDTs (with names like RGA, YATA and Fugue) use more careful ordering rules. For example, they avoid or reduce the interleaving of letters when two people type whole words at the same spot. Deleted characters are usually kept as hidden markers called **tombstones**, because later operations may still refer to their ids. Libraries compress all of this metadata heavily, so the overhead is much smaller than one id per character suggests.',
    },
    {
      kind: 'think',
      question: 'Why does the G-Counter keep a slot per replica? Wouldn’t it be simpler for each replica to store one total and merge by adding?',
      answer:
        'Adding isn’t safe to repeat: if the same state arrives twice, the likes are counted twice, and networks do deliver duplicates. Merging single totals with max is safe to repeat, but it loses updates: max(2, 1) = 2, not 3. Per-replica slots get both properties. Each slot is only ever increased by its own replica, so max per slot never loses an increment, and repeating a merge changes nothing.',
    },
    { kind: 'heading', text: 'OT or CRDT?' },
    {
      kind: 'text',
      text: 'Two terms come up in the comparison below. **Peer-to-peer** means editors exchange changes directly with each other, with no server in the middle. **Local-first** apps keep the main copy of your data on your own device, so they work fully offline and sync with others when a connection is available, just like the shopping list on the metro.',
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
      text: 'These are typical patterns, not hard rules. CRDT-based products often still use a central server to relay and store updates, and OT systems can support some offline editing. Open-source libraries such as **Yjs** and **Automerge** implement CRDTs for text, lists and maps, so most teams use one of these rather than writing their own.',
    },
    { kind: 'heading', text: 'Presence is separate' },
    {
      kind: 'text',
      text: 'Cursors, selections and "Ravi is viewing" badges change all the time and only matter right now. They’re **presence**, kept apart from the document. They travel over the same connection, but they’re never stored in the document history and never merged with the same care. If a cursor update is lost, the next one replaces it a moment later. When a user disconnects, their presence simply expires. Keeping it separate keeps the document’s history small and its merge logic focused on content.\n\n**Edits must never be lost. Cursors can be.**',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'A typical architecture',
      text: 'Each editor holds the document locally and keeps a WebSocket open to a collaboration service. Edits are applied locally first, sent to the service, relayed to everyone else in the same document, and saved. They’re usually saved as a log of updates plus periodic snapshots, so a document can load without replaying its whole history. To scale, all editors of one document go to the same server, while different documents are spread across many servers. One way to pick that server is to hash the document id, as in [Consistent Hashing](lesson:consistent-hashing).',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Figma’s multiplayer',
      text: 'In 2019, Figma explained that OT was too complex for a design tool, so it built a simpler system inspired by CRDTs. Its server keeps the last value sent for each property, so when two people edit the same text at once, one version wins.',
    },
  ],
  takeaways: [
    'Collaborative editors apply edits locally first, so several copies of a document change at the same time and must converge.',
    'Sending raw index-based edits makes copies diverge, because an index means different things in different copies.',
    '**OT** transforms each operation against concurrent ones (for example by shifting an insert position); it typically relies on a central server to define one order.',
    '**CRDTs** are data structures whose replicas merge in any order, any number of times, and converge, because the merge is commutative, associative and idempotent. Simple ones: G-Counter, LWW register; sequence CRDTs give each character a unique, ordered id.',
    'CRDTs suit peer-to-peer and offline editing; OT suits server-centered editors. Libraries like Yjs and Automerge do the heavy lifting.',
    '**Presence** (cursors, who is online) is separate, short-lived state.',
  ],
  explainIt:
    'In a collaborative editor, every client applies edits locally and sends them out, so copies change concurrently. If edits are just "insert at index 3", copies diverge, because indexes shift. Operational transformation fixes this with a central server that puts operations in one order and transforms late operations against earlier ones, like shifting an insert position to the right. CRDTs instead use data structures that merge in any order: a G-Counter keeps a slot per replica and merges by taking the maximum, which is commutative, associative and idempotent. A sequence CRDT gives every character a unique id and inserts relative to ids, with a deterministic tie-break. I’d use a library like Yjs or Automerge, especially for offline support, and keep cursors and presence as separate, short-lived state.',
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
