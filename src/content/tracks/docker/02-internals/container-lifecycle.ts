import { defineLesson } from '@/content/types';
import type { DiagramEdge, DiagramNode } from '@/engine/diagram/types';

const IMAGE = 'registry.example.com/acme/notes-api:1.4.2';
const CID = '17dc31b9a55d77eef50af98d08857e61ddf6be4a7fd679265cb082770abf6352';
const PS = '$ docker ps -a --format "table {{.Names}}\\t{{.Status}}"';

/* ---------- Diagram 1: the state machine ---------- */

const sImage: DiagramNode = {
  id: 'image',
  label: 'notes-api:1.4.2',
  sublabel: 'image',
  kind: 'file',
  x: 110,
  y: 70,
  w: 170,
  info: 'The read-only image every container of the notes API is made from. Creating a container never changes it.',
};

const sCreated: DiagramNode = {
  id: 'created',
  label: 'created',
  sublabel: 'no process yet',
  kind: 'generic',
  x: 110,
  y: 210,
  w: 150,
  info: 'The container exists: its settings and its empty writable layer are on disk. No process runs and nothing uses CPU or memory.',
};

const sRunning: DiagramNode = {
  id: 'running',
  label: 'running',
  sublabel: 'process alive',
  kind: 'container',
  x: 380,
  y: 210,
  w: 150,
  info: 'The container’s main process is alive: PID 1 in its own namespaces, limited by its cgroup.',
};

const sPaused: DiagramNode = {
  id: 'paused',
  label: 'paused',
  sublabel: 'frozen',
  kind: 'clock',
  x: 380,
  y: 345,
  w: 150,
  info: 'The process still exists and keeps its memory, but the kernel’s cgroup freezer gives it no CPU time. Nobody tells it about the pause.',
};

const sExited: DiagramNode = {
  id: 'exited',
  label: 'exited',
  sublabel: 'process ended',
  kind: 'generic',
  x: 650,
  y: 210,
  w: 150,
  info: 'The process has ended and Docker has recorded its exit code. The settings, writable layer and logs are kept, so the container can be inspected or started again.',
};

const sRemoved: DiagramNode = {
  id: 'removed',
  label: 'removed',
  sublabel: 'gone for good',
  kind: 'generic',
  x: 650,
  y: 345,
  w: 150,
  info: 'Not really a state: the container no longer exists. Its settings, writable layer and logs are deleted, and its name is free again.',
};

/* ---------- Diagram 2: docker stop ---------- */

const tCli: DiagramNode = {
  id: 'cli',
  label: 'docker CLI',
  sublabel: 'Maya’s terminal',
  kind: 'user',
  x: 90,
  y: 100,
  w: 150,
  info: 'Maya runs `docker stop`. The command returns only when the container has really stopped.',
};

const tDockerd: DiagramNode = {
  id: 'dockerd',
  label: 'dockerd',
  sublabel: 'runs the timer',
  kind: 'server',
  x: 360,
  y: 100,
  w: 150,
  info: 'The Docker daemon. It chooses the stop signal and the timeout, sends the signal, and sends SIGKILL itself if the timeout runs out.',
};

const tRuntime: DiagramNode = {
  id: 'runtime',
  label: 'containerd + shim',
  kind: 'worker',
  x: 360,
  y: 250,
  w: 190,
  info: 'containerd and the container’s shim, drawn as one box. They deliver signals to the container’s PID 1 and report its exit.',
};

const tProc: DiagramNode = {
  id: 'proc',
  label: 'node server.js',
  sublabel: 'PID 1 in the container',
  kind: 'container',
  x: 640,
  y: 250,
  w: 190,
  info: 'The notes API, running as PID 1 inside its PID namespace. Whether it listens for SIGTERM decides how `docker stop` goes.',
};

/* ---------- Diagram 3: a restart policy at work ---------- */

const rDockerd: DiagramNode = {
  id: 'dockerd',
  label: 'dockerd',
  sublabel: 'restart policy',
  kind: 'server',
  x: 130,
  y: 150,
  w: 160,
  info: 'dockerd applies the container’s restart policy. It decides whether to start the container again after its process exits, and how long to wait first.',
};

const rProc: DiagramNode = {
  id: 'proc',
  label: 'node server.js',
  sublabel: 'notes-api',
  kind: 'container',
  x: 420,
  y: 150,
  w: 180,
  info: 'The notes API. It connects to PostgreSQL when it starts, and exits with code 1 if it can’t reach the database.',
};

const rDb: DiagramNode = {
  id: 'db',
  label: 'PostgreSQL',
  sublabel: '10.0.1.20:5432',
  kind: 'database',
  x: 680,
  y: 150,
  w: 150,
  info: 'The database server the API depends on, on another machine at `10.0.1.20`. When it stops, the API loses its connection and exits.',
};

const restartEdges: DiagramEdge[] = [
  { id: 'd-p', from: 'dockerd', to: 'proc', label: 'start', curve: 30 },
  { id: 'p-d', from: 'proc', to: 'dockerd', label: 'exit 1', curve: 30 },
  { id: 'p-db', from: 'proc', to: 'db', label: 'connect' },
];

