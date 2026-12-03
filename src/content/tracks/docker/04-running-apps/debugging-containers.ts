import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

const lines = (...l: string[]) => l.join('\n');

const IMAGE = 'registry.example.com/acme/notes-api:1.4.2';

// ---------------------------------------------------------------------------
// Diagram 1: a container that keeps restarting
// ---------------------------------------------------------------------------

const maya: DiagramNode = {
  id: 'maya',
  label: 'Maya',
  sublabel: 'ssh terminal',
  kind: 'user',
  x: 90,
  y: 90,
  w: 130,
  info: 'Maya, logged in to the office server over SSH. Every command she types goes to the Docker daemon as an API request.',
};

const dockerd: DiagramNode = {
  id: 'dockerd',
  label: 'dockerd',
  sublabel: 'state, events, logs',
  kind: 'server',
  x: 340,
  y: 90,
  w: 180,
  info: 'The Docker daemon. It records each container’s state and restart count, keeps a short history of events in memory, and writes everything the app prints to a log file.',
};

const apiBox: DiagramNode = {
  id: 'api',
  label: 'notes-api',
  sublabel: '--memory 256m',
  kind: 'container',
  x: 620,
  y: 90,
  w: 160,
  info: 'The notes API, started with `--memory 256m` and `--restart unless-stopped`. Its cgroup lets it use at most 256 MiB of memory.',
};

const logFile: DiagramNode = {
  id: 'logs',
  label: 'Log file',
  sublabel: 'json-file driver',
  kind: 'file',
  x: 340,
  y: 250,
  w: 160,
  info: 'With the default `json-file` logging driver, dockerd stores every line the app writes to stdout or stderr in a file on the host. `docker logs` reads it back.',
};

const kernel: DiagramNode = {
  id: 'kernel',
  label: 'Kernel',
  sublabel: 'OOM killer',
  kind: 'generic',
  x: 620,
  y: 250,
  w: 160,
  info: 'The Linux kernel enforces the cgroup’s memory limit. When the container needs more than 256 MiB and nothing can be freed, its OOM killer ends a process with SIGKILL.',
};

const PS_FMT = '$ docker ps -a --format \\\n    "table {{.Names}}\\t{{.RunningFor}}\\t{{.Status}}"';

// ---------------------------------------------------------------------------
// Diagram 2: a distroless container and a debug sidecar
// ---------------------------------------------------------------------------

const maya2: DiagramNode = {
  ...maya,
  sublabel: 'laptop',
  y: 170,
  info: 'Maya, on her laptop. She tests the API with `curl` and runs Docker commands on the server over SSH.',
};

const dockerd2: DiagramNode = {
  ...dockerd,
  sublabel: 'on the server',
  x: 340,
  y: 270,
  w: 160,
  info: 'The Docker daemon on the office server. It starts processes inside containers for `docker exec`, and creates the debug container.',
};

const apiDistroless: DiagramNode = {
  id: 'api',
  label: 'notes-api',
  sublabel: 'distroless, no shell',
  kind: 'container',
  x: 620,
  y: 100,
  w: 180,
  info: 'notes-api built on `gcr.io/distroless/nodejs22-debian13:nonroot`. It holds Node.js, the app and its libraries, and nothing else: no shell, no `ps`, no `curl`. It runs as user 65532 and group 65532.',
};

const sidecar: DiagramNode = {
  id: 'debug',
  label: 'debug sidecar',
  sublabel: 'busybox:1.37',
  kind: 'container',
  x: 620,
  y: 270,
  w: 180,
  hidden: true,
  info: 'A throwaway container from the small `busybox` image, which has a shell and hundreds of tiny tools in one small program. It joins notes-api’s PID and network namespaces, so it sees the same processes and the same network.',
};

const execError = lines(
  '$ docker exec -it notes-api sh',
  'OCI runtime exec failed: exec failed: unable to start',
  'container process: exec: "sh": executable file not',
  'found in $PATH: unknown',
);

const sidecarRun = `docker run --rm -it --user 65532:65532 \\
  --pid container:notes-api \\
  --network container:notes-api \\
  busybox:1.37 sh`;

// ---------------------------------------------------------------------------
// Code blocks
// ---------------------------------------------------------------------------

const psSession = `# Running containers only
$ docker ps --format "table {{.Names}}\\t{{.Status}}"
NAMES       STATUS
notes-api   Up 6 minutes
postgres    Up 2 hours

# All containers, including exited ones
$ docker ps -a --format "table {{.Names}}\\t{{.Status}}"
NAMES            STATUS
notes-api        Up 6 minutes
notes-api-test   Exited (137) 3 minutes ago
postgres         Up 2 hours`;

const logsSession = `# The last 20 lines
docker logs --tail 20 notes-api

# Everything from the last 15 minutes, with Docker's timestamps
docker logs --since 15m -t notes-api

# A window of time, as RFC 3339 timestamps
docker logs --since 2026-11-27T18:00:00Z --until 2026-11-27T18:05:00Z notes-api

# Keep streaming new lines until Ctrl+C, starting with the last 50
docker logs -f --tail 50 notes-api`;

