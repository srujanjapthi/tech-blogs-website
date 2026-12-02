import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: links between members, with and without a group ---------- */

const mAsha: DiagramNode = {
  id: 'asha',
  label: 'asha: User',
  kind: 'object',
  x: 200,
  y: 80,
  info: 'Asha, who lives in A-102. One member of the residents’ group.',
};

const mRavi: DiagramNode = {
  id: 'ravi',
  label: 'ravi: User',
  kind: 'object',
  x: 600,
  y: 80,
  info: 'Ravi, the society secretary. He posts most of the notices.',
};

const mMeera: DiagramNode = {
  id: 'meera',
  label: 'meera: User',
  kind: 'object',
  x: 600,
  y: 340,
  hidden: true,
  info: 'Meera, from B-204. The neighbor who missed the water notice.',
};

const mKabir: DiagramNode = {
  id: 'kabir',
  label: 'kabir: User',
  kind: 'object',
  x: 200,
  y: 340,
  hidden: true,
  info: 'Kabir, a fourth member, from C-301.',
};

const mRoom: DiagramNode = {
  id: 'room',
  label: 'room: ChatRoom',
  kind: 'object',
  x: 400,
  y: 210,
  w: 160,
  hidden: true,
  info: 'The group itself: the mediator. Every member is linked to it, and to nothing else.',
};

const mNeha: DiagramNode = {
  id: 'neha',
  label: 'neha: User',
  kind: 'object',
  x: 720,
  y: 210,
  hidden: true,
  info: 'Neha, who has just moved into C-302 and joins the group.',
};

/* ---------- Diagram 2: the structure ---------- */

const cUser: DiagramNode = {
  id: 'user',
  label: 'User',
  kind: 'class',
  x: 180,
  y: 260,
  members: [
    '- name: String',
    '- room: ChatMediator',
    '---',
    '+ getName(): String',
    '+ send(text: String): void',
    '+ receive(from: String, text: String): void',
  ],
  info: '**User** is one member of the group, a colleague in the pattern’s terms. It can send and receive messages. It holds a reference to a `ChatMediator`, and to no other user.',
};

const cMediator: DiagramNode = {
  id: 'med',
  label: 'ChatMediator',
  kind: 'class',
  stereotype: 'interface',
  x: 600,
  y: 70,
  hidden: true,
  members: ['+ join(user: User): void', '+ send(from: User, text: String): void'],
  info: '**ChatMediator** is what a member may ask of a group: let me join, and send this message for me.',
};

const cRoom: DiagramNode = {
  id: 'room',
  label: 'ChatRoom',
  kind: 'class',
  x: 600,
  y: 300,
  hidden: true,
  members: [
    '- members: List<User>',
    '- muted: Set<User>',
    '---',
    '+ join(user: User): void',
    '+ send(from: User, text: String): void',
    '+ mute(user: User): void',
  ],
  info: '**ChatRoom** is the group, the concrete mediator. It knows every member and holds all the rules: who receives a message, who is muted, what a join announces.',
};

/* ---------- Diagram 3: one message, then a muted member ---------- */

const rCode: DiagramNode = {
  id: 'code',
  label: 'Your code',
  sublabel: 'the main method',
  kind: 'generic',
  x: 130,
  y: 70,
  w: 150,
  info: 'The code that creates the group and its members. It stands in for the taps: Ravi pressing Send, the admin pressing Mute.',
};

const rRavi: DiagramNode = {
  id: 'ravi',
  label: 'ravi: User',
  kind: 'object',
  x: 130,
  y: 230,
  info: 'Ravi, the secretary. He knows the group, and nobody else.',
};

const rRoom: DiagramNode = {
  id: 'room',
  label: 'room: ChatRoom',
  kind: 'object',
  x: 400,
  y: 230,
  w: 160,
  info: 'The group. It holds the member list and the muted set, and decides who receives each message.',
};

const rAsha: DiagramNode = {
  id: 'asha',
  label: 'asha: User',
  kind: 'object',
  x: 680,
  y: 110,
  info: 'Asha. She receives messages from the group without knowing who else is in it.',
};

const rMeera: DiagramNode = {
  id: 'meera',
  label: 'meera: User',
  kind: 'object',
  x: 680,
  y: 340,
  info: 'Meera. In this walk-through she joins the group, and later she posts an ad and the admin mutes her.',
};