const handlerCode = `const http = require('node:http');

const server = http.createServer((req, res) => {
  // routes: GET /healthz, GET /notes, POST /notes ...
});
server.listen(3000);

process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down');
  // Stop accepting new connections. The callback runs once
  // the open connections have finished.
  server.close(() => process.exit(0));
});`;

const initSession = `$ docker run -d --init --name notes-api -p 8080:3000 \\
    ${IMAGE}
$ docker top notes-api -o pid,ppid,cmd
PID                 PPID                CMD
51234               51210               /sbin/docker-init -- node server.js
51260               51234               node server.js`;

const restartSession = `# Restart after crashes, and after a reboot, unless someone stopped it
$ docker run -d --name notes-api --restart unless-stopped \\
    -p 8080:3000 ${IMAGE}

# Change the policy of an existing container
$ docker update --restart on-failure:5 notes-api

# Give the app 30 seconds instead of 10 to shut down
$ docker stop -t 30 notes-api`;

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'It’s deploy day. Maya runs `docker stop notes-api` to make way for the new version, and the terminal just sits there. One second. Five. Ten. Then it prints `notes-api` and returns. `docker ps -a` says `Exited (137)`, and a few users saw failed requests in that moment.\n\nThe next morning brings a different surprise. The database went down for a minute overnight, the notes API crashed, and it stayed down until someone noticed at 9 am.\n\nBoth stories are about the same thing: a container moving between a small, fixed set of states. Let’s walk through those states and answer three questions every team runs into. Why does `docker stop` sometimes take exactly 10 seconds? What does exit code 137 mean? And how do you make Docker restart a container that crashed?',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Container state', meaning: 'Where a container is in its life: created, running, paused, restarting, exited, removing or dead.' },
        { term: 'Signal', meaning: 'A short message from the kernel to a process, identified by a number and a name, such as SIGTERM (15) or SIGKILL (9).' },
        { term: 'SIGTERM', meaning: 'The polite request to stop. A program can catch it, clean up and exit, or ignore it.' },
        { term: 'SIGKILL', meaning: 'The forced stop. The kernel ends the process at once. It cannot be caught or ignored.' },
        { term: 'Exit code', meaning: 'The number a process leaves behind when it ends. 0 means success; anything else means a problem.' },
        { term: 'Restart policy', meaning: 'A container setting that tells Docker whether to start it again after its process exits.' },
      ],
    },
    { kind: 'heading', text: 'The states of a container' },
    {
      kind: 'text',
      text: 'In [Your first container](lesson:your-first-container), `docker run` did everything in one go. It’s really two steps: **create** and **start**. Running them separately makes the states easy to see. Let’s follow one container’s life, command by command.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'One container, from create to remove',
        width: 800,
        height: 400,
        nodes: [sImage, sCreated, sRunning, sPaused, sExited, sRemoved],
        edges: [
          { id: 'e-create', from: 'image', to: 'created', label: 'create' },
          { id: 'e-start', from: 'created', to: 'running', label: 'start' },
          { id: 'e-pause', from: 'running', to: 'paused', label: 'pause', curve: 25 },
          { id: 'e-unpause', from: 'paused', to: 'running', label: 'unpause', curve: 25 },
          { id: 'e-stop', from: 'running', to: 'exited', label: 'stop / exit', curve: 25 },
          { id: 'e-restart', from: 'exited', to: 'running', label: 'start', curve: 25 },
          { id: 'e-rm', from: 'exited', to: 'removed', label: 'rm' },
        ],
        steps: [
          {
            title: 'docker create: created',
            caption: '`docker create` makes the container without starting it. Docker saves its settings and an empty writable layer, and prints the ID. There’s no process yet, so it uses no CPU or memory.',
            focus: ['image', 'created'],
            activeEdges: ['e-create'],
            nodeState: { created: { tone: 'warn', badge: 'Created' } },
            inspect: [
              { label: 'Commands', content: `$ docker create --name notes-api -p 8080:3000 \\\n    ${IMAGE}\n${CID}` },
              { label: 'docker ps -a', content: `${PS}\nNAMES       STATUS\nnotes-api   Created` },
            ],
          },
          {
            title: 'docker start: running',
            caption: '`docker start` runs the image’s command as PID 1 in the container’s namespaces. It’s the create-then-start sequence you followed through dockerd, containerd and runc in [Docker architecture](lesson:docker-architecture).',
            focus: ['created', 'running'],
            activeEdges: ['e-start'],
            nodeState: { running: { tone: 'ok', badge: 'Up' } },
            inspect: [{ label: 'Commands', content: `$ docker start notes-api\nnotes-api\n${PS}\nNAMES       STATUS\nnotes-api   Up 2 seconds` }],
          },
          {
            title: 'docker pause: paused',
            caption: 'On Linux, `docker pause` uses the **freezer** cgroup. The kernel stops giving the container’s processes CPU time. They keep their memory, and nobody tells them: no signal is sent. Requests to port 8080 wait without an answer.',
            focus: ['running', 'paused'],
            activeEdges: ['e-pause'],
            nodeState: { paused: { tone: 'busy', badge: 'Paused' } },
            inspect: [{ label: 'Commands', content: `$ docker pause notes-api\nnotes-api\n${PS}\nNAMES       STATUS\nnotes-api   Up 3 minutes (Paused)` }],
          },
          {
            title: 'docker unpause: running again',
            caption: '`docker unpause` thaws the processes. They carry on exactly where they were, as if no time had passed. The waiting requests now get their answers.',
            focus: ['paused', 'running'],
            activeEdges: ['e-unpause'],
            nodeState: { running: { tone: 'ok', badge: 'Up' } },
            inspect: [{ label: 'Commands', content: `$ docker unpause notes-api\nnotes-api\n${PS}\nNAMES       STATUS\nnotes-api   Up 4 minutes` }],
          },
          {
            title: 'docker stop: exited',
            caption: '`docker stop` asks the app to shut down with a signal and waits for it to exit. This app exits cleanly, with code 0. The process is gone, but the container, its writable layer and its logs stay. We open up this step in the next section.',
            focus: ['running', 'exited'],
            activeEdges: ['e-stop'],
            nodeState: { exited: { tone: 'ok', badge: 'Exited (0)' } },
            inspect: [{ label: 'Commands', content: `$ docker stop notes-api\nnotes-api\n${PS}\nNAMES       STATUS\nnotes-api   Exited (0) 3 seconds ago` }],
          },
          {
            title: 'docker start again: same container',
            caption: 'Starting an exited container runs a new process in the same container. Files the app wrote to its writable layer are still there. The process gets a new host PID, and the uptime starts from zero.',
            focus: ['exited', 'running'],
            activeEdges: ['e-restart'],
            nodeState: { running: { tone: 'ok', badge: 'Up' } },
            inspect: [{ label: 'Commands', content: `$ docker start notes-api\nnotes-api\n${PS}\nNAMES       STATUS\nnotes-api   Up 1 second` }],
          },
          {
            title: 'The app crashes: exited (1)',
            caption: 'Nobody typed a command this time. The app couldn’t reach its database, didn’t handle the error, and Node.js exited with code 1. With the default restart policy, `no`, the container just stays exited. That’s Maya’s overnight outage. `docker logs` still shows what happened.',
            focus: ['running', 'exited'],
            activeEdges: ['e-stop'],
            nodeState: { exited: { tone: 'error', badge: 'Exited (1)' } },
            inspect: [
              { label: 'docker ps -a', content: `${PS}\nNAMES       STATUS\nnotes-api   Exited (1) 5 seconds ago` },
              { label: 'docker logs (trimmed)', content: '$ docker logs --tail 2 notes-api\nError: connect ECONNREFUSED 10.0.1.20:5432\n    at TCPConnectWrap.afterConnect [as oncomplete]' },
            ],
          },
          {
            title: 'docker rm: removed',
            caption: '`docker rm` deletes the container: its settings, its writable layer and its logs. The name `notes-api` is free again, and the image is untouched. `docker rm` refuses to remove a running container unless you add `-f`.',
            focus: ['exited', 'removed'],
            activeEdges: ['e-rm'],
            nodeState: { removed: { badge: 'gone' } },
            inspect: [{ label: 'Commands', content: `$ docker rm notes-api\nnotes-api\n${PS}\nNAMES       STATUS` }],
          },
        ],
      },
    },
    {
      kind: 'table',
      caption: 'The states Docker reports in `docker ps` and `docker inspect`. "Removed" is listed for completeness: the container no longer exists.',
      columns: ['State', 'What exists', 'How a container gets there'],
      rows: [
        ['created', 'Settings and an empty writable layer; no process', '`docker create`'],
        ['running', 'A live process, PID 1 inside the container', '`docker start`, `docker run`, `docker unpause`'],
        ['paused', 'A process frozen by the cgroup freezer; no CPU time', '`docker pause`'],
        ['restarting', 'No process for a moment; Docker is about to start it again', 'The process exited and the restart policy applies'],
        ['exited', 'Settings, writable layer, logs and an exit code; no process', 'The process ended, or `docker stop` / `docker kill`'],
        ['removing', 'A container being deleted', '`docker rm`'],
        ['dead', 'A partly removed container, for example because files were still busy. It can only be removed.', 'A removal that failed'],
        ['(removed)', 'Nothing', '`docker rm` succeeded'],
      ],
    },
    {
      kind: 'text',
      text: '**Exited doesn’t mean gone. A container keeps its files and logs until you remove it.**',
    },
    { kind: 'heading', text: 'What docker stop really does' },
    {
      kind: 'text',
      text: 'Docker’s reference describes `docker stop` in one line: "The main process inside the container will receive `SIGTERM`, and after a grace period, `SIGKILL`." The grace period is 10 seconds for Linux containers unless you configure another. An image can pick a different first signal with the `STOPSIGNAL` instruction.\n\nThe first signal is a warning, not an order. It gives the app a chance to finish requests in progress, close database connections and exit. Whether the app takes that chance decides how the stop goes. It works just like closing time at a mall.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'Closing time',
      text: 'At 9:50 pm the mall’s speakers announce that shops close at 10. A shopkeeper who hears it stops letting new customers in, bills the ones already at the counter, and pulls the shutter down early. At 10 sharp, the guard brings down every shutter still open, whoever is inside. A shopkeeper wearing headphones never hears the announcement, keeps serving, and gets cut off mid-bill.',
    },
    {
      kind: 'table',
      caption: 'Closing time, part by part.',
      columns: ['At the mall', 'In docker stop'],
      rows: [
        ['The closing announcement', 'SIGTERM, sent to the container’s PID 1'],
        ['Ten minutes to finish up', 'The grace period: 10 seconds by default'],
        ['Billing the customers at the counter, then closing', 'A SIGTERM handler that finishes requests in progress and exits with code 0'],
        ['The guard’s shutter at 10 sharp', 'SIGKILL from dockerd, which gives exit code 137'],
        ['The shopkeeper with headphones', 'A PID 1 with no SIGTERM handler'],
      ],
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'docker stop: a clean shutdown, then an ignored SIGTERM',
        width: 800,
        height: 320,
        nodes: [tCli, tDockerd, tRuntime, tProc],
        edges: [
          { id: 'c-d', from: 'cli', to: 'dockerd' },
          { id: 'd-r', from: 'dockerd', to: 'runtime' },
          { id: 'r-p', from: 'runtime', to: 'proc', label: 'signal' },
        ],
        steps: [
          {
            title: 'docker stop sends one request',
            caption: 'The CLI sends `POST /containers/notes-api/stop`. It sets no timeout, so the daemon uses the container’s own setting, or the default of 10 seconds.',
            focus: ['cli', 'dockerd'],
            activeEdges: ['c-d'],
            packets: [{ path: ['cli', 'dockerd'], label: 'POST stop' }],
            inspect: [
              { label: 'Command', content: '$ docker stop notes-api' },
              { label: 'HTTP request', content: 'POST /v1.57/containers/notes-api/stop HTTP/1.1' },
            ],
          },
          {
            title: 'SIGTERM goes to PID 1',
            caption: 'The image sets no `STOPSIGNAL`, so dockerd uses SIGTERM: the closing announcement. It asks containerd to deliver it, and the shim sends it to the container’s PID 1. dockerd starts a 10-second timer.',
            focus: ['dockerd', 'runtime', 'proc'],
            activeEdges: ['d-r', 'r-p'],
            nodeState: { dockerd: { tone: 'busy', badge: 'timer 10 s' } },
            packets: [{ path: ['dockerd', 'runtime', 'proc'], label: 'SIGTERM' }],
            inspect: [{ label: 'What dockerd decided', content: 'stop signal  SIGTERM   (no STOPSIGNAL in the image)\ntimeout      10 s      (Linux default)', language: 'text' }],
          },
          {
            title: 'The app shuts down cleanly',
            caption: 'This version of the notes API listens for SIGTERM. It stops taking new connections, lets the requests in progress finish, and exits with code 0 about a second later.',
            focus: ['proc'],
            nodeState: { proc: { tone: 'busy', badge: 'shutting down' }, dockerd: { tone: 'busy', badge: 'timer 10 s' } },
            inspect: [{ label: 'The handler in server.js', language: 'js', content: "process.on('SIGTERM', () => {\n  console.log('SIGTERM received, shutting down');\n  server.close(() => process.exit(0));\n});" }],
          },
          {
            title: 'The exit travels back',
            caption: 'The shim collects exit code 0 and reports it through containerd. dockerd cancels the timer and marks the container as exited.',
            focus: ['proc', 'runtime', 'dockerd'],
            activeEdges: ['r-p', 'd-r'],
            nodeState: { proc: { badge: 'exit 0' }, dockerd: { tone: 'ok', badge: 'Exited (0)' } },
            packets: [{ path: ['proc', 'runtime', 'dockerd'], label: 'exit 0', tone: 'event' }],
          },
          {
            title: 'docker stop returns after a second',
            caption: 'dockerd answers `204 No Content`, and the CLI prints the container name. The whole stop took about a second, and no request was cut off.',
            focus: ['cli', 'dockerd'],
            activeEdges: ['c-d'],
            nodeState: { dockerd: { tone: 'ok', badge: 'Exited (0)' } },
            packets: [{ path: ['dockerd', 'cli'], label: '204 No Content', tone: 'response' }],
            inspect: [{ label: 'Terminal', content: '$ time docker stop notes-api\nnotes-api\n\nreal    0m1.183s' }],
          },
          {
            title: 'Again, with an app that ignores SIGTERM',
            caption: 'Now take a version of the app with no SIGTERM listener, started again and stopped the same way. As PID 1, it gets only the signals it handles, so the announcement never reaches it. The Node.js Docker guide warns that Node.js "was not designed to run as PID 1". The app keeps serving.',
            focus: ['cli', 'dockerd', 'runtime', 'proc'],
            activeEdges: ['c-d', 'd-r', 'r-p'],
            nodeState: { proc: { tone: 'warn', badge: 'still running' }, dockerd: { tone: 'busy', badge: 'timer 10 s' } },
            packets: [
              { path: ['cli', 'dockerd'], label: 'POST stop' },
              { path: ['dockerd', 'runtime', 'proc'], label: 'SIGTERM', delay: 1 },
            ],
          },
          {
            title: 'Ten seconds later: SIGKILL',
            caption: 'The timer runs out, so dockerd sends SIGKILL: the guard’s shutter. A PID 1 can’t block SIGKILL when it comes from outside its namespace. The kernel ends the process at once, mid-request if need be.',
            focus: ['dockerd', 'runtime', 'proc'],
            activeEdges: ['d-r', 'r-p'],
            nodeState: { proc: { tone: 'error', badge: 'killed' }, dockerd: { tone: 'warn', badge: 'timeout' } },
            packets: [{ path: ['dockerd', 'runtime', 'proc'], label: 'SIGKILL', tone: 'error' }],
          },
          {
            title: 'Exit code 137, after a 10-second wait',
            caption: 'The shim reports the exit. The process died from signal 9, so Docker records exit code 128 + 9 = **137**, and only then does `docker stop` return. Every stop of this app takes 10 seconds, and any request in progress is cut off. That’s Maya’s deploy-day pause.',
            focus: ['cli', 'dockerd', 'runtime', 'proc'],
            activeEdges: ['r-p', 'd-r', 'c-d'],
            nodeState: { proc: { tone: 'error', badge: 'exit 137' }, dockerd: { tone: 'warn', badge: 'Exited (137)' } },
            packets: [
              { path: ['proc', 'runtime', 'dockerd'], label: 'exit 137', tone: 'event' },
              { path: ['dockerd', 'cli'], label: '204 No Content', tone: 'response', delay: 2 },
            ],
            inspect: [
              { label: 'Terminal', content: '$ time docker stop notes-api\nnotes-api\n\nreal    0m10.412s' },
              { label: 'docker ps -a', content: `${PS}\nNAMES       STATUS\nnotes-api   Exited (137) 2 seconds ago` },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '`docker kill` skips the announcement. It sends SIGKILL straight away, or another signal you choose with `-s`, such as `docker kill -s SIGHUP notes-api`. Reach for it when a container is stuck, knowing the app gets no chance to clean up.\n\n**SIGTERM asks the app to leave. SIGKILL doesn’t ask.**',
    },
    { kind: 'heading', text: 'Reading exit codes' },
    {
      kind: 'text',
      text: 'A process that exits normally picks its own exit code. A process killed by a signal doesn’t get to pick, so Docker reports 128 plus the signal number, the same convention shells use. Docker’s own reference describes containers "that exited with status of `137` meaning a `SIGKILL(9)` killed them".',
    },
    {
      kind: 'table',
      caption: 'Exit codes you will see in `docker ps -a`. Codes 125 to 127 come from `docker run` itself, not from your app.',
      columns: ['Code', 'Meaning', 'Typical cause'],
      rows: [
        ['0', 'The process finished successfully', 'A clean shutdown after SIGTERM, or a one-off task that completed'],
        ['1', 'A general error, chosen by the app', 'An unhandled exception in Node.js, or a failed startup check'],
        ['125', 'The Docker daemon itself failed', 'A bad flag or an invalid setting, so the container never ran'],
        ['126', 'The command could not be invoked', 'The file in `CMD` is not executable'],
        ['127', 'The command could not be found', 'A typo in `CMD`, or a program missing from the image'],
        ['137', '128 + 9: killed by SIGKILL', '`docker kill`, a stop that hit its timeout, or an OOM kill (check `OOMKilled`)'],
        ['143', '128 + 15: ended by SIGTERM', 'A program that did not handle SIGTERM and was not PID 1, so the default action ended it'],
      ],
    },
    {
      kind: 'callout',
      tone: 'tip',
      text: '137 alone doesn’t tell you who sent the SIGKILL. `docker inspect -f \'{{.State.OOMKilled}}\' notes-api` prints `true` only when the kernel’s OOM killer did it, as in [Namespaces and cgroups](lesson:namespaces-and-cgroups). Otherwise, look for a `docker kill` or a slow shutdown.',
    },
    { kind: 'heading', text: 'PID 1, signals and --init' },
    {
      kind: 'text',
      text: 'Why did the second app never hear the announcement? It’s a kernel rule from the last lesson. Inside a PID namespace, PID 1 receives only the signals it has set up a handler for. Most programs are written to run under an init system, never as PID 1. They rely on SIGTERM’s default action, which ends the process, and PID 1 doesn’t get that default.\n\nThe Dockerfile form matters too. The shell form of `CMD`, such as `CMD node server.js`, runs your command through `/bin/sh -c`. For the shell form of `ENTRYPOINT`, Docker’s documentation warns that it starts the program "as a subcommand of `/bin/sh -c`, which does not pass signals". The shell can end up as PID 1, and your app may never see SIGTERM. The exec form, `CMD ["node", "server.js"]`, runs the app directly. [Writing a Dockerfile](lesson:writing-a-dockerfile) covers both forms.\n\nThere are two fixes, and they work well together.',
    },
    {
      kind: 'list',
      ordered: true,
      items: [
        '**Handle SIGTERM in the app.** Stop taking new work, finish what’s in progress and exit. It’s the only way to shut down without dropping requests.',
        '**Run a tiny init process as PID 1** with `docker run --init`. Docker then starts `docker-init`, which is based on the small init program tini. It passes signals on to your app and reaps **zombie processes**: finished child processes whose exit status nobody has collected.',
      ],
    },
    {
      kind: 'code',
      language: 'js',
      caption: 'A minimal graceful shutdown for the notes API (route handling left out).',
      code: handlerCode,
    },
    {
      kind: 'text',
      text: 'This is the shopkeeper who listens for the announcement. `process.on(\'SIGTERM\', …)` sets up the handler, so the signal now reaches the app even as PID 1. `server.close()` stops new connections at once, and its callback runs only after the open ones have finished. Then `process.exit(0)` leaves with a clean exit code.',
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'With `--init`, docker-init is PID 1 and the app runs as its child. Without a SIGTERM listener, Node.js would now exit at once with code 143 instead of waiting for SIGKILL.',
      code: initSession,
    },
    {
      kind: 'text',
      text: '`docker top` shows host PIDs, which is why you see 51234 and 51260 rather than 1. Inside the container, `docker-init` is PID 1. The app isn’t PID 1 any more, so SIGTERM’s default action applies to it again.\n\n**Listen for SIGTERM and use the exec form, and a stop takes only as long as your slowest request.**',
    },
    { kind: 'heading', text: 'Restart policies' },
    {
      kind: 'text',
      text: 'Now Maya’s overnight outage. By default, Docker never restarts a container. A **restart policy**, set with `--restart`, changes that. Each time the container’s process exits, dockerd checks the policy and decides whether to start the container again.',
    },
    {
      kind: 'table',
      caption: 'The four restart policies.',
      columns: ['Policy', 'Restarts when', 'After `docker stop`', 'After the Docker daemon restarts'],
      rows: [
        ['`no` (default)', 'Never', 'Stays stopped', 'Stays stopped'],
        ['`on-failure[:max-retries]`', 'The process exits with a non-zero code, optionally up to a number of retries', 'Stays stopped', 'Not started'],
        ['`always`', 'The process exits, with any code', 'Stays stopped until the daemon restarts or you start it', 'Started again'],
        ['`unless-stopped`', 'The process exits, with any code', 'Stays stopped', 'Started again, unless you had stopped it'],
      ],
    },
    {
      kind: 'text',
      text: 'Docker also waits between restarts, so a broken container can’t flood the machine. The wait starts at 100 ms and doubles before each new restart, up to one minute. Here’s the notes API, running with `--restart on-failure:3`, when its database goes down.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'on-failure:3 with an app that keeps failing',
        width: 800,
        height: 300,
        nodes: [rDockerd, rProc, rDb],
        edges: restartEdges,
        steps: [
          {
            title: 'Running with a restart policy',
            caption: 'The API was started with `--restart on-failure:3`: restart after a non-zero exit, at most three times. It’s been up for hours, connected to the database server at `10.0.1.20`.',
            focus: ['dockerd', 'proc', 'db'],
            activeEdges: ['p-db'],
            nodeState: { proc: { tone: 'ok', badge: 'up 3 hours' }, db: { tone: 'ok', badge: 'up' } },
            inspect: [
              { label: 'How it was started', content: `$ docker run -d --name notes-api \\\n    --restart on-failure:3 -p 8080:3000 \\\n    ${IMAGE}` },
              { label: 'docker ps -a', content: `${PS}\nNAMES       STATUS\nnotes-api   Up 3 hours` },
            ],
          },
          {
            title: 'The database goes down',
            caption: 'At 2:10 am the database server stops. The API’s open connection to it breaks.',
            focus: ['proc', 'db'],
            activeEdges: ['p-db'],
            nodeState: { db: { tone: 'error', badge: 'down' }, proc: { tone: 'warn', badge: 'lost the db' } },
            packets: [{ path: ['db', 'proc'], label: 'connection lost', tone: 'error' }],
            inspect: [{ label: 'docker logs (trimmed)', content: 'Error: Connection terminated unexpectedly', language: 'text' }],
          },
          {
            title: 'The app exits; dockerd plans a restart',
            caption: 'The API doesn’t handle the error, so Node.js exits with code 1. The policy says to restart after a non-zero exit, so dockerd plans a restart after a short wait: 100 ms.',
            focus: ['proc', 'dockerd'],
            activeEdges: ['p-d'],
            nodeState: { proc: { tone: 'error', badge: 'exit 1' }, dockerd: { tone: 'busy', badge: 'wait 100 ms' }, db: { tone: 'error', badge: 'down' } },
            packets: [{ path: ['proc', 'dockerd'], label: 'exit 1', tone: 'error' }],
          },
          {
            title: 'Restart 1 after 100 ms',
            caption: 'dockerd starts the same container again. While it waits between attempts, `docker ps` shows the container as restarting, with the last exit code in brackets.',
            focus: ['dockerd', 'proc'],
            activeEdges: ['d-p'],
            nodeState: { proc: { tone: 'warn', badge: 'restart 1' }, db: { tone: 'error', badge: 'down' } },
            packets: [{ path: ['dockerd', 'proc'], label: 'start' }],
            inspect: [{ label: 'docker ps -a', content: `${PS}\nNAMES       STATUS\nnotes-api   Restarting (1) 1 second ago` }],
          },
          {
            title: 'The database is still down',
            caption: 'The restarted app tries the database, gets `ECONNREFUSED` and exits with code 1 within a second. dockerd doubles the wait: 200 ms this time.',
            focus: ['dockerd', 'proc', 'db'],
            activeEdges: ['p-db', 'p-d'],
            nodeState: { proc: { tone: 'error', badge: 'exit 1' }, dockerd: { tone: 'busy', badge: 'wait 200 ms' }, db: { tone: 'error', badge: 'down' } },
            packets: [
              { path: ['proc', 'db'], label: 'connect' },
              { path: ['db', 'proc'], label: 'refused', tone: 'error', delay: 1 },
              { path: ['proc', 'dockerd'], label: 'exit 1', tone: 'error', delay: 2 },
            ],
            inspect: [{ label: 'docker logs (trimmed)', content: 'Error: connect ECONNREFUSED 10.0.1.20:5432', language: 'text' }],
          },
          {
            title: 'Restart 2 fails the same way',
            caption: 'After 200 ms dockerd starts it again. The database is still down, so the app exits again, and the next wait doubles to 400 ms. A real outage gets some time to clear instead of a storm of restarts.',
            focus: ['dockerd', 'proc'],
            activeEdges: ['d-p', 'p-d'],
            nodeState: { proc: { tone: 'error', badge: 'exit 1' }, dockerd: { tone: 'busy', badge: 'wait 400 ms' }, db: { tone: 'error', badge: 'down' } },
            packets: [
              { path: ['dockerd', 'proc'], label: 'start' },
              { path: ['proc', 'dockerd'], label: 'exit 1', tone: 'error', delay: 1 },
            ],
            inspect: [{ label: 'Restart schedule', content: 'restart 1   after 100 ms\nrestart 2   after 200 ms\nrestart 3   after 400 ms', language: 'text' }],
          },
          {
            title: 'Restart 3 fails too',
            caption: 'The third and last allowed restart comes 400 ms later, and it fails like the others.',
            focus: ['dockerd', 'proc'],
            activeEdges: ['d-p', 'p-d'],
            nodeState: { proc: { tone: 'error', badge: 'exit 1' }, dockerd: { tone: 'warn', badge: 'limit reached' }, db: { tone: 'error', badge: 'down' } },
            packets: [
              { path: ['dockerd', 'proc'], label: 'start' },
              { path: ['proc', 'dockerd'], label: 'exit 1', tone: 'error', delay: 1 },
            ],
          },
          {
            title: 'Three restarts used: Docker gives up',
            caption: 'The container stays exited with code 1, and its restart count shows why. Three tries in a few seconds can’t outlast a one-minute outage. Once the database is back, someone has to run `docker start notes-api`.',
            focus: ['proc', 'dockerd'],
            nodeState: { proc: { tone: 'error', badge: 'Exited (1)' }, dockerd: { badge: 'gave up' }, db: { tone: 'error', badge: 'down' } },
            inspect: [
              { label: 'docker ps -a', content: `${PS}\nNAMES       STATUS\nnotes-api   Exited (1) 6 seconds ago` },
              { label: 'docker inspect', content: "$ docker inspect -f '{{.RestartCount}}' notes-api\n3" },
            ],
          },
        ],
      },
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'Setting a restart policy and a longer stop timeout. A restart policy cannot be combined with `--rm`.',
      code: restartSession,
    },
    {
      kind: 'text',
      text: 'So which policy would have saved Maya’s night? `on-failure:3` spends its three restarts within a few seconds, long before a one-minute database outage ends. `unless-stopped` keeps trying, with waits that grow to at most a minute, so the API comes back within about a minute of the database. Here’s the same night again with `unless-stopped`.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'unless-stopped through the same outage',
        width: 800,
        height: 300,
        nodes: [rDockerd, rProc, rDb],
        edges: restartEdges,
        steps: [
          {
            title: 'Same night, a different policy',
            caption: 'This time the API runs with `--restart unless-stopped`. At 2:10 am the database stops, and the API exits with code 1, exactly as before. dockerd plans a restart after 100 ms.',
            focus: ['dockerd', 'proc', 'db'],
            activeEdges: ['p-d'],
            nodeState: { db: { tone: 'error', badge: 'down' }, proc: { tone: 'error', badge: 'exit 1' }, dockerd: { tone: 'busy', badge: 'wait 100 ms' } },
            packets: [{ path: ['proc', 'dockerd'], label: 'exit 1', tone: 'error' }],
            inspect: [{ label: 'How it was started', content: `$ docker run -d --name notes-api \\\n    --restart unless-stopped -p 8080:3000 \\\n    ${IMAGE}` }],
          },
          {
            title: 'No limit, just longer waits',
            caption: 'Each restart fails while the database is down, and each failure doubles the wait, up to a maximum of one minute. There’s no retry limit, so a long outage costs one start attempt a minute, not a storm.',
            focus: ['dockerd', 'proc'],
            activeEdges: ['d-p', 'p-d'],
            nodeState: { db: { tone: 'error', badge: 'down' }, proc: { tone: 'error', badge: 'exit 1' }, dockerd: { tone: 'busy', badge: 'wait up to 1 min' } },
            packets: [
              { path: ['dockerd', 'proc'], label: 'start' },
              { path: ['proc', 'dockerd'], label: 'exit 1', tone: 'error', delay: 1 },
            ],
            inspect: [{ label: 'Restart schedule', content: 'restart 1     after 100 ms\nrestart 2     after 200 ms\nrestart 3     after 400 ms\n…\nrestart 9     after 25.6 s\nrestart 10    after 51.2 s\nrestart 11+   after 1 min (the maximum)', language: 'text' }],
          },
          {
            title: 'The database comes back',
            caption: 'A minute later Postgres is running again. The API is still waiting for its next restart, which is at most a minute away.',
            focus: ['proc', 'db'],
            nodeState: { db: { tone: 'ok', badge: 'up again' }, proc: { tone: 'warn', badge: 'restarting' }, dockerd: { tone: 'busy', badge: 'waiting' } },
          },
          {
            title: 'The next restart connects',
            caption: 'When the wait ends, dockerd starts the container again. This time the database accepts the connection, so the API stays up and serves requests.',
            focus: ['dockerd', 'proc', 'db'],
            activeEdges: ['d-p', 'p-db'],
            nodeState: { db: { tone: 'ok', badge: 'up again' }, proc: { tone: 'ok', badge: 'running' } },
            packets: [
              { path: ['dockerd', 'proc'], label: 'start' },
              { path: ['proc', 'db'], label: 'connect', delay: 1 },
              { path: ['db', 'proc'], label: 'accepted', tone: 'response', delay: 2 },
            ],
            inspect: [{ label: 'docker ps -a', content: `${PS}\nNAMES       STATUS\nnotes-api   Up 3 seconds` }],
          },
          {
            title: 'Ten good seconds reset the wait',
            caption: 'The container stays up for at least 10 seconds, so Docker counts the restart as a success and resets the wait to 100 ms. The API came back on its own, within about a minute of the database, and nobody had to wake up.',
            focus: ['dockerd', 'proc', 'db'],
            activeEdges: ['p-db'],
            nodeState: { db: { tone: 'ok', badge: 'up' }, proc: { tone: 'ok', badge: 'up 10 s +' }, dockerd: { tone: 'ok', badge: 'wait = 100 ms' } },
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**`on-failure:3` gives up after three tries. `unless-stopped` keeps trying until you stop it.**',
    },
    {
      kind: 'think',
      question: 'Back to deploy day. Every deploy of the notes API pauses for exactly 10 seconds while the old container stops, and `docker ps -a` shows `Exited (137)` for it. Users see a few failed requests at that moment. What’s happening, and how do you fix it?',
      answer: 'The app ignores SIGTERM, so `docker stop` waits the full 10-second grace period and then sends SIGKILL, which gives exit code 137. Requests in progress at that moment are cut off. It’s the shopkeeper with headphones. The likely cause is an app running as PID 1 with no SIGTERM listener, or a shell-form `CMD` that makes `/bin/sh` PID 1. Fix it by adding a SIGTERM handler that closes the server and exits, using the exec form of `CMD`, and optionally running with `--init`. Stops then take about as long as the slowest request in progress, and end with code 0.',
    },
  ],
  takeaways: [
    'A container moves through **created**, **running**, **paused** and **exited**, and is finally removed. `restarting`, `removing` and `dead` are short or error states.',
    '`docker stop` sends **SIGTERM**, waits (10 s by default on Linux), then sends **SIGKILL**. `docker kill` sends SIGKILL at once.',
    'A process killed by a signal exits with **128 + the signal number**: 137 for SIGKILL, 143 for SIGTERM. Check `OOMKilled` to tell an OOM kill from other causes of 137.',
    'As **PID 1**, an app receives only signals it handles. Handle SIGTERM, use the exec form of `CMD`, and consider `--init`.',
    'Restart policies (`no`, `on-failure`, `always`, `unless-stopped`) restart exited containers, with a wait that starts at 100 ms and doubles.',
  ],
  explainIt:
    'A container is created, then started, and from running it can be paused, which freezes it with the cgroup freezer, or it can exit. An exited container keeps its writable layer and logs until docker rm removes it. docker stop sends SIGTERM, waits ten seconds by default, then sends SIGKILL. A process killed by a signal gets exit code 128 plus the signal number, so 137 means SIGKILL, and OOMKilled tells you whether the kernel’s OOM killer sent it. Because the app is PID 1 in its namespace, it only gets signals it handles. So we handle SIGTERM in the app, use the exec form of CMD, and sometimes add --init. Restart policies like on-failure and unless-stopped bring crashed containers back, with a growing delay between attempts.',
  references: [
    {
      title: 'docker container stop',
      url: 'https://docs.docker.com/reference/cli/docker/container/stop/',
      source: 'Docker documentation',
      note: 'The stop signal, the grace period and its defaults.',
    },
    {
      title: 'Start containers automatically',
      url: 'https://docs.docker.com/engine/containers/start-containers-automatically/',
      source: 'Docker documentation',
      note: 'The restart policies and the exact rules for when they apply.',
    },
    {
      title: 'docker container run',
      url: 'https://docs.docker.com/reference/cli/docker/container/run/',
      source: 'Docker documentation',
      note: 'Reference for --init, --restart, --stop-signal and --stop-timeout.',
    },
    {
      title: 'pid_namespaces(7): overview of Linux PID namespaces',
      url: 'https://man7.org/linux/man-pages/man7/pid_namespaces.7.html',
      source: 'Linux man-pages',
      note: 'Why PID 1 ignores signals it has no handler for, and what happens when it exits.',
    },
    {
      title: 'Docker and Node.js Best Practices',
      url: 'https://github.com/nodejs/docker-node/blob/main/docs/BestPractices.md',
      source: 'Node.js Docker team',
      note: 'Signal handling, PID 1 and --init advice for Node.js containers in particular.',
    },
  ],
});