const inspectState = `$ docker inspect -f '{{json .State}}' notes-api-test
{
  "Status": "exited",
  "Running": false,
  "Paused": false,
  "Restarting": false,
  "OOMKilled": true,
  "Dead": false,
  "Pid": 0,
  "ExitCode": 137,
  "Error": "",
  "StartedAt": "2026-11-27T18:14:05.118927431Z",
  "FinishedAt": "2026-11-27T18:31:43.552310877Z"
}`;

const inspectMore = `# Health: status, failures in a row, and each check's output
docker inspect -f '{{json .State.Health}}' notes-api

# Mounts: what is mounted where, and whether it is writable
docker inspect -f '{{json .Mounts}}' postgres

# Networks: which networks the container joined, and its address on each
docker inspect -f '{{range $k, $v := .NetworkSettings.Networks}}{{$k}} {{$v.IPAddress}} {{end}}' notes-api

# Limits: the memory limit in bytes (268435456 = 256 MiB, 0 = none)
docker inspect -f '{{.HostConfig.Memory}}' notes-api`;

const eventsSession = `# die and oom events for notes-api from the last hour, then new ones live
$ docker events --since 1h \\
    --filter container=notes-api \\
    --filter event=die --filter event=oom
2026-11-27T18:02:11.951182044Z container oom 4f7a9c2e81b3… (image=${IMAGE}, name=notes-api)
2026-11-27T18:02:12.020493107Z container die 4f7a9c2e81b3… (execDuration=821, exitCode=137, image=${IMAGE}, name=notes-api)
2026-11-27T18:09:47.310227583Z container oom 4f7a9c2e81b3… (image=${IMAGE}, name=notes-api)
2026-11-27T18:09:47.392815460Z container die 4f7a9c2e81b3… (execDuration=454, exitCode=137, image=${IMAGE}, name=notes-api)`;

const execSession = `# Which database host did the app really get?
$ docker exec notes-api printenv DB_HOST
postgres

# Can it resolve that name? Node.js is in the image, so use it
$ docker exec notes-api node -e "require('dns').lookup('postgres', (e, a) => console.log(e || a))"
172.18.0.2

# An interactive shell, if the image has one
$ docker exec -it notes-api sh`;

const statsSession = `$ docker stats --no-stream \\
    --format "table {{.Name}}\\t{{.CPUPerc}}\\t{{.MemUsage}}\\t{{.MemPerc}}"
NAME        CPU %     MEM USAGE / LIMIT     MEM %
notes-api   2.41%     231.4MiB / 256MiB     90.39%
postgres    0.03%     38.2MiB / 7.66GiB     0.49%`;

const cpSession = `# Copy a file out of a container, running or stopped
docker cp notes-api:/app/src/config.js ./config-in-container.js
diff ./src/config.js ./config-in-container.js

# Copy a file in, for example a corrected config to test
docker cp ./src/config.js notes-api:/app/src/config.js`;

