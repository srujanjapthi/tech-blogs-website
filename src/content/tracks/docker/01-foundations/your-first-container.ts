import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

const ID = '3f9c2a7d1b4e63d7bab3a9c3a77df868a8a4dec986c31c1a690e86ce1f526b85';
const SHORT_ID = ID.slice(0, 12);

/** Lays out a table the way the docker CLI does: each column padded to its widest cell plus 3 spaces, at least 10 wide. */
function cliTable(rows: string[][]): string {
  const widths = rows[0]!.map((_, i) => Math.max(...rows.map((r) => r[i]!.length)));
  return rows.map((r) => r.map((cell, i) => (i === r.length - 1 ? cell : cell.padEnd(Math.max(widths[i]! + 3, 10)))).join('')).join('\n');
}

const dockerPs = cliTable([
  ['CONTAINER ID', 'IMAGE', 'COMMAND', 'CREATED', 'STATUS', 'PORTS', 'NAMES'],
  [SHORT_ID, 'nginx', '"/docker-entrypoint.…"', '2 minutes ago', 'Up 2 minutes', '0.0.0.0:8080->80/tcp, [::]:8080->80/tcp', 'web'],
]);

/* ------------------------------------------------------------------ */
/* Diagram 1: what docker run does                                      */
/* ------------------------------------------------------------------ */

const cli: DiagramNode = {
  id: 'cli',
  label: 'docker CLI',
  sublabel: 'your terminal',
  kind: 'user',
  x: 120,
  y: 100,
  w: 160,
  info: 'The `docker` command you type. It’s a client: it turns your command into requests to the Docker daemon and prints the answers.',
};

const daemon: DiagramNode = {
  id: 'daemon',
  label: 'Docker daemon',
  sublabel: 'dockerd',
  kind: 'server',
  x: 400,
  y: 100,
  w: 170,
  info: 'A **daemon** is a program that runs in the background. The Docker daemon, `dockerd`, does the real work: it pulls images, creates containers and starts them. On a Mac or Windows PC it runs inside Docker Desktop’s Linux VM.',
};

const hub: DiagramNode = {
  id: 'hub',
  label: 'Docker Hub',
  sublabel: 'registry',
  kind: 'cdn',
  x: 690,
  y: 100,
  w: 160,
  info: 'The public registry where the official `nginx` image lives. The daemon downloads from it only when the image isn’t on your machine yet.',
};

const webCtr: DiagramNode = {
  id: 'web',
  label: 'web',
  sublabel: 'nginx, port 80',
  kind: 'container',
  x: 400,
  y: 290,
  w: 170,
  hidden: true,
  info: 'The container named `web`. Inside it, nginx listens on port 80. Port 8080 on your computer is forwarded to it.',
};

const browser: DiagramNode = {
  id: 'browser',
  label: 'Browser',
  sublabel: 'localhost:8080',
  kind: 'browser',
  x: 120,
  y: 290,
  w: 160,
  hidden: true,
  info: 'A web browser on the same computer. `localhost` is the name a computer uses for itself, so `localhost:8080` means port 8080 on this machine.',
};

/* ------------------------------------------------------------------ */
/* Diagram 2: port publishing                                           */
/* ------------------------------------------------------------------ */

const client: DiagramNode = {
  id: 'client',
  label: 'Browser',
  sublabel: 'on your computer',
  kind: 'browser',
  x: 100,
  y: 200,
  w: 150,
  info: 'Anything that sends requests to your computer’s ports: a browser, `curl`, or another machine on the network. The caller, in office terms.',
};

const hostPort = (id: string, port: number, y: number): DiagramNode => ({
  id,
  label: `Port ${port}`,
  sublabel: 'host port',
  kind: 'gateway',
  x: 340,
  y,
  w: 140,
  hidden: true,
  info: `Port ${port} on your computer: an extension at reception. Docker listens here and forwards each connection into a container. Only one program can own a given host port at a time.`,
});

