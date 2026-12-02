import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ------------------------------------------------------------------ */
/* Diagram 1: the app breaks when it moves to a shared server           */
/* ------------------------------------------------------------------ */

const laptop: DiagramNode = {
  id: 'laptop',
  label: 'Maya’s laptop',
  sublabel: 'macOS, Node.js 22',
  kind: 'user',
  x: 120,
  y: 150,
  w: 170,
  info: 'Where Maya writes and tests notes-api. It runs macOS and has Node.js 22 installed, so the app works here.',
};

const notesApp: DiagramNode = {
  id: 'notes',
  label: 'notes-api',
  sublabel: 'needs Node.js 22',
  kind: 'service',
  x: 455,
  y: 105,
  w: 160,
  hidden: true,
  info: 'Acme’s notes API, copied to the server as source code plus npm packages. It uses a JavaScript feature that only exists in Node.js 21 and later.',
};

const billingApp: DiagramNode = {
  id: 'billing',
  label: 'billing',
  sublabel: 'needs Node.js 20',
  kind: 'service',
  x: 645,
  y: 105,
  w: 160,
  info: 'An older Acme app that already lives on this server. One of its npm packages contains compiled code that was built for Node.js 20.',
};

const runtime: DiagramNode = {
  id: 'runtime',
  label: 'Node.js on the server',
  sublabel: 'one version for the whole machine',
  kind: 'generic',
  x: 550,
  y: 235,
  w: 340,
  info: 'The Node.js installed on the server’s operating system. Every app on the machine that runs `node` gets this same version, whether it likes it or not.',
};

/* ------------------------------------------------------------------ */
/* Diagram 2: each app ships with its own environment                   */
/* ------------------------------------------------------------------ */

const laptop2: DiagramNode = {
  id: 'laptop',
  label: 'Maya’s laptop',
  sublabel: 'has Docker',
  kind: 'user',
  x: 110,
  y: 170,
  w: 160,
  info: 'Maya’s laptop again. This time she has Docker installed, so she can pack the app and its whole environment into one package.',
};

const pkg: DiagramNode = {
  id: 'pkg',
  label: 'notes-api:1.4.2',
  sublabel: 'app + Node.js 22',
  kind: 'file',
  x: 330,
  y: 170,
  w: 170,
  hidden: true,
  info: 'The packed tiffin, called an **image**. It holds the app code, its npm packages, Node.js 22 and the Linux files they need. The part after the colon, `1.4.2`, is a version label.',
};

const engine: DiagramNode = {
  id: 'engine',
  label: 'Docker',
  sublabel: 'runs each package as a container',
  kind: 'server',
  x: 630,
  y: 255,
  w: 260,
  info: 'Docker installed on the server. The server no longer needs Node.js at all. Docker starts each package as a container, and each container brings its own Node.js.',
};

const cNotes: DiagramNode = {
  id: 'cnotes',
  label: 'notes-api',
  sublabel: 'Node.js 22',
  kind: 'container',
  x: 555,
  y: 110,
  w: 140,
  hidden: true,
  info: 'notes-api running as a container. It sees only the files from its own package, including Node.js 22.',
};

const cBilling: DiagramNode = {
  id: 'cbilling',
  label: 'billing',
  sublabel: 'Node.js 20',
  kind: 'container',
  x: 710,
  y: 110,
  w: 140,
  hidden: true,
  info: 'billing running as its own container, from its own package with Node.js 20. It can’t see notes-api’s files, and notes-api can’t see its files.',
};

// Node prints a caret under the column where the error happened.
const caret = `${' '.repeat(23)}^`;

const packageJson = `{
  "name": "notes-api",
  "version": "1.4.2",
  "scripts": {
    "start": "node server.js"
  },
  "engines": {
    "node": ">=22"
  },
  "dependencies": {
    "pg": "^8.13.1"
  }
}`;