const ROOM_STATE = 'members = [asha, ravi, meera]\nmuted   = {}';
const WATER = 'No water on Sunday, 10 am to 2 pm';
const JOINED = ['Asha sees room: Ravi joined', 'Asha sees room: Meera joined', 'Ravi sees room: Meera joined'];

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'The water tank at Lotus Apartments is being cleaned on Sunday, so there will be no water from 10 am to 2 pm. Ravi, the society secretary, must tell all 40 flats. Years ago he sent the notice 40 times, one flat at a time, and someone was always missed. Once it was Meera in B-204, who found out with shampoo in her hair.\n\nNow Ravi posts once in the residents’ WhatsApp group, and the group delivers it to everyone. Let’s build a group chat and see why that matters, starting where most first versions start: every member talks to every other member directly.',
    },
    { kind: 'heading', text: 'The first version: everyone knows everyone' },
    {
      kind: 'text',
      text: 'In our app, a member is a `User`. The first version gives each user a list of the other members, called contacts. Sending a message means walking that list and handing the message to each contact.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'User.java',
      caption: 'The problem: every user keeps track of every other user.',
      code: `import java.util.ArrayList;
import java.util.List;

public class User {
    private final String name;
    private final List<User> contacts = new ArrayList<>();

    public User(String name) {
        this.name = name;
    }

    public String getName() {
        return name;
    }

    public void connect(User other) {
        contacts.add(other);
        other.contacts.add(this);
    }

    public void send(String text) {
        for (User contact : contacts) {
            contact.receive(name, text);
        }
    }

    public void receive(String from, String text) {
        System.out.println(name + " sees " + from + ": " + text);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'user.ts',
          code: `class User {
  private readonly name: string;
  private readonly contacts: User[] = [];

  constructor(name: string) {
    this.name = name;
  }

  getName(): string {
    return this.name;
  }

  connect(other: User): void {
    this.contacts.push(other);
    other.contacts.push(this);
  }

  send(text: string): void {
    for (const contact of this.contacts) {
      contact.receive(this.name, text);
    }
  }

  receive(from: string, text: string): void {
    console.log(\`\${this.name} sees \${from}: \${text}\`);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Notice `connect`: it adds the link in both directions. And `send` has no idea what a group is. It just loops over whoever this user is connected to.\n\nNow three neighbors set up their “group” by hand.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'Three users need three connections, made by hand.',
      code: `User asha = new User("Asha");
User ravi = new User("Ravi");
User meera = new User("Meera");
asha.connect(ravi);
asha.connect(meera);
ravi.connect(meera); // forget this line, and Ravi and Meera never hear each other

ravi.send("No water on Sunday, 10 am to 2 pm");

// Output:
// Asha sees Ravi: No water on Sunday, 10 am to 2 pm
// Meera sees Ravi: No water on Sunday, 10 am to 2 pm`,
      alternatives: [
        {
          language: 'ts',
          code: `const asha = new User('Asha');
const ravi = new User('Ravi');
const meera = new User('Meera');
asha.connect(ravi);
asha.connect(meera);
ravi.connect(meera); // forget this line, and Ravi and Meera never hear each other

ravi.send('No water on Sunday, 10 am to 2 pm');

// Output:
// Asha sees Ravi: No water on Sunday, 10 am to 2 pm
// Meera sees Ravi: No water on Sunday, 10 am to 2 pm`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** Three people needed three `connect` calls before anyone could talk. Ravi’s notice reached Asha and Meera only because both were in his contacts. Skip the last `connect`, and Meera misses the water notice again.\n\nThat is three people. Lotus Apartments has 40 flats.',
    },
    {
      kind: 'list',
      items: [
        '**The links multiply.** With n members there are n × (n − 1) / 2 connections. Ten members need 45; the 40 flats need 780. Every newcomer must be connected to everyone already there.',
        '**Rules have no home.** Meera starts posting her saree sale every morning, and the admin wants to mute her. Where does that check go? Into every user’s `send`, and they must all agree. The same goes for “Neha joined” announcements.',
        '**Users cannot be reused.** Each `User` is tied to a web of other users. You cannot drop one into another group without dragging the web along.',
      ],
    },
    {
      kind: 'text',
      text: 'Three problems, one root: members talk to each other directly. **The fix is to stop them talking to each other at all.**',
    },
    { kind: 'heading', text: 'Let the group do the talking' },
    {
      kind: 'text',
      text: 'Look at what the residents’ group really does. Ravi sends nothing to Asha or Meera. He sends one message to the group, and the group delivers it to each member. Rules such as who may post belong to the group too.\n\nThis idea is the **Mediator** pattern: one object in the middle that handles how a group of objects interact. The *Design Patterns* book (1994) says it keeps those objects from referring to each other directly, so their interaction can change in one place.',
    },
    {
      kind: 'table',
      caption: 'The residents’ group, part by part.',
      columns: ['In the residents’ group', 'In the pattern', 'In our code'],
      rows: [
        ['The group', 'The **mediator**: the one object everyone talks through', '`ChatRoom`'],
        ['Ravi, Asha, Meera', '**Colleagues**: the objects being coordinated', '`User`'],
        ['Ravi posts a notice', 'A colleague hands a message to the mediator', '`room.send(this, text)`'],
        ['Everyone except Ravi sees it', 'The mediator decides who hears what', 'The loop in `ChatRoom.send`'],
        ['The admin mutes Meera', 'A rule, kept in one place', '`room.mute(meera)`'],
      ],
    },
    {
      kind: 'text',
      text: 'In code, the group is a `ChatRoom`. **Members talk to the group. Only the group talks to members.**',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Mediator', meaning: 'The object in the middle that handles how a group of objects interact, so they never refer to each other. Here, `ChatRoom`.' },
        { term: 'Colleague', meaning: 'One of the objects that talk through the mediator, like each resident. Here, `User`.' },
        { term: 'Many-to-many', meaning: 'Every object may need to reach every other one. A mediator turns this into one-to-many.' },
      ],
    },
    { kind: 'heading', text: 'From a web to a star' },
    {
      kind: 'text',
      text: 'Before any code, look at the links between objects. Count the lines as neighbors arrive.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Direct links versus a mediator',
        width: 800,
        height: 420,
        nodes: [mAsha, mRavi, mMeera, mKabir, mRoom, mNeha],
        edges: [
          { id: 'a-r', from: 'asha', to: 'ravi', both: true },
          { id: 'a-m', from: 'asha', to: 'meera', both: true, hidden: true },
          { id: 'r-m', from: 'ravi', to: 'meera', both: true, hidden: true },
          { id: 'a-k', from: 'asha', to: 'kabir', both: true, hidden: true },
          { id: 'r-k', from: 'ravi', to: 'kabir', both: true, hidden: true },
          { id: 'm-k', from: 'meera', to: 'kabir', both: true, hidden: true },
          { id: 'a-room', from: 'asha', to: 'room', both: true, hidden: true },
          { id: 'r-room', from: 'ravi', to: 'room', both: true, hidden: true },
          { id: 'm-room', from: 'meera', to: 'room', both: true, hidden: true },
          { id: 'k-room', from: 'kabir', to: 'room', both: true, hidden: true },
          { id: 'n-room', from: 'neha', to: 'room', both: true, hidden: true },
        ],
        steps: [
          {
            title: 'Two neighbors, one link',
            caption: 'Asha and Ravi swap numbers. Each holds a reference to the other: one connection.',
            focus: ['asha', 'ravi'],
            activeEdges: ['a-r'],
          },
          {
            title: 'Meera joins in',
            caption: 'Meera must be connected to both Asha and Ravi. Two new links, three in total. Miss one, and she misses the notices.',
            show: ['meera', 'a-m', 'r-m'],
            focus: ['meera', 'asha', 'ravi'],
            activeEdges: ['a-m', 'r-m'],
          },
          {
            title: 'Kabir joins in',
            caption: 'Kabir needs three new links, one to each person already there. Six in total. Every newcomer costs one link per existing member.',
            show: ['kabir', 'a-k', 'r-k', 'm-k'],
            focus: ['kabir', 'asha', 'ravi', 'meera'],
            activeEdges: ['a-k', 'r-k', 'm-k'],
            inspect: [
              {
                label: 'Links for n members: n(n-1)/2',
                content: 'members   links\n      2       1\n      4       6\n     10      45\n     40     780',
                language: 'text',
              },
            ],
          },
          {
            title: 'Everyone knows everyone',
            caption: 'Each member stores a list of all the others. A rule such as “muted members cannot post” would have to be checked inside every one of them.',
            focus: ['asha'],
            activeEdges: ['a-r', 'a-m', 'a-k'],
            inspect: [{ label: 'asha', content: 'contacts = [ravi, meera, kabir]', language: 'text' }],
          },
          {
            title: 'Make a group',
            caption: 'Remove the direct links. Each member now holds one reference, to the group, and the group holds the member list. Four members, four links.',
            hide: ['a-r', 'a-m', 'r-m', 'a-k', 'r-k', 'm-k'],
            show: ['room', 'a-room', 'r-room', 'm-room', 'k-room'],
            focus: ['room', 'asha', 'ravi', 'meera', 'kabir'],
            activeEdges: ['a-room', 'r-room', 'm-room', 'k-room'],
            inspect: [
              { label: 'asha', content: 'room = room', language: 'text' },
              { label: 'room', content: 'members = [asha, ravi, meera, kabir]', language: 'text' },
            ],
          },
          {
            title: 'Neha moves in',
            caption: 'Neha joins with one link, to the group. With direct links she would have needed four. No existing member changes at all.',
            show: ['neha', 'n-room'],
            focus: ['neha', 'room'],
            activeEdges: ['n-room'],
            inspect: [{ label: 'room', content: 'members = [asha, ravi, meera, kabir, neha]', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'The web became a star. **With direct links, each newcomer costs one link per member. With a mediator, one link.**',
    },
    { kind: 'heading', text: 'The parts of the pattern' },
    {
      kind: 'text',
      text: 'The pattern has three parts:',
    },
    {
      kind: 'list',
      items: [
        '**Mediator** (an interface): the few operations colleagues may call. Here: `join` and `send`.',
        '**Concrete mediator**: holds references to the colleagues and the coordination rules. Here: `ChatRoom`.',
        '**Colleagues**: the objects being coordinated. Each knows the mediator through its interface, and does not know the other colleagues. Here: `User`.',
      ],
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Mediator: the structure',
        width: 800,
        height: 420,
        nodes: [cUser, cMediator, cRoom],
        edges: [
          { id: 'user-med', from: 'user', to: 'med', relation: 'association', label: 'room', toLabel: '1', hidden: true },
          { id: 'room-med', from: 'room', to: 'med', relation: 'implements', hidden: true },
          { id: 'room-user', from: 'room', to: 'user', relation: 'aggregation', fromLabel: '1', toLabel: '0..*', hidden: true },
        ],
        steps: [
          {
            title: 'The colleague',
            caption: '`User` is one resident. It can send and receive messages. Its `room` field is typed `ChatMediator`, an interface, not a concrete group class.',
            focus: ['user'],
          },
          {
            title: 'The mediator contract',
            caption: '`ChatMediator` lists what a member may ask of a group: `join` it, and `send` a message through it.',
            show: ['med'],
            focus: ['med'],
          },
          {
            title: 'Each member knows one group',
            caption: 'An association: every `User` holds exactly one `ChatMediator`. When Ravi sends, his object calls `room.send(this, text)` and its job is done.',
            show: ['user-med'],
            focus: ['user', 'med'],
            activeEdges: ['user-med'],
          },
          {
            title: 'The concrete mediator',
            caption: '`ChatRoom` implements `ChatMediator`. It also has `mute`, which is not in the interface. Members cannot mute each other. Only the code that runs the group, acting for the admin, can.',
            show: ['room', 'room-med'],
            focus: ['room', 'med'],
            activeEdges: ['room-med'],
          },
          {
            title: 'The group holds the members',
            caption: 'The hollow diamond is aggregation: a group has any number of members, and a member can exist outside any group. The muted set holds some of these same users.',
            show: ['room-user'],
            focus: ['room', 'user'],
            activeEdges: ['room-user'],
          },
          {
            title: 'The line that is not there',
            caption: 'No line joins `User` to `User`. Members know the group; the group knows the members. Every rule about who hears what lives in `ChatRoom`.',
            focus: ['user', 'med', 'room'],
            activeEdges: ['user-med', 'room-med', 'room-user'],
            inspect: [
              {
                label: 'Who knows whom',
                content: 'User      -> ChatMediator (one)\nChatRoom  -> User (all members)\nUser      -> User (never)',
                language: 'text',
              },
            ],
          },
        ],
      },
    },
    { kind: 'heading', text: 'Building it' },
    {
      kind: 'text',
      text: 'The mediator interface comes first. It is small on purpose: it holds only what a member needs from the group.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'ChatMediator.java',
      caption: 'What a member may ask of a group.',
      code: `public interface ChatMediator {
    void join(User user);

    void send(User from, String text);
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'chatMediator.ts',
          code: `interface ChatMediator {
  join(user: User): void;
  send(from: User, text: string): void;
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`send` takes the sender, so the group knows whom to skip and whose mute to check. Now the member shrinks: the contact list and `connect` are gone.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'User.java',
      caption: 'The colleague: it knows the mediator, and no other user.',
      code: `public class User {
    private final String name;
    private final ChatMediator room;

    public User(String name, ChatMediator room) {
        this.name = name;
        this.room = room;
    }

    public String getName() {
        return name;
    }

    public void send(String text) {
        room.send(this, text);
    }

    public void receive(String from, String text) {
        System.out.println(name + " sees " + from + ": " + text);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'user.ts',
          code: `class User {
  private readonly name: string;
  private readonly room: ChatMediator;

  constructor(name: string, room: ChatMediator) {
    this.name = name;
    this.room = room;
  }

  getName(): string {
    return this.name;
  }

  send(text: string): void {
    this.room.send(this, text);
  }

  receive(from: string, text: string): void {
    console.log(\`\${this.name} sees \${from}: \${text}\`);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`send` is now one line. It hands the message to the group, passing `this` as the sender. `receive` still prints, because showing a message on your own screen is your own job.\n\nNext, the group. Every rule lives here. Joining announces the newcomer. Sending delivers to every member except the sender. A muted member gets a notice instead, and nobody else hears anything.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'ChatRoom.java',
      caption: 'The mediator: all the rules about who hears what, in one class.',
      code: `import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

public class ChatRoom implements ChatMediator {
    private final List<User> members = new ArrayList<>();
    private final Set<User> muted = new HashSet<>();

    @Override
    public void join(User user) {
        for (User member : members) {
            member.receive("room", user.getName() + " joined");
        }
        members.add(user);
    }

    @Override
    public void send(User from, String text) {
        if (!members.contains(from)) {
            throw new IllegalStateException(from.getName() + " has not joined this room");
        }
        if (muted.contains(from)) {
            from.receive("room", "you are muted");
            return;
        }
        for (User member : members) {
            if (member != from) {
                member.receive(from.getName(), text);
            }
        }
    }

    public void mute(User user) {
        muted.add(user);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'chatRoom.ts',
          code: `class ChatRoom implements ChatMediator {
  private readonly members: User[] = [];
  private readonly muted = new Set<User>();

  join(user: User): void {
    for (const member of this.members) {
      member.receive('room', \`\${user.getName()} joined\`);
    }
    this.members.push(user);
  }

  send(from: User, text: string): void {
    if (!this.members.includes(from)) {
      throw new Error(\`\${from.getName()} has not joined this room\`);
    }
    if (this.muted.has(from)) {
      from.receive('room', 'you are muted');
      return;
    }
    for (const member of this.members) {
      if (member !== from) {
        member.receive(from.getName(), text);
      }
    }
  }

  mute(user: User): void {
    this.muted.add(user);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Read `send` from the top. A user who never joined is a programming mistake, so it throws. Next comes the mute check. Only then does it deliver, skipping the sender. `join` announces first and adds second, so nobody is told about their own arrival. The muted set compares users by identity, meaning “the very same object”, which is right because each resident is one `User`.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Main.java',
      caption: 'Three residents, one group, one muted member.',
      code: `public class Main {
    public static void main(String[] args) {
        ChatRoom room = new ChatRoom();
        User asha = new User("Asha", room);
        User ravi = new User("Ravi", room);
        User meera = new User("Meera", room);
        room.join(asha);
        room.join(ravi);
        room.join(meera);

        ravi.send("No water on Sunday, 10 am to 2 pm");

        room.mute(meera);
        meera.send("Saree sale today, 20% off");
    }
}

// Output:
// Asha sees room: Ravi joined
// Asha sees room: Meera joined
// Ravi sees room: Meera joined
// Asha sees Ravi: No water on Sunday, 10 am to 2 pm
// Meera sees Ravi: No water on Sunday, 10 am to 2 pm
// Meera sees room: you are muted`,
      alternatives: [
        {
          language: 'ts',
          filename: 'main.ts',
          code: `const room = new ChatRoom();
const asha = new User('Asha', room);
const ravi = new User('Ravi', room);
const meera = new User('Meera', room);
room.join(asha);
room.join(ravi);
room.join(meera);

ravi.send('No water on Sunday, 10 am to 2 pm');

room.mute(meera);
meera.send('Saree sale today, 20% off');

// Output:
// Asha sees room: Ravi joined
// Asha sees room: Meera joined
// Ravi sees room: Meera joined
// Asha sees Ravi: No water on Sunday, 10 am to 2 pm
// Meera sees Ravi: No water on Sunday, 10 am to 2 pm
// Meera sees room: you are muted`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** The first three lines are join announcements: Asha hears about Ravi and Meera, Ravi only about Meera. Ravi’s notice then reached both neighbors without Ravi knowing either of them. After the mute, Meera’s ad reached nobody. The mute rule touched one class, `ChatRoom`, and `User` did not change.\n\nHere are Meera’s join and the last two messages, call by call.',
    },
    { kind: 'heading', text: 'A message goes through the group' },
    {
      kind: 'diagram',
      diagram: {
        title: 'Messages through the mediator',
        width: 800,
        height: 400,
        nodes: [rCode, rRavi, rRoom, rAsha, rMeera],
        edges: [
          { id: 'code-ravi', from: 'code', to: 'ravi' },
          { id: 'code-room', from: 'code', to: 'room' },
          { id: 'ravi-room', from: 'ravi', to: 'room' },
          { id: 'room-asha', from: 'room', to: 'asha' },
          { id: 'room-meera', from: 'room', to: 'meera' },
        ],
        steps: [
          {
            title: 'Two residents so far',
            caption: 'Asha and Ravi have joined, and Asha was told when Ravi arrived. Meera’s object exists and already knows the group, but she is not a member yet. Only the group holds the member list.',
            focus: ['room', 'ravi', 'asha'],
            activeEdges: ['ravi-room', 'room-asha'],
            inspect: [
              { label: 'room', content: 'members = [asha, ravi]\nmuted   = {}', language: 'text' },
              { label: 'Console', content: JOINED.slice(0, 1).join('\n'), language: 'text' },
            ],
          },
          {
            title: 'Meera joins',
            caption: 'Your code calls `room.join(meera)`. Meera does not contact Asha or Ravi; joining is the group’s job.',
            focus: ['code', 'room'],
            activeEdges: ['code-room'],
            packets: [{ path: ['code', 'room'], label: 'join(meera)' }],
          },
          {
            title: 'The group announces her',
            caption: 'The group walks its member list and tells each member already there: first Asha, then Ravi. Meera is not on the list yet, so she is not told about her own arrival.',
            focus: ['room', 'asha', 'ravi'],
            activeEdges: ['room-asha', 'ravi-room'],
            packets: [
              { path: ['room', 'asha'], label: 'receive(…)', tone: 'data' },
              { path: ['room', 'ravi'], label: 'receive(…)', tone: 'data', delay: 1 },
            ],
            inspect: [{ label: 'Console', content: JOINED.join('\n'), language: 'text' }],
          },
          {
            title: 'Then adds her',
            caption: 'Only after announcing does the group add Meera to its list. Three residents, each holding one reference to the group.',
            focus: ['room', 'ravi', 'asha', 'meera'],
            activeEdges: ['ravi-room', 'room-asha', 'room-meera'],
            nodeState: { meera: { tone: 'ok', badge: 'joined' } },
            inspect: [{ label: 'room', content: ROOM_STATE, language: 'text' }],
          },
          {
            title: 'Ravi presses Send',
            caption: `Ravi types the water notice and taps Send, so your code calls \`ravi.send("${WATER}")\`.`,
            focus: ['code', 'ravi'],
            activeEdges: ['code-ravi'],
            packets: [{ path: ['code', 'ravi'], label: 'send(text)' }],
          },
          {
            title: 'Ravi hands it to the group',
            caption: 'Ravi does not know who else is in the group. He calls `room.send(this, text)`, passing himself as the sender, and his part is over.',
            focus: ['ravi', 'room'],
            activeEdges: ['ravi-room'],
            packets: [{ path: ['ravi', 'room'], label: 'send(ravi, …)' }],
          },
          {
            title: 'The group delivers to Asha',
            caption: 'The group checks its rules: Ravi is a member and is not muted. It walks the member list and calls `receive` on Asha.',
            focus: ['room', 'asha'],
            activeEdges: ['room-asha'],
            packets: [{ path: ['room', 'asha'], label: 'receive(…)', tone: 'data' }],
            inspect: [{ label: 'Console', content: [...JOINED, `Asha sees Ravi: ${WATER}`].join('\n'), language: 'text' }],
          },
          {
            title: 'And to Meera, but not to Ravi',
            caption: 'Next in the list is Ravi, the sender, so the group skips him. Then it delivers to Meera. This time she gets the notice.',
            focus: ['room', 'meera'],
            activeEdges: ['room-meera'],
            packets: [{ path: ['room', 'meera'], label: 'receive(…)', tone: 'data' }],
            inspect: [{ label: 'Console', content: [...JOINED, `Asha sees Ravi: ${WATER}`, `Meera sees Ravi: ${WATER}`].join('\n'), language: 'text' }],
          },
          {
            title: 'The admin mutes Meera',
            caption: 'Meera has posted her saree sale for the fifth morning in a row. The admin taps Mute, so your code calls `room.mute(meera)`. Only the group changes. Meera’s object, and every other member, stays exactly as it was.',
            focus: ['code', 'room'],
            activeEdges: ['code-room'],
            packets: [{ path: ['code', 'room'], label: 'mute(meera)' }],
            inspect: [{ label: 'room', content: 'members = [asha, ravi, meera]\nmuted   = {meera}', language: 'text' }],
          },
          {
            title: 'Meera tries to post',
            caption: 'Meera’s `send` works the same as before: it calls `room.send(this, text)`. Her object has no idea she is muted. The group does.',
            focus: ['meera', 'room'],
            activeEdges: ['room-meera'],
            packets: [{ path: ['meera', 'room'], label: 'send(meera, …)' }],
          },
          {
            title: 'The group refuses',
            caption: 'Meera is in the muted set. The group sends her a notice and delivers nothing to Asha or Ravi. The whole mute rule lives in the group, and no `User` changed.',
            focus: ['room', 'meera'],
            activeEdges: ['room-meera'],
            nodeState: { meera: { tone: 'warn', badge: 'muted' } },
            packets: [{ path: ['room', 'meera'], label: 'you are muted', tone: 'error' }],
            inspect: [
              {
                label: 'Console',
                content: [...JOINED, `Asha sees Ravi: ${WATER}`, `Meera sees Ravi: ${WATER}`, 'Meera sees room: you are muted'].join('\n'),
                language: 'text',
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**A member never needs to know who else is listening. That is the group’s job.**',
    },
    {
      kind: 'think',
      question: 'Does a `User` need a reference to the group at all? The code that runs the app could call `room.send(ravi, "...")` directly.',
      answer: 'It does not have to. Without the reference, `User` would know nothing about groups, and one person could be in several groups without any change to the class. The cost is that callers must always name the group and the sender. Keeping the reference gives the handy `ravi.send(text)`, and it is still typed as the `ChatMediator` interface, so tests can pass a fake group. Both designs are Mediator, because members never talk to each other directly. For a person in many groups, a common choice is `send(room, text)`, or a separate object per membership.',
    },
    { kind: 'heading', text: 'The cost: a mediator can grow into a God object' },
    {
      kind: 'text',
      text: 'A mediator moves complexity; it does not remove it. All the rules once spread across the members now sit in one class. Every new feature is one more method in `ChatRoom`: typing indicators, read receipts, polls, slow mode. After a year, it can become the class that knows everything and that everyone is afraid to change. [Design anti-patterns](lesson:design-anti-patterns) calls this a God object.\n\nKeep a mediator to coordination: deciding who is told what. Formatting a message belongs in a formatter, and chat history in a repository. When one mediator handles unrelated rules, split it. **A mediator decides who hears what. It should not do everyone’s work.**',
    },
    { kind: 'heading', text: 'Mediator, Observer and Facade' },
    {
      kind: 'text',
      text: 'Three patterns sit in the middle of several objects, and they are easy to confuse.\n\n[Observer](lesson:observer) lets objects subscribe to one subject and hear when it changes. Mediators are often built with it: the colleagues notify the mediator, and the mediator notifies the others. An **event bus** goes one step further. Components post events to the bus and subscribe to the events they care about, and never refer to each other. Guava’s `EventBus` is a well-known Java example. Its own documentation now says "We recommend against using EventBus", partly because it does not pass exceptions back to the code that posted the event.\n\n[Facade](lesson:facade) also stands in front of a group of classes, but traffic goes one way, and the classes behind it do not know it exists.',
    },
    {
      kind: 'table',
      caption: 'Three patterns that sit between objects.',
      columns: ['', 'Mediator', 'Observer', 'Facade'],
      rows: [
        ['Problem it solves', 'Many objects that would otherwise all talk to each other', 'Many objects that must react when one object changes', 'Callers that need a simple way into a complicated subsystem'],
        ['Direction of calls', 'Both ways: colleagues call the mediator, the mediator calls colleagues', 'One way: subject notifies subscribers', 'One way: callers call the facade'],
        ['Do the others know it?', 'Yes, every colleague knows the mediator', 'Subscribers know the subject; the subject knows only a listener interface', 'No, the subsystem does not know the facade'],
        ['Where the rules live', 'In the mediator', 'In each subscriber', 'In the subsystem; the facade only delegates'],
      ],
    },
    { kind: 'heading', text: 'Where you see it' },
    {
      kind: 'list',
      items: [
        '**Forms and dialogs.** Ticking “I am registering a business” on a sign-up form shows a GSTIN box. Wiring widgets to each other would tie every widget to that one form. Instead, each widget tells the form “I changed”, and the form, acting as the mediator, updates the others. The widgets stay reusable in any form.',
        '**Group chats and group calls.** Messages go to a group, which decides who receives them, as in this lesson.',
        '**Air traffic control.** Planes near an airport do not radio each other to agree who lands first. Every pilot talks to the control tower, and the tower tells each plane when to land, wait or take off. Simplified: a tower handles only the area around its airport, not the whole flight.',
      ],
    },
    { kind: 'heading', text: 'When to use it, and when not' },
    {
      kind: 'list',
      items: [
        '**Use it** when a group of objects talk to each other in many ways, and the links have become hard to follow or change.',
        '**Use it** when a class cannot be reused because it is wired to too many specific neighbors.',
        '**Use it** when the rules for how objects interact change more often than the objects do.',
        '**Skip it** for two or three objects with a simple, stable relationship. A direct call is easier to read.',
        '**Know the costs.** The mediator can grow into a God object, and every interaction depends on it, so a bug there affects everyone.',
      ],
    },
    { kind: 'heading', text: 'Related patterns' },
    {
      kind: 'list',
      items: [
        '[Observer](lesson:observer): how colleagues usually notify a mediator, and the base of event buses.',
        '[Facade](lesson:facade): one object in front of many, but one-way and unseen by the classes behind it.',
        '[Chain of Responsibility](lesson:chain-of-responsibility): passes a request along a line until someone handles it. A mediator sends it to a center that decides.',
        '[Dependency inversion](lesson:dependency-inversion): members depend on the `ChatMediator` interface, not on `ChatRoom`, so the group can be replaced or faked in tests.',
      ],
    },
  ],
  takeaways: [
    'Mediator stops a group of objects from referring to each other. Like residents in a WhatsApp group, they talk only through one object in the middle.',
    'The many-to-many web of n(n-1)/2 links becomes a star: one link per object.',
    'Interaction rules, such as who receives a message or who is muted, live in the mediator, so changing them touches one class.',
    'Colleagues should know the mediator through an interface, which keeps them reusable and testable.',
    'The main risk is a mediator that grows into a God object. Keep it to coordination, and split it when it handles unrelated rules.',
  ],
  explainIt:
    'Mediator replaces direct links between a group of objects with one object in the middle, like a WhatsApp group where members post to the group instead of messaging each other. Without it, each chat user holds a list of every other user, and rules like muting have no home. With it, each `User` knows only a `ChatMediator` interface and calls `room.send(this, text)`, and the `ChatRoom` decides who receives each message. Adding a member or a rule changes the room, not the users, and users can be tested with a fake mediator. The trade-off is that the mediator can grow into a God object, so I keep it focused on coordination. It differs from Observer, which broadcasts changes from one subject, and from Facade, a one-way front door to a subsystem.',
  references: [
    {
      title: 'Mediator',
      url: 'https://refactoring.guru/design-patterns/mediator',
      source: 'Refactoring.Guru',
      note: 'The pattern with a form-dialog example, the air traffic control analogy, and its relations to Observer and Facade.',
    },
    {
      title: 'Class EventBus',
      url: 'https://guava.dev/releases/snapshot-jre/api/docs/com/google/common/eventbus/EventBus.html',
      source: 'Guava API documentation (Google)',
      note: 'A real event bus, with the maintainers’ own reasons for recommending newer alternatives.',
    },
  ],
});