const ctrPort = (id: string, name: string, y: number, hidden: boolean): DiagramNode => ({
  id,
  label: name,
  sublabel: 'nginx on port 80',
  kind: 'container',
  x: 620,
  y,
  w: 170,
  hidden,
  info: `The ${name} container. It has its own network, with its own IP address and its own set of ports, so its nginx can use port 80 even if another container does too.`,
});

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Neha has Docker installed and an hour before lunch. Maya gives her a first exercise: start a web server with one command, open it in the browser, look inside it, then clean everything up. Let’s do the same exercise, and at each command, watch what Docker does behind the scenes.\n\nThe web server is **nginx** (say “engine x”). A web server is a program that answers HTTP requests, usually by sending back web pages. It makes a good first container because you can see it working in a browser tab.',
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'Before you start',
      text: 'Install **Docker Desktop** on macOS or Windows, or **Docker Engine** on Linux. Then run `docker version` in a terminal. If the output has both a Client section and a Server section, Docker is ready. If the Server part shows an error, the daemon isn’t running: start Docker Desktop, or start the Docker service on Linux.',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Docker CLI', meaning: 'The `docker` command. CLI stands for command-line interface. It sends your requests to the Docker daemon.' },
        { term: 'Docker daemon', meaning: 'The background program, `dockerd`, that pulls images and creates, starts and stops containers.' },
        { term: 'Detached mode', meaning: 'Running a container in the background (`-d`), so your terminal stays free for other commands.' },
        { term: 'Port publishing', meaning: 'Forwarding a port on your computer to a port inside a container (`-p 8080:80`), so requests can reach it.' },
      ],
    },
    { kind: 'heading', text: 'What `docker run` does, step by step' },
    {
      kind: 'text',
      text: 'Here’s the command Neha types. It asks Docker to run the `nginx` image in the background, call the container `web`, and forward port 8080 on her computer to port 80 inside the container.',
    },
    {
      kind: 'code',
      language: 'bash',
      code: 'docker run -d -p 8080:80 --name web nginx',
    },
    {
      kind: 'text',
      text: 'It looks like one action, but several things happen in order. The `docker` command doesn’t run containers itself. It talks to the Docker daemon through Docker’s API, a set of HTTP requests sent over a local connection. [Docker Architecture](lesson:docker-architecture) shows that connection and the parts inside the daemon. Here’s the whole conversation, one request at a time.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'docker run -d -p 8080:80 --name web nginx',
        width: 800,
        height: 400,
        nodes: [cli, daemon, hub, webCtr, browser],
        edges: [
          { id: 'c-d', from: 'cli', to: 'daemon', both: true },
          { id: 'd-h', from: 'daemon', to: 'hub', both: true },
          { id: 'd-w', from: 'daemon', to: 'web', hidden: true },
          { id: 'b-w', from: 'browser', to: 'web', label: '8080 → 80', both: true, hidden: true },
        ],
        groups: [{ id: 'pc', label: 'Your computer', x: 20, y: 30, w: 540, h: 355 }],
        steps: [
          {
            title: 'You type the command',
            caption: 'The `docker` command reads your flags. It doesn’t run containers itself: everything from here on is a conversation with the daemon.',
            focus: ['cli'],
            inspect: [
              {
                label: 'What the parts mean',
                content: '-d            detached: run in the background\n-p 8080:80    host port 8080 -> container port 80\n--name web    call the container "web"\nnginx         the image (tag latest is implied)',
                language: 'text',
              },
            ],
          },
          {
            title: 'The CLI asks the daemon to create a container',
            caption: 'The CLI sends a “create container” request to the daemon, naming the image and the port to forward.',
            focus: ['cli', 'daemon'],
            activeEdges: ['c-d'],
            packets: [{ path: ['cli', 'daemon'], label: 'create web' }],
            inspect: [
              {
                label: 'Engine API request (simplified)',
                content: 'POST /containers/create?name=web HTTP/1.1\nContent-Type: application/json\n\n{\n  "Image": "nginx",\n  "HostConfig": {\n    "PortBindings": { "80/tcp": [{ "HostPort": "8080" }] }\n  }\n}',
              },
            ],
          },
          {
            title: 'The image isn’t on this machine',
            caption: 'The daemon can’t create a container from an image it doesn’t have, so it answers “no such image”. The CLI prints its first line of output.',
            focus: ['cli', 'daemon'],
            activeEdges: ['c-d'],
            nodeState: { daemon: { tone: 'warn', badge: 'no such image' } },
            packets: [{ path: ['daemon', 'cli'], label: '404 no such image', tone: 'error' }],
            inspect: [
              { label: 'Daemon’s answer', content: 'HTTP/1.1 404 Not Found\nContent-Type: application/json\n\n{"message":"No such image: nginx:latest"}' },
              { label: 'Terminal', content: 'Unable to find image \'nginx:latest\' locally', language: 'text' },
            ],
          },
          {
            title: 'The CLI asks the daemon to pull it',
            caption: 'So the CLI sends a second request: pull `nginx:latest`. That’s why `docker run` pulls a missing image automatically.',
            focus: ['cli', 'daemon'],
            activeEdges: ['c-d'],
            packets: [{ path: ['cli', 'daemon'], label: 'pull nginx:latest' }],
            inspect: [{ label: 'Engine API request (simplified)', content: 'POST /images/create\n  ?fromImage=docker.io%2Flibrary%2Fnginx\n  &tag=latest HTTP/1.1' }],
          },
          {
            title: 'The daemon downloads the layers',
            caption: 'The daemon asks Docker Hub for the image’s layer list, then downloads each layer: about 64 MB for `nginx` on a typical 64-bit Intel or AMD machine. The CLI shows the progress.',
            focus: ['cli', 'daemon', 'hub'],
            activeEdges: ['d-h', 'c-d'],
            nodeState: { daemon: { tone: 'busy', badge: 'pulling' } },
            packets: [
              { path: ['daemon', 'hub'], label: 'GET manifest' },
              { path: ['hub', 'daemon'], label: 'layers', tone: 'response', delay: 1 },
              { path: ['daemon', 'cli'], label: 'progress', tone: 'response', delay: 2 },
            ],
            inspect: [
              {
                label: 'Terminal (trimmed)',
                content: 'latest: Pulling from library/nginx\n5c32499ab806: Pull complete\n375a694db734: Pull complete\n…\nDigest: sha256:6a3df739b6312289e87d70947d900669c1b3087474ece5…\nStatus: Downloaded newer image for nginx:latest',
              },
            ],
          },
          {
            title: 'The daemon creates the container',
            caption: 'The CLI repeats the create request, and this time it works. The daemon adds an empty writable layer on top of the image and records the container’s settings: its name, the port to forward and the command to run. Nothing runs yet.',
            show: ['web', 'd-w'],
            focus: ['cli', 'daemon', 'web'],
            activeEdges: ['c-d', 'd-w'],
            nodeState: { web: { tone: 'warn', badge: 'created' } },
            packets: [
              { path: ['cli', 'daemon'], label: 'create web' },
              { path: ['daemon', 'web'], label: 'writable layer', tone: 'data', delay: 1 },
              { path: ['daemon', 'cli'], label: '201 Created', tone: 'response', delay: 2 },
            ],
            inspect: [
              { label: 'Daemon’s answer (shortened)', content: `HTTP/1.1 201 Created\nContent-Type: application/json\n\n{"Id":"${ID.slice(0, 24)}…","Warnings":[]}` },
              {
                label: 'What "create" set up',
                content: 'name      web\nfiles     image layers + 1 empty writable layer\nports     host 8080 -> container 80   (set up at start)\ncommand   nginx -g "daemon off;"   (from the image)',
                language: 'text',
              },
            ],
          },
          {
            title: 'The daemon starts it',
            caption: 'The CLI sends a start request. The daemon gives the container its own network, connects host port 8080 to it, and starts the image’s command as a process inside. No operating system boots, so nginx is ready in well under a second.',
            focus: ['cli', 'daemon', 'web'],
            activeEdges: ['c-d', 'd-w'],
            nodeState: { web: { tone: 'ok', badge: 'running' } },
            packets: [
              { path: ['cli', 'daemon'], label: 'start web' },
              { path: ['daemon', 'web'], label: 'start nginx', tone: 'data', delay: 1 },
            ],
            inspect: [{ label: 'Engine API request (simplified)', content: `POST /containers/${SHORT_ID}/start HTTP/1.1` }],
          },
          {
            title: 'The CLI prints the ID and exits',
            caption: 'The daemon answers `204 No Content`: started. Because of `-d`, the CLI doesn’t wait for nginx. It prints the container’s full ID and hands your prompt back, while the container keeps running in the background.',
            focus: ['cli', 'daemon', 'web'],
            activeEdges: ['c-d'],
            nodeState: { web: { tone: 'ok', badge: 'running' } },
            packets: [{ path: ['daemon', 'cli'], label: '204 No Content', tone: 'response' }],
            inspect: [
              { label: 'Daemon’s answer', content: 'HTTP/1.1 204 No Content' },
              { label: 'Terminal', content: ID, language: 'text' },
            ],
          },
          {
            title: 'A request to localhost:8080',
            caption: 'Neha opens `http://localhost:8080` in a browser. The request goes to port 8080 on her computer, and Docker forwards it to port 80 inside the container, where nginx is listening.',
            show: ['browser', 'b-w'],
            focus: ['browser', 'web'],
            activeEdges: ['b-w'],
            packets: [{ path: ['browser', 'web'], label: 'GET /' }],
            inspect: [{ label: 'HTTP request', content: 'GET / HTTP/1.1\nHost: localhost:8080\nAccept: text/html' }],
          },
          {
            title: 'nginx answers',
            caption: 'nginx sends back its default welcome page, and the browser shows “Welcome to nginx!”. nginx has no idea it’s running in a container.',
            focus: ['browser', 'web'],
            activeEdges: ['b-w'],
            nodeState: { browser: { tone: 'ok', badge: '200 OK' } },
            packets: [{ path: ['web', 'browser'], label: '200 OK', tone: 'response' }],
            inspect: [
              {
                label: 'HTTP response (trimmed)',
                content: 'HTTP/1.1 200 OK\nContent-Type: text/html\nContent-Length: 896\n\n<!DOCTYPE html>\n<html>\n<head>\n<title>Welcome to nginx!</title>',
              },
            ],
          },
          {
            title: 'nginx logs the request',
            caption: 'nginx writes one line per request to its output. Docker collects everything a container prints and keeps it, even though no terminal is watching.',
            focus: ['daemon', 'web'],
            activeEdges: ['d-w'],
            packets: [{ path: ['web', 'daemon'], label: 'log line', tone: 'data' }],
          },
          {
            title: 'docker logs shows it',
            caption: '`docker logs web` asks the daemon for the lines it kept. The address at the start is the gateway of Docker’s network on Linux. Three requests started the container; now it serves pages, and Docker keeps its logs.',
            focus: ['cli', 'daemon'],
            activeEdges: ['c-d'],
            packets: [
              { path: ['cli', 'daemon'], label: 'logs web' },
              { path: ['daemon', 'cli'], label: 'log lines', tone: 'response', delay: 1 },
            ],
            inspect: [
              {
                label: 'Terminal (trimmed, wrapped)',
                content: '$ docker logs web\n…\n172.17.0.1 - - [30/Nov/2026:10:15:40 +0000] "GET / HTTP/1.1"\n    200 896 "-" "Mozilla/5.0 (X11; Linux x86_64) …" "-"',
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Run the same command again with a different name and port, and the pull steps vanish: the image is already on your disk, so the CLI goes straight to create and start. [The Container Lifecycle](lesson:container-lifecycle) covers each of those states.\n\n**`docker run` is three requests: pull if missing, create, start.**',
    },
    { kind: 'heading', text: 'Port publishing: how requests get in' },
    {
      kind: 'text',
      text: 'Each container gets its own private network, with its own IP address and its own set of ports. nginx listens on port 80 *inside* the container. That port isn’t on your computer, so nothing outside can reach it.\n\nThe `-p` flag fixes that. `-p 8080:80` means: forward port 8080 on your computer, the **host**, to port 80 in the container. The host port always comes first. By default Docker listens on all of the host’s network addresses, so other machines on your network can reach the port too.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'Reception in an office building',
      text: 'Picture an office building where each team has its own room with its own desk phones. Callers from outside can’t dial a desk directly. They call reception and ask for an extension, say 8080, and reception puts them through to phone 80 in the web team’s room.\n\nThe billing team’s room can have a phone 80 too, because each room numbers its own phones. But extension 8080 rings in only one room. And a room that reception has no note for gets no outside calls at all.',
    },
    {
      kind: 'table',
      caption: 'Reading `-p 8080:80` as an office.',
      columns: ['At the office', 'In Docker'],
      rows: [
        ['The building and its reception desk', 'Your computer, the host'],
        ['A team’s room with its own phone numbers', 'A container with its own network and ports'],
        ['Extension 8080 at reception', 'Host port 8080'],
        ['Reception’s note: 8080 goes to phone 80 in the web room', '`-p 8080:80` on the `web` container'],
        ['Two rooms that each have a phone 80', 'Two containers that both listen on port 80'],
      ],
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Publishing ports with -p HOST:CONTAINER',
        width: 800,
        height: 400,
        nodes: [client, hostPort('p1', 8080, 120), hostPort('p2', 8081, 280), ctrPort('w1', 'web', 120, false), ctrPort('w2', 'web2', 280, true)],
        edges: [
          { id: 'c-p1', from: 'client', to: 'p1', hidden: true },
          { id: 'c-p2', from: 'client', to: 'p2', hidden: true },
          { id: 'p1-w1', from: 'p1', to: 'w1', hidden: true },
          { id: 'p2-w2', from: 'p2', to: 'w2', hidden: true },
        ],
        groups: [
          { id: 'host', label: 'Your computer’s ports', x: 255, y: 40, w: 170, h: 330 },
          { id: 'ctrs', label: 'Containers', x: 515, y: 40, w: 270, h: 330 },
        ],
        steps: [
          {
            title: 'A container has its own ports',
            caption: 'Start nginx without `-p`. It listens on port 80 inside the container’s own network, but no host port leads to it, so a request to your computer finds nothing listening. A room with no note at reception.',
            focus: ['client', 'w1'],
            nodeState: { w1: { tone: 'ok', badge: 'listens on :80' }, client: { tone: 'error', note: 'cannot connect' } },
            inspect: [
              {
                label: 'Terminal',
                content: '$ docker run -d --name web nginx\n$ curl localhost:80\ncurl: (7) Failed to connect to localhost port 80 after 0 ms:\nCouldn\'t connect to server',
              },
            ],
          },
          {
            title: 'Publish port 8080',
            caption: 'Remove the container and run it again with `-p 8080:80`. Docker now listens on port 8080 of your computer and forwards to port 80 in the container. `docker ps` shows the mapping for both IPv4 and IPv6.',
            show: ['p1', 'c-p1', 'p1-w1'],
            focus: ['p1', 'w1'],
            activeEdges: ['p1-w1'],
            nodeState: { w1: { tone: 'ok', badge: 'listens on :80' } },
            inspect: [
              {
                label: 'Terminal',
                content: '$ docker rm -f web\n$ docker run -d --name web -p 8080:80 nginx\n$ docker ps --format "{{.Names}}  {{.Ports}}"\nweb  0.0.0.0:8080->80/tcp, [::]:8080->80/tcp',
              },
            ],
          },
          {
            title: 'A request takes the forwarded path',
            caption: 'A request to `localhost:8080` arrives at host port 8080, and Docker passes it to port 80 inside the `web` container.',
            focus: ['client', 'p1', 'w1'],
            activeEdges: ['c-p1', 'p1-w1'],
            packets: [{ path: ['client', 'p1', 'w1'], label: 'GET /' }],
            inspect: [{ label: 'Terminal', content: '$ curl -s localhost:8080 | grep title\n<title>Welcome to nginx!</title>' }],
          },
          {
            title: 'The reply comes back the same way',
            caption: 'nginx answers, and the response travels back through the same forwarded connection.',
            focus: ['client', 'p1', 'w1'],
            activeEdges: ['c-p1', 'p1-w1'],
            nodeState: { client: { tone: 'ok', badge: '200 OK' } },
            packets: [{ path: ['w1', 'p1', 'client'], label: '200 OK', tone: 'response' }],
          },
          {
            title: 'A second container, also on port 80',
            caption: 'Start a second nginx with `-p 8081:80`. Both containers listen on port 80, and that’s fine, because each has its own network. Only the host ports must differ.',
            show: ['p2', 'w2', 'c-p2', 'p2-w2'],
            focus: ['p1', 'p2', 'w1', 'w2'],
            activeEdges: ['p1-w1', 'p2-w2'],
            nodeState: { w1: { tone: 'ok', badge: 'listens on :80' }, w2: { tone: 'ok', badge: 'listens on :80' } },
            inspect: [{ label: 'Terminal', content: '$ docker run -d --name web2 -p 8081:80 nginx' }],
          },
          {
            title: 'Port 8081 leads to web2',
            caption: 'A request to `localhost:8081` takes the other path, to port 80 inside `web2`. Same container port, different host port, different container.',
            focus: ['client', 'p2', 'w2'],
            activeEdges: ['c-p2', 'p2-w2'],
            nodeState: { client: { tone: 'ok', badge: '200 OK' } },
            packets: [
              { path: ['client', 'p2', 'w2'], label: 'GET /' },
              { path: ['w2', 'p2', 'client'], label: '200 OK', tone: 'response', delay: 2 },
            ],
            inspect: [{ label: 'Terminal', content: '$ curl -s localhost:8081 | grep title\n<title>Welcome to nginx!</title>' }],
          },
          {
            title: 'A host port has one owner',
            caption: 'A third container asking for host port 8080 fails, because `web` already owns it. Pick a free host port instead. The container port can stay 80.',
            focus: ['p1'],
            nodeState: { p1: { tone: 'warn', badge: 'taken by web' } },
            inspect: [
              {
                label: 'Terminal (error trimmed)',
                content: '$ docker run -d --name web3 -p 8080:80 nginx\ndocker: Error response from daemon: … port is already allocated',
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'callout',
      tone: 'tip',
      text: 'To make a port reachable only from your own computer, put an address in front: `-p 127.0.0.1:8080:80`. `127.0.0.1` is the address a computer uses for itself, so other machines can’t connect: an extension that only works from phones inside the building. [Container Networking](lesson:container-networking) explains how the forwarding works inside Linux.',
    },
    {
      kind: 'text',
      text: '**Host port first, container port second, and each host port has one owner.**',
    },
    { kind: 'heading', text: 'Look at running containers: ps, logs, exec' },
    {
      kind: 'text',
      text: 'Neha’s `web` container is running in the background. Three commands let her check on it without stopping it. First, `docker ps` lists running containers.',
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'The full `docker ps` table. `COMMAND` is the image’s start command, cut short. Add `-a` to include stopped containers.',
      code: `$ docker ps\n${dockerPs}`,
    },
    {
      kind: 'text',
      text: 'Each container has a full ID, shown here cut to 12 characters, and a name. Any command that takes a container accepts either one. If you don’t give a name, Docker makes one up from two random words.\n\nNext, `docker logs` shows everything the container’s main process has printed. The official nginx image sends its access log and error log to that output, so Docker can collect them. Add `-f` to keep following new lines, and press Ctrl+C to stop following.',
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'Start-up lines first, then one line per request. Trimmed.',
      code: '$ curl -s localhost:8080 > /dev/null\n$ docker logs web\n/docker-entrypoint.sh: /docker-entrypoint.d/ is not empty, will attempt to perform configuration\n…\n/docker-entrypoint.sh: Configuration complete; ready for start up\n…\n172.17.0.1 - - [30/Nov/2026:10:15:40 +0000] "GET / HTTP/1.1" 200 896 "-" "curl/8.5.0" "-"',
    },
    {
      kind: 'text',
      text: '**What just happened.** `curl` sent one request and threw the page away. The log shows nginx’s start-up messages, then one line for that request: who asked, when, the request line, the status `200` and the size, 896 bytes.\n\nLast, `docker exec` runs an extra command inside a running container. Add `-it` for an interactive shell: `-i` keeps your keyboard input connected, and `-t` gives you a proper terminal.',
    },
    {
      kind: 'code',
      language: 'bash',
      caption: '`exit` leaves the shell; the container keeps running.',
      code: `$ docker exec web ls /usr/share/nginx/html\n50x.html\nindex.html\n\n$ docker exec -it web bash\nroot@${SHORT_ID}:/# grep PRETTY_NAME /etc/os-release\nPRETTY_NAME="Debian GNU/Linux 13 (trixie)"\nroot@${SHORT_ID}:/# exit`,
    },
    {
      kind: 'text',
      text: '**What just happened.** The first command ran `ls` inside the container and listed the two pages nginx serves. The second opened a shell inside it. Notice the prompt: the container’s hostname defaults to its short ID. The OS file says Debian 13, because the nginx image is built on Debian, whatever your own computer runs.',
    },
    { kind: 'heading', text: 'Stop, remove and clean up' },
    {
      kind: 'text',
      text: '`docker stop` asks the container’s main process to shut down with a signal. If it’s still running after 10 seconds, Docker forces it to stop. A stopped container still exists, with its writable layer, until you remove it with `docker rm`.',
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'Both commands print the name of the container they acted on. `Exited (0)` means the process ended normally.',
      code: '$ docker stop web\nweb\n$ docker ps -a --format "table {{.Names}}\\t{{.Status}}"\nNAMES     STATUS\nweb2      Up 6 minutes\nweb       Exited (0) 4 seconds ago\n$ docker rm web\nweb',
    },
    {
      kind: 'text',
      text: 'Notice that `web` is still listed after the stop, as `Exited (0)`. It’s only gone after `docker rm`.\n\nImages stay on your disk after their containers are gone, so the next `docker run` is fast. `docker images` lists them. `docker pull` downloads an image without running it, which is handy before you go offline, or to update a tag such as `latest`.',
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'Size columns trimmed. `docker image rm nginx:alpine` deletes an image that no container uses.',
      code: '$ docker pull nginx:alpine\nalpine: Pulling from library/nginx\n…\nStatus: Downloaded newer image for nginx:alpine\ndocker.io/library/nginx:alpine\n\n$ docker images\nIMAGE          ID\nnginx:alpine   b1c4e7a03d92\nnginx:latest   9e2f0d6c4a18',
    },
    {
      kind: 'text',
      text: 'For a quick experiment, add `--rm`. Docker then removes the container as soon as it stops, so nothing is left behind. The command below also leaves out `-d`, so nginx runs in the foreground and prints its logs straight to your terminal. Press Ctrl+C to stop it.',
    },
    {
      kind: 'code',
      language: 'bash',
      code: 'docker run --rm -p 8080:80 nginx',
    },
    {
      kind: 'table',
      caption: 'Every command from Neha’s first hour.',
      columns: ['Command', 'What it does'],
      rows: [
        ['`docker run -d -p 8080:80 --name web nginx`', 'Pull the image if missing, create a container, start it in the background'],
        ['`docker ps` / `docker ps -a`', 'List running containers / all containers, including stopped ones'],
        ['`docker logs -f web`', 'Show and follow what the container prints'],
        ['`docker exec -it web bash`', 'Open an interactive shell inside a running container'],
        ['`docker stop web`', 'Ask the main process to stop; force it after 10 seconds'],
        ['`docker rm web`', 'Delete a stopped container and its writable layer (`-f` kills a running one first)'],
        ['`docker images`', 'List the images on this machine'],
        ['`docker pull nginx:alpine`', 'Download an image without running it'],
        ['`docker run --rm ...`', 'Remove the container automatically when it stops'],
      ],
    },
    {
      kind: 'think',
      question: 'You run `docker stop web`, then try `docker run -d -p 8080:80 --name web nginx` again. Docker refuses. Why, and what are your two options?',
      answer: 'A stopped container still exists, and it still owns the name `web`. Docker says: `Conflict. The container name "/web" is already in use by container …`. You can start the old container again with `docker start web`, which keeps its writable layer. Or you can delete it with `docker rm web` and run a fresh one. Adding `--rm` to throwaway containers avoids the problem.',
    },
  ],
  takeaways: [
    '`docker run` is three steps: pull the image if it’s missing, create the container, start it. The CLI asks the **Docker daemon** to do each one.',
    '`-d` runs the container in the background, `--name` gives it a name, and `--rm` deletes it when it stops.',
    '`-p 8080:80` forwards port 8080 on your computer to port 80 inside the container. Host port first, and each host port has only one owner.',
    '`docker ps`, `docker logs` and `docker exec` show what’s running, what it printed, and what’s inside.',
    '`docker stop` leaves a stopped container behind. `docker rm` deletes it and its writable layer. Images stay until you remove them.',
  ],
  explainIt:
    'When I run `docker run -d -p 8080:80 --name web nginx`, the CLI asks the Docker daemon to create a container. The daemon doesn’t have the image, so the CLI asks it to pull nginx from Docker Hub, then repeats the create. The daemon adds a writable layer, sets up the container’s network with host port 8080 forwarded to port 80, and starts nginx. Because of `-d`, the CLI just prints the container ID. A request to localhost:8080 then reaches nginx inside the container, and docker logs shows it.',
  references: [
    {
      title: 'docker container run',
      url: 'https://docs.docker.com/reference/cli/docker/container/run/',
      source: 'Docker CLI reference',
      note: 'Every flag of `docker run`, with examples. Bookmark it.',
    },
    {
      title: 'Port publishing and mapping',
      url: 'https://docs.docker.com/engine/network/port-publishing/',
      source: 'Docker documentation',
      note: 'How `-p` works, default addresses, and how to limit a port to localhost. Intermediate.',
    },
    {
      title: 'docker container exec',
      url: 'https://docs.docker.com/reference/cli/docker/container/exec/',
      source: 'Docker CLI reference',
      note: 'Running extra commands in a running container, and what `-i` and `-t` do.',
    },
    {
      title: 'docker container stop',
      url: 'https://docs.docker.com/reference/cli/docker/container/stop/',
      source: 'Docker CLI reference',
      note: 'What happens when you stop a container, including the default grace period.',
    },
  ],
});