const debugCommand = `# Docker Desktop: a shell with tools, in any container or image
docker debug notes-api`;

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'It’s Friday, a little after six. Ravi from support messages Maya: people keep seeing “Something went wrong” in the notes app. It’s happened several times this evening, and each time the app works again a few seconds later. Maya logs in to the office server and types `docker ps`. notes-api is there, `Up 41 seconds`.\n\nForty-one seconds. She deployed it three hours ago.\n\nSomething is killing the container, and Docker is quietly starting it again. Nothing on the screen says what. This lesson is about finding out, with a short method that works for almost any misbehaving container: look from the outside first, and go inside only when you have to.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'A car at the service center',
      text: 'You bring your car in because it keeps stalling. A good mechanic doesn’t open the engine first. She reads the warning light on the dashboard, listens to what you say happened, pulls up the car’s service record, and plugs in to read its trip log: engine off at 6:02, started again at 6:03. Then she watches the gauges with the engine running. Only after all that does she open the bonnet.\n\nSome new engines are sealed, with no way in. For those she plugs a diagnostic scanner into the port beside the engine and reads everything from outside.',
    },
    {
      kind: 'table',
      caption: 'Each thing the mechanic checks has a Docker command.',
      columns: ['At the service center', 'For a container'],
      rows: [
        ['The warning light and its code', '`docker ps -a`: the status and the exit code'],
        ['What the driver says happened', '`docker logs`: what the app printed'],
        ['The service record and spec sheet', '`docker inspect`: state, health, mounts, networks, limits'],
        ['The trip log with times', '`docker events`: what Docker did, and when'],
        ['The gauges, engine running', '`docker stats`: live CPU and memory'],
        ['Opening the bonnet', '`docker exec`: run a command inside the container'],
        ['A scanner on a sealed engine', 'A debug container that shares the container’s namespaces'],
        ['Taking a part to the workbench', '`docker cp`: copy a file out of the container'],
      ],
    },
    {
      kind: 'terms',
      items: [
        { term: 'Exit code', meaning: 'The number a process leaves behind when it ends. 0 means success. A process killed by a signal gets 128 plus the signal number.' },
        { term: 'Container log', meaning: 'Everything the container’s main process writes to stdout and stderr. Docker captures it and keeps it until the container is removed.' },
        { term: 'Docker event', meaning: 'A record of something Docker did or saw happen to an object, such as a container starting, dying or running out of memory.' },
        { term: 'OOM kill', meaning: 'OOM means out of memory. When a container hits its memory limit, the kernel’s OOM killer ends a process with SIGKILL.' },
        { term: 'Distroless image', meaning: 'An image with only the app and its runtime: no shell, no package manager, no everyday tools.' },
        { term: 'Debug sidecar', meaning: 'A throwaway container you start next to a broken one, sharing its namespaces, to bring in the tools it lacks.' },
      ],
    },
    { kind: 'heading', text: 'From the outside in' },
    {
      kind: 'text',
      text: 'Here’s the order Maya follows. Each step is cheaper than the next and answers a narrower question.',
    },
    {
      kind: 'list',
      ordered: true,
      items: [
        '**Status.** Is it running, restarting or exited? With which exit code?',
        '**Logs.** What did the app say before it stopped?',
        '**Inspect and events.** What does Docker know about this container, and what happened to it, when?',
        '**Live numbers.** Is it short of memory or busy on CPU right now?',
        '**Inside.** Only now: run commands in the container, or next to it.',
      ],
    },
    {
      kind: 'text',
      text: 'Watch the method find Maya’s problem. Every command is one request to dockerd, and dockerd answers from what it has recorded.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Why does notes-api keep restarting?',
        width: 800,
        height: 340,
        nodes: [maya, dockerd, apiBox, logFile, kernel],
        edges: [
          { id: 'm-d', from: 'maya', to: 'dockerd' },
          { id: 'd-a', from: 'dockerd', to: 'api' },
          { id: 'd-l', from: 'dockerd', to: 'logs' },
          { id: 'k-a', from: 'kernel', to: 'api' },
        ],
        steps: [
          {
            title: 'Short bursts of errors',
            caption: 'notes-api runs on the office server with a 256 MiB memory limit and `--restart unless-stopped`. Users keep seeing short bursts of errors. Maya starts at the outside, with the status.',
            focus: ['maya', 'dockerd', 'api'],
            nodeState: { api: { tone: 'warn', badge: 'errors' } },
            inspect: [
              {
                label: 'How it was started',
                content: `$ docker run -d --name notes-api --memory 256m \\\n    --restart unless-stopped -p 8080:3000 \\\n    ${IMAGE}`,
              },
            ],
          },
          {
            title: 'Status: created 3 hours ago, up 41 seconds',
            caption: 'The container was created three hours ago, but its process has been up for only 41 seconds. So the process keeps ending, and the restart policy keeps starting a new one.',
            focus: ['maya', 'dockerd'],
            activeEdges: ['m-d'],
            nodeState: { api: { tone: 'warn', badge: 'up 41 s' } },
            packets: [
              { path: ['maya', 'dockerd'], label: 'docker ps -a' },
              { path: ['dockerd', 'maya'], label: 'Up 41 seconds', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Terminal', content: `${PS_FMT}\nNAMES       CREATED       STATUS\nnotes-api   3 hours ago   Up 41 seconds` }],
          },
          {
            title: 'Logs: no error at all',
            caption: 'dockerd reads the log file back. The last request before the restart is an export, then the next line is a fresh start. No stack trace. A process killed by SIGKILL gets no chance to print anything.',
            focus: ['maya', 'dockerd', 'logs'],
            activeEdges: ['m-d', 'd-l'],
            packets: [
              { path: ['maya', 'dockerd'], label: 'docker logs' },
              { path: ['dockerd', 'logs'], label: 'read', tone: 'data', delay: 1 },
              { path: ['logs', 'dockerd', 'maya'], label: 'last lines', tone: 'response', delay: 2 },
            ],
            inspect: [
              {
                label: 'Terminal (timestamps shortened)',
                content: lines(
                  '$ docker logs -t --since 10m notes-api',
                  '2026-11-27T18:09:44.207Z GET /notes 200 31ms',
                  '2026-11-27T18:09:45.861Z GET /notes/export started',
                  '2026-11-27T18:09:48.293Z notes-api listening on 0.0.0.0:3000',
                ),
              },
            ],
          },
          {
            title: 'Inspect: six restarts, current run looks fine',
            caption: '`docker inspect` describes the run in progress: running, exit code 0. But the restart count is 6. The details of the crash that ended the previous run aren’t in `State` any more.',
            focus: ['maya', 'dockerd'],
            activeEdges: ['m-d'],
            nodeState: { dockerd: { badge: 'restarts: 6' } },
            packets: [
              { path: ['maya', 'dockerd'], label: 'docker inspect' },
              { path: ['dockerd', 'maya'], label: 'running, 6', tone: 'response', delay: 1 },
            ],
            inspect: [
              {
                label: 'Terminal',
                content: lines(
                  "$ docker inspect -f \\",
                  "    '{{.State.Status}} {{.State.ExitCode}} {{.RestartCount}}' \\",
                  '    notes-api',
                  'running 0 6',
                ),
              },
            ],
          },
          {
            title: 'Events: oom, then die with 137',
            caption: 'Events are the trip log. Each restart is preceded by an `oom` event and a `die` event with exit code 137: the kernel killed the process for using too much memory.',
            focus: ['maya', 'dockerd'],
            activeEdges: ['m-d'],
            packets: [
              { path: ['maya', 'dockerd'], label: 'docker events' },
              { path: ['dockerd', 'maya'], label: 'oom, die 137', tone: 'response', delay: 1 },
            ],
            inspect: [
              {
                label: 'docker events (trimmed)',
                content: lines(
                  '18:02:11.95 container oom 4f7a… (name=notes-api)',
                  '18:02:12.02 container die 4f7a… (…, exitCode=137, …)',
                  '18:09:47.31 container oom 4f7a… (name=notes-api)',
                  '18:09:47.39 container die 4f7a… (…, exitCode=137, …)',
                ),
              },
            ],
          },
          {
            title: 'Stats: memory near the limit',
            caption: 'Maya keeps `docker stats` open and asks Ravi to try an export. dockerd reads the container’s cgroup counters. Memory climbs from about 70 MiB to 231 MiB, 90% of the limit.',
            focus: ['maya', 'dockerd', 'api'],
            activeEdges: ['m-d', 'd-a'],
            nodeState: { api: { tone: 'warn', badge: '231 / 256 MiB' } },
            packets: [
              { path: ['maya', 'dockerd'], label: 'docker stats' },
              { path: ['dockerd', 'api'], label: 'read cgroup', tone: 'data', delay: 1 },
              { path: ['api', 'dockerd', 'maya'], label: '231MiB / 256MiB', tone: 'response', delay: 2 },
            ],
            inspect: [{ label: 'docker stats', content: 'NAME        CPU %     MEM USAGE / LIMIT     MEM %\nnotes-api   2.41%     231.4MiB / 256MiB     90.39%' }],
          },
          {
            title: 'The kernel ends it',
            caption: 'The export keeps building one big array in memory. The container needs more than 256 MiB, so the kernel’s OOM killer sends SIGKILL to `node`. Mid-request, with no log line.',
            focus: ['kernel', 'api'],
            activeEdges: ['k-a'],
            nodeState: { api: { tone: 'error', badge: 'killed' }, kernel: { tone: 'error', badge: 'limit hit' } },
            packets: [{ path: ['kernel', 'api'], label: 'SIGKILL', tone: 'error' }],
          },
          {
            title: 'dockerd records it and restarts',
            caption: 'dockerd records the `oom` and `die` events with exit code 137, then the restart policy starts a new process. Users see errors for a few seconds, then it works again. That’s Ravi’s report, explained.',
            focus: ['api', 'dockerd'],
            activeEdges: ['d-a'],
            nodeState: { api: { tone: 'warn', badge: 'restart 7' }, dockerd: { tone: 'warn', badge: 'die 137' } },
            packets: [
              { path: ['api', 'dockerd'], label: 'exit 137', tone: 'event' },
              { path: ['dockerd', 'api'], label: 'start', delay: 1 },
            ],
          },
          {
            title: 'The fix: stream the export',
            caption: 'Maya changes the export to stream rows to the response instead of collecting them first, and deploys. Memory stays near 70 MiB during an export. No more `oom` events. A few Docker commands found the cause before she opened the code.',
            focus: ['maya', 'dockerd', 'api'],
            activeEdges: ['m-d', 'd-a'],
            nodeState: { api: { tone: 'ok', badge: '72 / 256 MiB' } },
            packets: [
              { path: ['maya', 'dockerd'], label: 'docker stats' },
              { path: ['dockerd', 'maya'], label: '72MiB / 256MiB', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'docker stats, during an export', content: 'NAME        CPU %     MEM USAGE / LIMIT    MEM %\nnotes-api   3.10%     72.6MiB / 256MiB     28.36%' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Notice what didn’t help: the logs. A killed process can’t explain itself, so the evidence lived in Docker’s own records.\n\n**Look from the outside first. Docker often knows why a container died even when the app never got to say.**',
    },
    { kind: 'heading', text: 'Status and exit codes' },
    {
      kind: 'text',
      text: 'The restart policy hid the crash behind a fresh process. To see one clearly, Maya starts a test copy, `notes-api-test`, with the same memory limit and no restart policy. After the next export, it’s gone from `docker ps`. That command lists only running containers. Add `-a` to see exited ones too.',
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'An exited container is still there, with its exit code, until someone removes it.',
      code: psSession,
    },
    {
      kind: 'text',
      text: 'The number in brackets is the first clue. [Container lifecycle](lesson:container-lifecycle) explains where each code comes from. Here’s the short version to keep at hand while debugging.',
    },
    {
      kind: 'table',
      caption: 'The exit codes you’ll meet most. 125 to 127 come from `docker run` itself: Docker failed, or the command couldn’t be run or found. See the lifecycle lesson.',
      columns: ['Code', 'Meaning', 'Look next at'],
      rows: [
        ['0', 'The process finished on purpose', 'Whether it was meant to keep running: a one-off command, or a server that exits after setup'],
        ['1', 'The app reported an error and exited', '`docker logs`: an unhandled exception, a missing setting, a refused connection'],
        ['137', '128 + 9: killed by SIGKILL', '`OOMKilled` in `docker inspect` and `oom` events; otherwise a `docker kill` or a stop that hit its timeout'],
        ['139', '128 + 11: SIGSEGV, a segmentation fault', 'The process touched memory it doesn’t own. In a Node.js app, a native add-on is a good first suspect'],
        ['143', '128 + 15: ended by SIGTERM', 'A stop the app didn’t handle itself; usually harmless, since someone asked it to stop'],
      ],
    },
    {
      kind: 'text',
      text: '**The status line tells you which kind of problem you have before you read a single log line.**',
    },
    { kind: 'heading', text: 'docker logs: what the app said' },
    {
      kind: 'text',
      text: '`docker logs` prints what the container’s main process wrote to stdout and stderr. It works on exited containers too, because Docker keeps the log until the container is removed. Containers started with `--rm` lose their logs the moment they exit.\n\nOn a busy service the full log is long, so narrow it down.',
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'The four ways of narrowing logs you’ll use most.',
      code: logsSession,
    },
    {
      kind: 'text',
      text: '`--tail` (or `-n`) keeps only the last lines. `--since` and `--until` take a relative time such as `15m` or `2h`, or an exact timestamp. `-t` adds the time Docker received each line, which helps when the app doesn’t print its own. `-f` follows the log live, like `tail -f`.\n\nOne catch: Docker sees only stdout and stderr. An app that writes its log to a file inside the container shows nothing in `docker logs`. That’s why images send logs to stdout, and why official images such as `nginx` link their log files to it.',
    },
    { kind: 'heading', text: 'docker inspect: Docker’s record' },
    {
      kind: 'text',
      text: '`docker inspect` prints everything Docker knows about a container as JSON: hundreds of lines. Use `-f` with a Go template to pick out the part you need. `{{json .State}}` prints one section as JSON. Here’s the test copy after its crash.',
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'The State section of an exited container, formatted for reading.',
      code: inspectState,
    },
    {
      kind: 'text',
      text: '`OOMKilled: true` and `ExitCode: 137` settle it: the kernel killed the process for memory. `StartedAt` and `FinishedAt` show it ran for a little under 18 minutes. `Error` holds Docker’s own message when a start fails, such as a missing file in `CMD`.\n\nThis record describes the **latest** run. When the container starts again, as with Maya’s restart policy, the crash details give way to the new run. That’s what events are for. A few other sections answer the next most common questions.',
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'Health, mounts, networks and limits, one template each.',
      code: inspectMore,
    },
    {
      kind: 'list',
      items: [
        '**`State.Health`** appears when the image or `docker run` defines a healthcheck. It holds the status (`starting`, `healthy` or `unhealthy`), `FailingStreak` (failures in a row) and a `Log` of recent checks, each with its exit code and output. Docker stores the first 4096 bytes of each check’s output.',
        '**`Mounts`** lists each volume, bind mount and tmpfs: its `Type`, `Source` on the host, `Destination` in the container, and `RW` (writable or not). A typo in `Destination` means the data goes to the writable layer instead of the volume ([Volumes and persistent data](lesson:volumes-and-data)).',
        '**`NetworkSettings.Networks`** shows each network the container joined and its IP address there. A container that should find `postgres` by name but sits on the default `bridge` network won’t, because only user-defined networks have Docker’s DNS ([Container networking](lesson:container-networking)).',
      ],
    },
    { kind: 'heading', text: 'docker events: what happened, and when' },
    {
      kind: 'text',
      text: 'Docker reports what happens to containers as events: `create`, `start`, `die`, `oom`, `kill`, `stop`, `restart`, `health_status`, `destroy` and more. `docker events` streams them live. With `--since`, it first replays recent ones, from a short history Docker keeps in memory. Filters with the same key are combined with OR, so two `event` filters show both kinds.',
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'The trip log for notes-api. Each line has a time, the object type, the action, the ID and attributes.',
      code: eventsSession,
    },
    {
      kind: 'text',
      text: 'Each pair reads as one sentence: the kernel reported out of memory, then the process died with code 137. A `die` with no `oom` before it means something else ended the process. Keep `docker events` running in a second terminal while you reproduce a problem; you’ll see each `kill`, `die`, `start` and health change the moment it happens.\n\n**Inspect shows the latest run. Events show the story across runs.**',
    },
    { kind: 'heading', text: 'Inside a running container: exec and stats' },
    {
      kind: 'text',
      text: 'When the outside view isn’t enough, open the bonnet. `docker exec` starts a **new** process inside a running container, in the same namespaces as the app. It sees the app’s files, environment and network exactly as the app does. That makes it the quickest way to check what the app really got, as opposed to what you think you gave it.',
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'Checking a setting and a DNS lookup from the app’s point of view.',
      code: execSession,
    },
    {
      kind: 'text',
      text: '**What just happened.** `printenv` showed the value the app received. The `node -e` line asked the container’s own resolver for `postgres` and got the database’s address on the shared network. No extra tools were needed, because Node.js is already in the image. `-it` gives you an interactive terminal; `-u` runs the command as another user, and `-e` adds an environment variable for that one command.\n\nThe gauges come from `docker stats`. It reads each container’s cgroup counters and refreshes every second; `--no-stream` prints one snapshot.',
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'One snapshot of CPU and memory. MEM USAGE / LIMIT shows the cgroup limit when one is set, or the host’s memory when not.',
      code: statsSession,
    },
    {
      kind: 'think',
      question: 'notes-api-test has exited. `docker logs` and `docker cp` still work on it, but `docker exec` fails with “container is not running”. Why the difference?',
      answer: '`docker exec` starts a new process inside the container’s namespaces, and those exist only while the main process is alive. An exited container has no process and no namespaces to join. Logs are different: Docker wrote them to a file on the host as they arrived. The container’s filesystem, its image layers plus its writable layer, also stays on disk until `docker rm`, so `docker cp` can still read it. To look around in an exited container’s files with a shell, copy the files out, or commit the container to an image and run that.',
    },
    { kind: 'heading', text: 'When there is no shell' },
    {
      kind: 'text',
      text: '[Multi-stage builds](lesson:multi-stage-builds) showed a distroless runtime stage for notes-api, and Maya now ships it. Fewer programs means fewer flaws to patch. It also means `docker exec -it notes-api sh` has nothing to run: no shell, no `ps`, no `curl`. That’s the sealed engine.\n\nThe scanner on the side port is a **debug sidecar**. Remember from [Namespaces and cgroups](lesson:namespaces-and-cgroups) that a container is a process inside its own namespaces. `docker run` can put a new container into an **existing** container’s namespaces instead of making fresh ones. `--pid container:notes-api` shares its process list. `--network container:notes-api` shares its network: same interfaces, same IP address, same `127.0.0.1`. The sidecar brings its own filesystem, with its own tools.',
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'A busybox shell in notes-api’s PID and network namespaces. --rm deletes it on exit.',
      code: sidecarRun,
    },
    {
      kind: 'text',
      text: 'Why `--user 65532:65532`? Through the shared PID namespace, the app’s files are visible at `/proc/1/root`. The kernel lets you look there only if you run as the same user and group as the process, or hold the `CAP_SYS_PTRACE` capability. The distroless `nonroot` image runs as user 65532 and group 65532, so the sidecar does too. Give both numbers: busybox has no user 65532, so with `--user 65532` alone Docker would put the sidecar in group 0, and the check would fail. Here’s a real problem solved this way.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Debugging a distroless container with a sidecar',
        width: 800,
        height: 345,
        nodes: [maya2, dockerd2, apiDistroless, sidecar],
        edges: [
          { id: 'm-a', from: 'maya', to: 'api' },
          { id: 'm-d', from: 'maya', to: 'dockerd' },
          { id: 'd-a', from: 'dockerd', to: 'api' },
          { id: 'd-s', from: 'dockerd', to: 'debug', hidden: true },
          { id: 's-a', from: 'debug', to: 'api', hidden: true },
        ],
        groups: [{ id: 'ns', label: 'notes-api’s namespaces', x: 515, y: 45, w: 210, h: 290, hidden: true }],
        steps: [
          {
            title: 'The port refuses the connection',
            caption: 'notes-api now runs on distroless with `-p 8080:3000`, and its log says it’s listening on port 3000. Yet Maya’s `curl` is refused. `docker port` shows the port is published. So is the app really listening?',
            focus: ['maya', 'api'],
            activeEdges: ['m-a'],
            nodeState: { api: { tone: 'warn', badge: 'no answer' } },
            packets: [
              { path: ['maya', 'api'], label: 'GET /healthz' },
              { path: ['api', 'maya'], label: 'refused', tone: 'error', delay: 1 },
            ],
            inspect: [
              {
                label: 'Maya’s laptop',
                content: lines(
                  '$ curl http://192.168.1.50:8080/healthz',
                  'curl: (7) Failed to connect to 192.168.1.50 port 8080',
                  '    after 2 ms: Couldn\'t connect to server',
                ),
              },
              { label: 'On the server', content: lines('$ docker port notes-api', '3000/tcp -> 0.0.0.0:8080', '3000/tcp -> [::]:8080') },
            ],
          },
          {
            title: 'docker exec has nothing to run',
            caption: 'Maya’s usual move is a shell inside the container. dockerd asks the runtime to start `sh` in notes-api, and it fails: the image has no `sh` at all.',
            focus: ['maya', 'dockerd', 'api'],
            activeEdges: ['m-d', 'd-a'],
            nodeState: { api: { tone: 'warn', badge: 'no shell' } },
            packets: [
              { path: ['maya', 'dockerd', 'api'], label: 'exec sh' },
              { path: ['api', 'dockerd', 'maya'], label: 'not found', tone: 'error', delay: 2 },
            ],
            inspect: [{ label: 'Terminal', content: execError }],
          },
          {
            title: 'Start a sidecar in its namespaces',
            caption: 'dockerd creates a busybox container, but instead of fresh PID and network namespaces it joins notes-api’s. It runs as user and group 65532, like the app.',
            show: ['debug', 'd-s', 's-a', 'ns'],
            focus: ['maya', 'dockerd', 'debug', 'api'],
            activeEdges: ['m-d', 'd-s', 's-a'],
            nodeState: { debug: { tone: 'ok', badge: 'sh ready' } },
            packets: [
              { path: ['maya', 'dockerd'], label: 'docker run' },
              { path: ['dockerd', 'debug'], label: 'create + start', delay: 1 },
            ],
            inspect: [{ label: 'Command', content: `$ ${sidecarRun.replace(/\n {2}/g, '\n    ')}` }],
          },
          {
            title: 'The same processes',
            caption: 'In the shared PID namespace, `ps` lists the app as PID 1, next to the sidecar’s own shell. The app’s process is untouched; the sidecar only looks.',
            focus: ['debug', 'api'],
            activeEdges: ['s-a'],
            nodeState: { debug: { badge: 'ps' } },
            packets: [
              { path: ['debug', 'api'], label: 'read /proc', tone: 'data' },
              { path: ['api', 'debug'], label: 'PID 1: node', tone: 'response', delay: 1 },
            ],
            inspect: [
              {
                label: 'In the sidecar',
                content: lines(
                  '/ $ ps',
                  'PID   USER     TIME  COMMAND',
                  '    1 65532     0:03 /nodejs/bin/node server.js',
                  '   14 65532     0:00 sh',
                  '   21 65532     0:00 ps',
                ),
              },
            ],
          },
          {
            title: 'The same files, through /proc',
            caption: '`/proc/1/root` is the app’s root filesystem, seen from the sidecar. Maya checks that the image holds what she expects.',
            focus: ['debug', 'api'],
            activeEdges: ['s-a'],
            nodeState: { debug: { badge: 'ls' } },
            packets: [
              { path: ['debug', 'api'], label: 'ls /proc/1/root', tone: 'data' },
              { path: ['api', 'debug'], label: 'file list', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'In the sidecar', content: lines('/ $ ls /proc/1/root/app', 'node_modules  package.json  server.js     src') }],
          },
          {
            title: 'From inside, the app answers',
            caption: 'The sidecar shares the app’s network, so its `127.0.0.1` is the app’s loopback. A request there gets `200 OK`. The app works.',
            focus: ['debug', 'api'],
            activeEdges: ['s-a'],
            nodeState: { api: { tone: 'ok', badge: 'answers' } },
            packets: [
              { path: ['debug', 'api'], label: 'GET 127.0.0.1' },
              { path: ['api', 'debug'], label: '200 ok', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'In the sidecar', content: lines('/ $ wget -qO- http://127.0.0.1:3000/healthz', 'ok') }],
          },
          {
            title: 'But only on 127.0.0.1',
            caption: '`netstat` shows the app listening on `127.0.0.1:3000` only. Published traffic arrives at the container’s bridge address, `172.18.0.3`, where nothing listens. That’s the refusal Maya saw.',
            focus: ['debug', 'api'],
            activeEdges: ['s-a'],
            nodeState: { api: { tone: 'error', badge: '127.0.0.1 only' } },
            packets: [
              { path: ['debug', 'api'], label: 'GET 172.18.0.3' },
              { path: ['api', 'debug'], label: 'refused', tone: 'error', delay: 1 },
            ],
            inspect: [
              {
                label: 'In the sidecar',
                content: lines(
                  '/ $ netstat -tln',
                  'Proto Recv-Q Send-Q Local Address    Foreign Address  State',
                  'tcp        0      0 127.0.0.1:3000   0.0.0.0:*        LISTEN',
                  '/ $ wget -qO- http://172.18.0.3:3000/healthz',
                  "wget: can't connect to remote host (172.18.0.3):",
                  '    Connection refused',
                ),
              },
            ],
          },
          {
            title: 'Fix, and nothing left behind',
            caption: 'Maya exits the shell and `--rm` deletes the sidecar. She changes the app to listen on `0.0.0.0` and redeploys. Her `curl` now gets `200 OK`. The image never needed a shell.',
            hide: ['debug', 'd-s', 's-a', 'ns'],
            focus: ['maya', 'api'],
            activeEdges: ['m-a'],
            nodeState: { api: { tone: 'ok', badge: '0.0.0.0:3000' } },
            packets: [
              { path: ['maya', 'api'], label: 'GET /healthz' },
              { path: ['api', 'maya'], label: '200 OK', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Maya’s laptop', content: lines('$ curl -i http://192.168.1.50:8080/healthz', 'HTTP/1.1 200 OK') }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'One honest limit: a sidecar shares the PID and network namespaces, not the mount namespace. Its `/` is busybox’s filesystem. The app’s files are reachable only through `/proc/1/root`, and only while the app runs.\n\n**No shell in the image? Bring the tools in next to it, not into it.**',
    },
    {
      kind: 'think',
      question: 'Maya first starts the sidecar without `--user`, as root. `ps` works, but `ls /proc/1/root/app` says “Permission denied”. Isn’t root allowed everything?',
      answer: 'Not here. Looking into another process’s `/proc/<pid>/root` passes the same kernel check as attaching a debugger to it. You pass if you run as the same user and the same group as the process, or if you hold `CAP_SYS_PTRACE`. The sidecar’s root is UID 0 and the app is UID 65532, so the users differ, and Docker’s default capability set doesn’t include `CAP_SYS_PTRACE`. Either run the sidecar as the app’s user and group with `--user 65532:65532`, or add the capability for this one container with `--cap-add SYS_PTRACE`. The first grants less, so prefer it.',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'docker debug on Docker Desktop',
      text: 'Docker Desktop includes `docker debug`, which gives you a shell with common tools in any container or image, even one without a shell, and even a stopped container. Its tools come from a separate toolbox, so the image never changes. Since late 2025 it’s free for every Docker Desktop user. On a server running plain Docker Engine, use the sidecar.',
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'The Docker Desktop shortcut.',
      code: debugCommand,
    },
    { kind: 'heading', text: 'docker cp: a part on the workbench' },
    {
      kind: 'text',
      text: 'Sometimes you want a file on your own machine: the config the container really has, a report the app wrote, a file to compare. `docker cp` copies between a container and the host, in either direction. The daemon does the copying, so it needs no tools inside the container, and it works on stopped containers too.',
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'Out, to compare with the repository; and in, to try a change without rebuilding.',
      code: cpSession,
    },
    {
      kind: 'text',
      text: 'Copying a file **into** a container is for experiments only. The change lives in that container’s writable layer and disappears with it. The real fix goes into the image.',
    },
    { kind: 'heading', text: 'The usual suspects' },
    {
      kind: 'text',
      text: 'Most container problems are one of a handful. Each has a symptom you’ll learn to recognize and one command that confirms it.',
    },
    {
      kind: 'table',
      caption: 'Start from the symptom, confirm with the command, then fix the cause.',
      columns: ['Symptom', 'Confirm with', 'Usual cause and fix'],
      rows: [
        ['`curl: (7) Failed to connect` to the host port', '`docker port notes-api`', 'The port isn’t published, or the wrong container port is: `-p 8080:8080` when the app listens on 3000. Publish `-p 8080:3000`'],
        ['The same refusal, but `docker port` looks right', '`netstat -tln` from a sidecar, or the listen address in the app’s config', 'The app listens on `127.0.0.1` inside the container. Listen on `0.0.0.0`'],
        ['`Up 5 minutes (unhealthy)`', '`docker inspect -f \'{{json .State.Health}}\'`', 'The check itself fails. A common case: a `curl` check in an image without `curl`, which logs `curl: not found` with exit code 127'],
        ['`Exited (137)` or restarts after load', '`.State.OOMKilled`, `oom` events, `docker stats`', 'The memory limit is too low for the work, or the app leaks. Fix the app, or raise `--memory` if the need is real'],
        ['`Exited (1)` a second after start', '`docker logs --tail 20`', 'A missing setting, or a dependency that isn’t reachable yet'],
        ['Data gone after recreating the container', '`docker inspect -f \'{{json .Mounts}}\'`', 'No volume, an anonymous one, or a wrong `Destination` path'],
        ['`getaddrinfo ENOTFOUND postgres`', '`.NetworkSettings.Networks`', 'The containers aren’t on the same user-defined network'],
      ],
    },
    {
      kind: 'text',
      text: 'Two of these are worth a closer look. A **failing healthcheck** isn’t a crash. The container keeps running and `docker ps` shows `unhealthy`; plain Docker reports it but doesn’t restart anything. The `Log` in `State.Health` holds each check’s output, which usually names the problem.\n\nAnd **published but unreachable** has two very different causes. Nothing published shows in `docker port`. Published but listening on `127.0.0.1` inside the container looks fine from every Docker command, and only a look from inside the container’s network reveals it.\n\n**Learn the symptoms, and most debugging sessions end at the second command.**',
    },
  ],
  takeaways: [
    'Debug from the outside in: `docker ps -a` for status and exit code, `docker logs`, `docker inspect` and `docker events`, then `docker stats`, and only then go inside.',
    'Exit codes point the way: 1 is an app error, 137 is SIGKILL (check `OOMKilled` and `oom` events), 139 is a segfault, 143 is SIGTERM.',
    '`docker inspect` describes the latest run; `docker events` shows what happened across runs, which matters when a restart policy hides crashes.',
    '`docker exec` runs a new process in a running container’s namespaces. For images with no shell, use `docker debug` on Docker Desktop, or a sidecar with `--pid container:` and `--network container:`.',
    '`docker cp` copies files in and out, even from a stopped container, with no tools needed inside.',
    'Classic causes: the wrong port mapping, an app listening on `127.0.0.1`, a healthcheck that fails on its own, and a memory limit that triggers the OOM killer.',
  ],
  explainIt:
    'When a container misbehaves I work from the outside in. `docker ps -a` gives the status and exit code: 1 is an app error, 137 is SIGKILL, often an OOM kill, and 143 is SIGTERM. Then `docker logs`, and `docker inspect` for the state, health log, mounts and networks. Inspect only describes the latest run, so if a restart policy is hiding crashes I use `docker events` to see the `oom` and `die` events with their exit codes. `docker stats` shows live memory against the limit. Only then do I go inside with `docker exec`. If the image is distroless and has no shell, I start a busybox sidecar with `--pid container:` and `--network container:` to share its processes and network, or use `docker debug` on Docker Desktop. And `docker cp` pulls files out, even from a stopped container.',
  references: [
    {
      title: 'docker container logs',
      url: 'https://docs.docker.com/reference/cli/docker/container/logs/',
      source: 'Docker documentation',
      note: 'Every option for reading container logs, with the time formats `--since` and `--until` accept.',
    },
    {
      title: 'docker system events',
      url: 'https://docs.docker.com/reference/cli/docker/system/events/',
      source: 'Docker documentation',
      note: 'The full list of event types and actions, filters and output formats.',
    },
    {
      title: 'docker debug',
      url: 'https://docs.docker.com/reference/cli/docker/debug/',
      source: 'Docker documentation',
      note: 'Debugging slim and distroless containers and images from Docker Desktop, including stopped ones.',
    },
    {
      title: 'Distroless container images',
      url: 'https://github.com/GoogleContainerTools/distroless',
      source: 'GoogleContainerTools on GitHub',
      note: 'What distroless images contain, their nonroot and debug tags, and how to debug them.',
    },
    {
      title: 'ptrace(2): process trace',
      url: 'https://man7.org/linux/man-pages/man2/ptrace.2.html',
      source: 'Linux man-pages',
      note: 'The “ptrace access mode checking” section explains who may look into another process’s /proc entries. Advanced.',
    },
  ],
});