const dockerfile = `FROM node:22-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY . .
EXPOSE 3000
CMD ["node", "server.js"]`;

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'It’s Friday, 6 pm, at Acme. Maya has spent two weeks building **notes-api**, the backend of a small note-taking app. On her laptop, every request works. She copies it to the company server, opens the app to check, and the very first request crashes it.\n\nThe code on the server is exactly the code on her laptop. So what changed? Everything *around* the code. Developers hit this so often that it has a name: “it works on my machine”. Let’s see exactly why it happens, and then how containers fix it by shipping the app together with everything it needs.',
    },
    { kind: 'heading', text: 'A few words first' },
    {
      kind: 'text',
      text: 'Your laptop runs an **operating system** (OS): macOS, Windows or Linux. The OS looks after the hardware and starts your programs. A program that’s running is called a **process**.\n\nA **server** is simply a computer that runs programs for other computers over a network, and most servers run Linux. A program on a server waits for requests on a **port**. A port is a number that tells the OS which program should get the incoming network traffic. notes-api waits on port 3000. [Client and Server](lesson:system-design/client-server) has the fuller picture.',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Runtime', meaning: 'The program that runs your code. For JavaScript on a server, that’s usually Node.js. Your code only works on runtime versions that support every feature it uses.' },
        { term: 'Dependency', meaning: 'Anything your app needs that you didn’t write: npm packages, the runtime itself, and system libraries that come with the OS.' },
        { term: 'Environment', meaning: 'Everything around your code on one machine: the OS, the installed runtime and library versions, settings and files.' },
        { term: 'Container', meaning: 'An app running from a sealed package that holds its code and its dependencies, kept apart from other apps on the same machine.' },
        { term: 'Docker', meaning: 'The most widely used tool for building those packages and running them as containers.' },
      ],
    },
    { kind: 'heading', text: 'Your code is only part of the app' },
    {
      kind: 'text',
      text: 'Ask what notes-api needs to answer a single request, and the list is longer than you might expect.',
    },
    {
      kind: 'list',
      ordered: true,
      items: [
        '**The code**: `server.js` and the files it loads.',
        '**The runtime**: Node.js, version 22 or later.',
        '**Packages**: libraries from npm, such as `pg` for talking to PostgreSQL. They’re listed in `package.json` and downloaded into a `node_modules` folder.',
        '**The system around it**: the OS, the system libraries some packages need, and settings such as the database address.',
      ],
    },
    {
      kind: 'code',
      language: 'json',
      caption: 'notes-api’s package.json. The `engines` field says which Node.js versions the app needs, but npm only warns about a mismatch. It won’t install the right Node.js for you.',
      code: packageJson,
    },
    {
      kind: 'text',
      text: 'Git copies the code, and npm fetches the packages, so items 1 and 3 travel well. Items 2 and 4 don’t travel at all. They belong to the machine, not to the app. **Whatever belongs to the machine stays behind when the app moves.** Let’s watch what that means on Maya’s Friday evening.',
    },
    { kind: 'heading', text: 'Watch it break' },
    {
      kind: 'diagram',
      diagram: {
        title: 'Moving an app without its environment',
        width: 800,
        height: 330,
        nodes: [laptop, notesApp, billingApp, runtime],
        edges: [
          { id: 'l-n', from: 'laptop', to: 'notes', hidden: true },
          { id: 'n-r', from: 'notes', to: 'runtime', hidden: true },
          { id: 'b-r', from: 'billing', to: 'runtime' },
        ],
        groups: [{ id: 'srv', label: 'Shared server (Linux)', x: 320, y: 30, w: 460, h: 270 }],
        steps: [
          {
            title: 'It works on Maya’s laptop',
            caption: 'Maya starts notes-api on her laptop, which has Node.js 22. The app listens on port 3000, and every request she tries works.',
            focus: ['laptop'],
            nodeState: { laptop: { tone: 'ok', badge: 'works' } },
            inspect: [
              {
                label: 'Maya’s terminal',
                content: '$ node --version\nv22.12.0\n$ npm start\n\n> notes-api@1.4.2 start\n> node server.js\n\nnotes-api listening on port 3000',
              },
            ],
          },
          {
            title: 'The server already runs another app',
            caption: 'Acme’s Linux server already hosts an older app, billing. Someone installed Node.js 20 on it years ago, and billing has been happy with that ever since.',
            focus: ['billing', 'runtime'],
            activeEdges: ['b-r'],
            nodeState: { billing: { tone: 'ok', badge: 'running' }, runtime: { badge: 'Node.js 20' } },
            inspect: [{ label: 'On the server', content: '$ node --version\nv20.18.1' }],
          },
          {
            title: 'Maya copies the code',
            caption: 'Maya pulls the code onto the server with Git and installs the npm packages with `npm ci`. Code and packages now match her laptop exactly. The Node.js version doesn’t, because Node.js belongs to the server.',
            show: ['notes', 'l-n'],
            focus: ['laptop', 'notes'],
            activeEdges: ['l-n'],
            packets: [{ path: ['laptop', 'notes'], label: 'code + packages', tone: 'data' }],
            inspect: [
              {
                label: 'On the server',
                content: '$ cd /srv/notes-api\n$ git pull\n$ npm ci\n\nadded 18 packages, and audited 19 packages in 2s\n\nfound 0 vulnerabilities',
              },
            ],
          },
          {
            title: 'notes-api starts without a complaint',
            caption: 'Maya runs `npm start`, and notes-api starts on the server’s Node.js 20. No error yet. The code that needs Node.js 21 runs only when a request asks for the notes list.',
            show: ['n-r'],
            focus: ['notes', 'runtime'],
            activeEdges: ['n-r'],
            nodeState: { notes: { tone: 'ok', badge: 'listening' }, runtime: { badge: 'Node.js 20' } },
            inspect: [
              {
                label: 'On the server',
                content: '$ npm start\n\n> notes-api@1.4.2 start\n> node server.js\n\nnotes-api listening on port 3000',
              },
            ],
          },
          {
            title: 'The first request crashes it',
            caption: 'Maya opens the app to check. Her `GET /notes` request runs code that calls `Object.groupBy`, a function added in Node.js 21. Node.js 20 doesn’t have it, so the process crashes, and her request gets no reply: the connection just closes.',
            focus: ['laptop', 'notes', 'runtime'],
            activeEdges: ['l-n', 'n-r'],
            nodeState: { notes: { tone: 'error', badge: 'crashed' }, runtime: { badge: 'Node.js 20' } },
            packets: [
              { path: ['laptop', 'notes'], label: 'GET /notes' },
              { path: ['notes', 'laptop'], label: 'connection closed', tone: 'error', delay: 1 },
            ],
            inspect: [
              {
                label: 'notes-api log',
                content: `/srv/notes-api/src/notes.js:41\n  const byTag = Object.groupBy(notes, (n) => n.tag);\n${caret}\n\nTypeError: Object.groupBy is not a function\n    at listNotes (/srv/notes-api/src/notes.js:41:24)`,
                language: 'text',
              },
            ],
          },
          {
            title: 'Upgrade Node.js for everyone',
            caption: 'The obvious fix: upgrade the server to Node.js 22. But there’s only one Node.js on this machine, so the upgrade changes it for every app at once. notes-api works now.',
            focus: ['notes', 'runtime'],
            activeEdges: ['n-r'],
            nodeState: { notes: { tone: 'ok', badge: 'works' }, runtime: { tone: 'busy', badge: 'now Node.js 22' } },
            inspect: [{ label: 'On the server', content: '$ node --version\nv22.12.0' }],
          },
          {
            title: 'Now billing breaks',
            caption: 'billing uses a package with compiled code that was built for Node.js 20. Each Node.js major version has its own module version number: 115 for Node.js 20, 127 for Node.js 22. The compiled code refuses to load.',
            focus: ['billing', 'runtime'],
            activeEdges: ['b-r'],
            nodeState: { billing: { tone: 'error', badge: 'crashed' }, runtime: { badge: 'Node.js 22' } },
            inspect: [
              {
                label: 'billing log (wrapped)',
                content: 'Error: The module \'/srv/billing/node_modules/\nbetter-sqlite3/build/Release/better_sqlite3.node\'\nwas compiled against a different Node.js version using\nNODE_MODULE_VERSION 115. This version of Node.js requires\nNODE_MODULE_VERSION 127. Please try re-compiling or\nre-installing the module (for instance, using `npm rebuild`\nor `npm install`).',
                language: 'text',
              },
            ],
          },
          {
            title: 'One machine, two apps that disagree',
            caption: 'Rebuilding billing might fix this one error, but the real problem stays. Two apps share one environment, so every change for one is a risk for the other. What each app needs should travel with the app.',
            focus: ['notes', 'billing', 'runtime'],
            activeEdges: ['n-r', 'b-r'],
            nodeState: { notes: { tone: 'ok', badge: 'wants 22' }, billing: { tone: 'error', badge: 'wants 20' }, runtime: { tone: 'warn', badge: 'only one' } },
          },
        ],
      },
    },
    { kind: 'heading', text: 'Why machines drift apart' },
    {
      kind: 'text',
      text: 'A version mismatch is only one way an app breaks when it moves. Any difference between two machines can bite, and machines quietly collect differences over time.',
    },
    {
      kind: 'list',
      items: [
        '**Runtime versions.** Node.js 20 on one machine, Node.js 22 on another, as you just saw.',
        '**System libraries.** Some packages contain compiled code that links to libraries from the OS. A different OS version can ship different library versions.',
        '**The operating system itself.** On macOS, file names are case-insensitive by default, so `import "./Notes.js"` finds `notes.js`. Linux file systems are case-sensitive, so the same import fails there.',
        '**Settings.** The app reads values such as the database address from environment variables. Each machine sets them separately, and one can be missing.',
        '**Quick fixes nobody wrote down.** Someone installs a tool or edits a config file on one server during an outage. The next server is set up without it.',
      ],
    },
    {
      kind: 'callout',
      tone: 'real-world',
      text: 'The Twelve-Factor App, a widely cited set of practices for web apps, calls this the gap between development and production. Its [dev/prod parity](https://12factor.net/dev-prod-parity) section gives an example: developers using Nginx, SQLite and OS X on their laptops while production runs different software. It recommends keeping the two as similar as possible.',
    },
    {
      kind: 'think',
      question: 'Why not just write careful setup instructions, so every server gets the same versions?',
      answer: 'Instructions help, but they fail in three ways. People skip or mistype steps, and nothing checks the result. Servers keep changing after setup, so they drift away from the instructions. And instructions can’t solve conflicts: if two apps on one server need different versions of the same runtime, no single set of steps satisfies both. Tools such as nvm can switch Node.js versions, but they don’t cover system libraries, the OS or settings.',
    },
    { kind: 'heading', text: 'The fix: pack the whole meal' },
    {
      kind: 'text',
      text: 'So what if the app didn’t depend on the server’s software at all? Instead of copying only the code, we pack the app together with everything it needs: the runtime, the packages, the system libraries and the files of a small Linux system. Then we run that package in a way that keeps it apart from every other app on the machine.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'A recipe, or a packed tiffin',
      text: 'Think about lunch at the office. You could carry just a recipe and cook in the office canteen with whatever it stocks: its rice, its masala, its one stove. Some days that works. Other days the canteen has run out of something or switched brands, and your dish comes out wrong. And if the canteen changes its masala to suit you, everyone else’s lunch changes too.\n\nOr you could pack a tiffin at home with the whole meal: rice, dal, sabzi and pickle, each in its own compartment. At lunch you just open it. It tastes the same at any desk in any office, and your tiffin and a colleague’s can sit side by side without mixing.',
    },
    {
      kind: 'table',
      caption: 'Every part of lunch has a partner on the server.',
      columns: ['At lunch', 'With apps'],
      rows: [
        ['Carrying only the recipe', 'Copying only the code and hoping the server has the rest'],
        ['The canteen’s one stove and one masala', 'The server’s one installed Node.js, shared by every app'],
        ['Changing the masala for one person', 'Upgrading Node.js for notes-api and breaking billing'],
        ['A tiffin packed with the whole meal', 'An **image**: the app plus its runtime, packages and Linux files'],
        ['Opening the tiffin at lunch', 'Running the image as a **container**'],
        ['Two tiffins on one table, nothing mixing', 'Two containers on one server, each seeing only its own files'],
      ],
    },
    {
      kind: 'text',
      text: 'Each container sees only its own files, so notes-api can use Node.js 22 while billing keeps Node.js 20 on the same server. You’ll meet both words properly in [Images and Containers](lesson:images-and-containers). For now, let’s watch Maya pack her tiffin.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Each app ships with its own environment',
        width: 800,
        height: 340,
        nodes: [laptop2, pkg, engine, cNotes, cBilling],
        edges: [
          { id: 'l-p', from: 'laptop', to: 'pkg', hidden: true },
          { id: 'p-e', from: 'pkg', to: 'engine', hidden: true },
          { id: 'e-cn', from: 'engine', to: 'cnotes', hidden: true },
          { id: 'e-cb', from: 'engine', to: 'cbilling', hidden: true },
        ],
        groups: [{ id: 'srv2', label: 'Server (Linux)', x: 470, y: 30, w: 320, h: 290 }],
        steps: [
          {
            title: 'Maya writes down what to pack',
            caption: 'Maya adds a short text file to the project, called a **Dockerfile**. It says: start from Linux files with Node.js 22, install the npm packages, copy the code, and run `node server.js`.',
            focus: ['laptop'],
            inspect: [{ label: 'Dockerfile', content: dockerfile }],
          },
          {
            title: 'Docker packs the image',
            caption: 'Docker follows the Dockerfile and produces an image named `notes-api:1.4.2`. Everything from the list above is inside. Nothing depends on what happens to be installed on Maya’s laptop.',
            show: ['pkg', 'l-p'],
            focus: ['laptop', 'pkg'],
            activeEdges: ['l-p'],
            packets: [{ path: ['laptop', 'pkg'], label: 'docker build', tone: 'data' }],
            inspect: [
              {
                label: 'Inside notes-api:1.4.2',
                content: 'Linux files    Debian (slim), system libraries\nruntime        Node.js 22\npackages       node_modules (pg and others)\napp            server.js, src/\nstart command  node server.js',
                language: 'text',
              },
            ],
          },
          {
            title: 'The image moves to the server',
            caption: 'The image is copied to the server. In practice it travels through a shared image store called a registry, which [Images and Containers](lesson:images-and-containers) explains. The server needs Docker, but no Node.js.',
            show: ['p-e'],
            focus: ['pkg', 'engine'],
            activeEdges: ['p-e'],
            packets: [{ path: ['pkg', 'engine'], label: 'notes-api:1.4.2', tone: 'data' }],
          },
          {
            title: 'Docker starts it as a container',
            caption: 'Docker starts the image as a container named `notes`. The app runs on the Node.js 22 that came inside the image. [Your First Container](lesson:your-first-container) explains each part of this command.',
            show: ['cnotes', 'e-cn'],
            focus: ['engine', 'cnotes'],
            activeEdges: ['e-cn'],
            nodeState: { cnotes: { tone: 'ok', badge: 'running' } },
            inspect: [
              {
                label: 'On the server',
                content: '$ docker run -d --name notes -p 3000:3000 notes-api:1.4.2\n8d3f6a0c2e91b47f5d0a6c3e9b2f7a1d4c8e0b6f3a9d2c7e5b1f0a4d8c6e2b9f',
              },
            ],
          },
          {
            title: 'The request that crashed now works',
            caption: 'Maya repeats Friday’s check on the server: `GET /notes` on port 3000. Docker passes the request into the container, and this time notes-api answers, because `Object.groupBy` exists in the Node.js 22 inside its image.',
            focus: ['engine', 'cnotes'],
            activeEdges: ['e-cn'],
            nodeState: { cnotes: { tone: 'ok', badge: '200 OK' } },
            packets: [
              { path: ['engine', 'cnotes'], label: 'GET /notes' },
              { path: ['cnotes', 'engine'], label: '200 OK', tone: 'response', delay: 1 },
            ],
            inspect: [
              {
                label: 'On the server (output wrapped)',
                content: '$ curl -s localhost:3000/notes\n{"work":[{"id":1,"title":"Fix login bug","tag":"work"}],\n "home":[{"id":2,"title":"Buy milk","tag":"home"}]}',
              },
            ],
          },
          {
            title: 'billing gets its own container',
            caption: 'billing is packed the same way, with Node.js 20 inside its own image. Both containers run side by side. Neither can see the other’s files, so neither can break the other.',
            show: ['cbilling', 'e-cb'],
            focus: ['engine', 'cnotes', 'cbilling'],
            activeEdges: ['e-cn', 'e-cb'],
            nodeState: { cnotes: { tone: 'ok', badge: 'running' }, cbilling: { tone: 'ok', badge: 'running' } },
            inspect: [
              {
                label: 'On the server',
                content: '$ docker ps --format "table {{.Names}}\\t{{.Image}}\\t{{.Status}}"\nNAMES     IMAGE             STATUS\nnotes     notes-api:1.4.2   Up 2 minutes\nbilling   billing:3.2.0     Up 2 minutes',
              },
            ],
          },
          {
            title: 'Two Node.js versions, one server',
            caption: 'Ask each container for its Node.js version, and you see the point. Each one runs the version from its own image. The server itself has no Node.js installed at all.',
            focus: ['cnotes', 'cbilling'],
            nodeState: { cnotes: { tone: 'ok', badge: 'v22' }, cbilling: { tone: 'ok', badge: 'v20' } },
            inspect: [
              {
                label: 'On the server',
                content: '$ docker exec notes node --version\nv22.23.5\n$ docker exec billing node --version\nv20.18.1\n$ node --version\nbash: node: command not found',
              },
            ],
          },
          {
            title: 'The same image runs everywhere',
            caption: 'The same image runs on Maya’s laptop, a teammate’s laptop, a test server and production. What Maya tested is exactly what runs on the server, file for file.',
            focus: ['laptop', 'pkg', 'engine', 'cnotes'],
            activeEdges: ['l-p', 'p-e', 'e-cn'],
            nodeState: { laptop: { tone: 'ok', badge: 'same image' }, cnotes: { tone: 'ok', badge: 'same image' } },
          },
        ],
      },
    },
    {
      kind: 'code',
      language: 'dockerfile',
      caption: 'A first look at notes-api’s Dockerfile. You’ll write one line by line in [Writing a Dockerfile](lesson:writing-a-dockerfile).',
      code: dockerfile,
    },
    {
      kind: 'text',
      text: 'Read it top to bottom, like a packing list. `FROM` picks a starting point that already has Debian’s files and Node.js 22 inside. The `COPY` and `RUN` lines add the npm packages and the code. `EXPOSE` records that the app listens on port 3000, and `CMD` is the command to run when the container starts.\n\n**Ship the whole meal, not just the recipe.**',
    },
    { kind: 'heading', text: 'Docker, the tool' },
    {
      kind: 'text',
      text: 'Docker is the tool most people use to build images and run containers. It has two main parts. The `docker` command is what you type in a terminal. A background program, the Docker daemon, does the actual work. [Docker Architecture](lesson:docker-architecture) looks inside both.\n\nOn Linux you install **Docker Engine**. On macOS and Windows you install **Docker Desktop**, which includes Docker Engine plus a desktop app. **Docker Hub** is Docker’s public library of ready-made images, such as Node.js, PostgreSQL and Redis.\n\nImages follow an open standard from the Open Container Initiative (OCI). So an image built with Docker also runs with other tools, such as Podman, or on Kubernetes, which runs containers across many machines. And the name? It comes from shipping containers: one standard steel box that any crane lifts the same way, whatever is inside.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'What containers don’t fix',
      text: 'A container fixes differences in files: the runtime, packages and system libraries. Some differences remain. Settings such as the database password still differ per environment, and you pass them in when the container starts ([Configuration and Secrets](lesson:configuration-and-secrets)). The database itself is a separate service. And all containers on a machine share its kernel, the core of the OS, which the next lesson explains.',
    },
    {
      kind: 'think',
      question: 'Maya’s image works on her laptop. Could it still fail on the server?',
      answer: 'Yes, for reasons outside the image. A setting passed at start-up, such as the database address, could be wrong or missing. The database could be unreachable from the server. Or the server could have a different CPU type: an image built only for an ARM laptop doesn’t run on an x86 server, which [Tags and Registries](lesson:tags-and-registries) solves with multi-platform images. What can’t differ any more is the code, the runtime and the libraries.',
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'Where this leads',
      text: 'We’ve said a container keeps apps apart on one machine, but not how. That’s next: [Containers vs Virtual Machines](lesson:containers-vs-virtual-machines) compares the two main ways to isolate apps and shows what a container really is.',
    },
  ],
  takeaways: [
    'An app needs more than its code: a runtime, packages, system libraries and settings. Together these are its **environment**.',
    '“It works on my machine” happens because environments differ between machines and drift apart over time.',
    'Apps on one machine share its installed software, so one app’s upgrade can break another.',
    'A **container** runs an app from a sealed package, an **image**, that holds the code and its whole environment: the whole meal in one tiffin.',
    '**Docker** is the most widely used tool to build images and run containers. The same image runs the same way on a laptop and on a server.',
  ],
  explainIt:
    'Apps break when they move because the code is only part of what they need. The runtime version, system libraries and settings come from the machine, and machines differ. Containers fix this by packing the app with its runtime and libraries into an image, like a tiffin with the whole meal, and running it apart from other apps. Two apps on one server can then use different Node.js versions without a clash. Docker is the usual tool for building and running these images.',
  references: [
    {
      title: 'What is a container?',
      url: 'https://docs.docker.com/get-started/docker-concepts/the-basics/what-is-a-container/',
      source: 'Docker documentation',
      note: 'Docker’s beginner guide to containers, images and registries.',
    },
    {
      title: 'X. Dev/prod parity',
      url: 'https://12factor.net/dev-prod-parity',
      source: 'The Twelve-Factor App',
      note: 'A short, classic essay on why development and production should be kept as similar as possible.',
    },
    {
      title: 'Docker Engine',
      url: 'https://docs.docker.com/engine/',
      source: 'Docker documentation',
      note: 'What Docker Engine is: the daemon, its API and the `docker` command-line client.',
    },
  ],
});
