import { defineLesson } from '@/content/types';
import type { DiagramEdge, DiagramNode } from '@/engine/diagram/types';

const lines = (...l: string[]) => l.join('\n');

const REPO = 'registry.example.com/acme/notes-api';

/* Example digests (illustrative values, full length where shown in full). */
const D141 = 'sha256:0b7d8142b6dd73805d5a59e6c23ce475aedd9ecb503aad46d71035bb075265ef';
const D142 = 'sha256:23fbe55c46c6d9f7c2e4d25cbd795d6b9a034288887abf67064c8348fb3be343';
const D150 = 'sha256:774d037dddc1634c048629401c96e5af7be1ebb904db9c78d0e645f0a9b6f15e';
const D150_AMD = 'sha256:9709ca5538f652996aca615c48a117e078d222ada58264ac2b58de9e662a6b57';
const D150_ARM = 'sha256:43fb5f85bf646c541825001fd6c78dc0217e8cd1184329505568cffa8fc236c0';
const short = (d: string) => `${d.slice(0, 19)}…`;

const L_NODE_MODULES = 'sha256:9d85edc1a542a6548db7a30d4d5121c43a71b9660e8715d4dfb07c9997c1985a';
const L_SRC = 'sha256:984c5a6e896843dba66167d346471421e328c974120b4bffa2c1a7ec57b07d2b';

const pushOutput = `$ docker push ${REPO}:1.4.2
The push refers to repository [${REPO}]
984c5a6e8968: Pushed
a61746b3f5e7: Pushed
9d85edc1a542: Layer already exists
a7009fd99502: Layer already exists
54c4f13a86f7: Layer already exists
4452c8f58af3: Layer already exists
7f422c6296dc: Layer already exists
be8b24083fc3: Layer already exists
c98b29f094ef: Layer already exists
1.4.2: digest: ${D142} size: 2080`;

const manifestJson = lines(
  '{',
  '  "schemaVersion": 2,',
  '  "mediaType": "application/vnd.oci.image.manifest.v1+json",',
  '  "config": { "digest": "sha256:f20cbbed81ae…",',
  '              "size": 7843 },',
  '  "layers": [',
  '    { "digest": "sha256:c98b29f094ef…", "size": 28247960 },',
  '    { "digest": "sha256:be8b24083fc3…", "size": 3305 },',
  '    …5 more layers…',
  '    { "digest": "sha256:a61746b3f5e7…", "size": 1288 },',
  '    { "digest": "sha256:984c5a6e8968…", "size": 9876 }',
  '  ]',
  '}',
);

const indexJson = lines(
  '{',
  '  "schemaVersion": 2,',
  '  "mediaType": "application/vnd.oci.image.index.v1+json",',
  '  "manifests": [',
  '    { "digest": "sha256:9709ca5538f6…", "size": 2080,',
  '      "platform": { "os": "linux", "architecture": "amd64" } },',
  '    { "digest": "sha256:43fb5f85bf64…", "size": 2080,',
  '      "platform": { "os": "linux", "architecture": "arm64" } }',
  '  ]',
  '}',
);

/* ---------- Diagram 1: docker push ---------- */

const pMaya: DiagramNode = {
  id: 'maya',
  label: 'Maya',
  sublabel: 'docker CLI',
  kind: 'user',
  x: 100,
  y: 80,
  w: 140,
  info: 'Maya’s terminal. She types `docker tag`, `docker login` and `docker push`. The CLI passes each one to the Docker Engine on her laptop.',
};

const pEngine: DiagramNode = {
  id: 'engine',
  label: 'Docker Engine',
  sublabel: 'Maya’s laptop',
  kind: 'server',
  x: 100,
  y: 270,
  w: 160,
  info: 'Holds `notes-api:1.4.2` in its local image store and does the actual uploading. It talks to the registry over HTTPS, using the OCI Distribution API.',
};

const pRegistry: DiagramNode = {
  id: 'registry',
  label: 'Registry',
  sublabel: 'registry.example.com',
  kind: 'storage',
  x: 640,
  y: 270,
  w: 190,
  info: 'Acme’s private registry. The repository `acme/notes-api` already holds version 1.4.1. It stores **blobs** (layers and configs) by digest, plus **manifests** that list which blobs make up each image, and tags that point to manifests.',
};

const pushEdges: DiagramEdge[] = [
  { id: 'm-e', from: 'maya', to: 'engine' },
  { id: 'e-r', from: 'engine', to: 'registry' },
];

/* ---------- Diagram 2: the latest trap ---------- */

const lMaya: DiagramNode = {
  id: 'maya',
  label: 'Maya',
  sublabel: 'pushes releases',
  kind: 'user',
  x: 110,
  y: 80,
  w: 150,
  info: 'Maya releases new versions by pushing them. Like many teams, she also moves `latest` to each new release.',
};

const lRegistry: DiagramNode = {
  id: 'registry',
  label: 'Registry',
  sublabel: 'acme/notes-api',
  kind: 'storage',
  x: 450,
  y: 80,
  w: 190,
  info: 'The repository keeps a small table of tags, each pointing to a manifest digest. Push a tag again and it simply points somewhere new, like a label on a new batch.',
};

const lServerA: DiagramNode = {
  id: 'serverA',
  label: 'Server A',
  sublabel: 'started Monday',
  kind: 'server',
  x: 250,
  y: 300,
  w: 160,
  info: 'A server that started notes-api on Monday with `docker run … notes-api:latest`. It keeps whatever image it pulled then.',
};

const lServerB: DiagramNode = {
  id: 'serverB',
  label: 'Server B',
  sublabel: 'added Thursday',
  kind: 'server',
  x: 650,
  y: 300,
  w: 160,
  hidden: true,
  info: 'A second server added on Thursday to handle more traffic. It runs the exact same command as server A.',
};

const latestEdges: DiagramEdge[] = [
  { id: 'm-r', from: 'maya', to: 'registry' },
  { id: 'r-a', from: 'registry', to: 'serverA' },
  { id: 'r-b', from: 'registry', to: 'serverB', hidden: true },
];

const tagTable = (latest: string, extra?: string) =>
  lines('tag      -> manifest digest', `1.4.1    -> ${short(D141)}`, `1.4.2    -> ${short(D142)}`, ...(extra ? [extra] : []), `latest   -> ${latest}`);

/* ---------- Diagram 3: pulling a multi-platform image ---------- */

const mServer: DiagramNode = {
  id: 'server',
  label: 'Server',
  sublabel: 'linux/arm64',
  kind: 'server',
  x: 130,
  y: 190,
  w: 160,
  info: 'A server with an ARM CPU, such as a cloud instance with an arm64 processor. It can run only arm64 code natively.',
};

const mRegistry: DiagramNode = {
  id: 'registry',
  label: 'Registry',
  sublabel: 'acme/notes-api',
  kind: 'storage',
  x: 650,
  y: 190,
  w: 190,
  info: 'Stores one index for tag `1.5.0`, two image manifests (one per platform) and the layers of both.',
};

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'On Friday morning a bug report arrives: saving a note fails with an error. Maya sends the same request to server A, and it works. Server B fails every time. Both servers were started with the same command, and both say they run `notes-api:latest`. How can one name mean two different programs?\n\nTo find out, let’s follow an image from Maya’s laptop to a registry and back down to a server. Right now `notes-api:1.4.2` exists only on her laptop. The servers need a copy, and so do her teammates and the CI system. That’s what a **registry** is for: you push an image to it once, and any machine with access can pull it.\n\nYou met registries, repositories and tags in [Images and Containers](lesson:images-and-containers). Now we go underneath: what a full image name means, what really travels during a push and a pull, and why a tag can quietly start pointing to different code.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'The label and the batch number',
      text: 'Pick up a jar of mango pickle at the kirana store. The front label says "Mango Pickle, 500 g". Every jar the factory fills this year gets that same label, so it tells you what kind of pickle, not which batch. Printed small on the lid is the batch number. It belongs to one batch only, and if a batch goes bad, the recall notice names that number.\n\nA tag is the label: anyone who owns it can stick it on a new image tomorrow. A digest is the batch number, only stricter: it’s calculated from the image’s contents, so no other image can ever have it.',
    },
    {
      kind: 'table',
      caption: 'Each part of the pickle jar has a partner in a registry.',
      columns: ['On the pickle jar', 'In a registry'],
      rows: [
        ['The front label, "Mango Pickle, 500 g"', 'A tag, such as `1.4.2` or `latest`'],
        ['The same label on next month’s batch', 'Pushing a new image under an existing tag'],
        ['The batch number on the lid', 'The digest, `sha256:` plus 64 hex characters'],
        ['A recall notice that names one batch', 'Deploying by digest: exactly one image, no doubt'],
      ],
    },
    {
      kind: 'terms',
      items: [
        { term: 'Image reference', meaning: 'The full name you give `docker pull` or `docker run`: registry host, repository path, and a tag or a digest.' },
        { term: 'Tag', meaning: 'A human-friendly name, such as `1.4.2`, that points to one image in a repository. It can be moved to point to another image later.' },
        { term: 'Digest', meaning: 'The SHA-256 hash of an image’s manifest, written `sha256:` plus 64 hex characters. Change one byte of the image and the digest changes.' },
        { term: 'Manifest', meaning: 'A small JSON document that lists an image’s config and layers, each by digest and size. A registry stores it, and a tag points to it.' },
        { term: 'Image index', meaning: 'A manifest that lists other manifests, one per platform, such as `linux/amd64` and `linux/arm64`. Docker’s older name for it is **manifest list**.' },
      ],
    },
    { kind: 'heading', text: 'Reading an image name' },
    {
      kind: 'text',
      text: 'Every image reference has the same parts. Docker fills in defaults for the parts you leave out, which is why a short name like `node` works at all.',
    },
    {
      kind: 'code',
      language: 'text',
      caption: 'The parts of a full image reference. You give either a tag or a digest; if you give both, the digest decides.',
      code: `registry.example.com/acme/notes-api:1.4.2@sha256:23fbe55c…

registry host   registry.example.com   (default: docker.io)
namespace       acme                   (default on Docker Hub: library)
repository      notes-api
tag             1.4.2                  (default: latest)
digest          sha256:23fbe55c…       (optional)`,
    },
    {
      kind: 'table',
      caption: 'What Docker assumes when a part is missing.',
      columns: ['You write', 'Docker reads it as', 'Defaults used'],
      rows: [
        ['`node`', '`docker.io/library/node:latest`', 'Registry `docker.io` (Docker Hub), namespace `library` (Docker Official Images), tag `latest`'],
        ['`node:22-slim`', '`docker.io/library/node:22-slim`', 'Registry and namespace'],
        ['`acme/notes-api:1.4.2`', '`docker.io/acme/notes-api:1.4.2`', 'Registry only: this is the `acme` account on Docker Hub'],
        ['`registry.example.com/acme/notes-api:1.4.2`', 'exactly that', 'None'],
      ],
    },
    {
      kind: 'list',
      items: [
        '**Repository names** use lowercase letters, digits and the separators `.`, `_`, `__` and `-`. Uppercase isn’t allowed.',
        '**Tags** may use letters of either case, digits, `_`, `.` and `-`, up to 128 characters. A tag can’t start with `.` or `-`.',
        '**The registry host** comes first and contains a `.` or a `:port`, or is `localhost`. That’s how Docker tells `registry.example.com/acme` apart from a Docker Hub namespace.',
      ],
    },
    {
      kind: 'text',
      text: '**Every short name is a long name with the defaults filled in.**',
    },
    { kind: 'heading', text: 'Tags move, digests don’t' },
    {
      kind: 'text',
      text: 'A tag is a pointer stored in the registry. Push an image with an existing tag, and the pointer moves to the new image. The old image loses that name: it’s the same label going onto next month’s batch. Docker’s best-practices guide says it directly: "Image tags are mutable, meaning a publisher can update a tag to point to a new image."\n\nA digest is different. It’s computed from the manifest’s bytes, and the manifest lists every layer by its own digest, so the digest covers the entire image. Nobody can change what `notes-api@sha256:23fbe55c…` refers to without changing the digest itself. And when Docker pulls by digest, it checks that what arrives matches.\n\n**A tag says what you asked for. A digest says exactly what you got.**',
    },
    { kind: 'heading', text: 'Pushing an image, request by request' },
    {
      kind: 'text',
      text: 'To push, Maya first gives the image a second name that includes the registry. Then she logs in and pushes.',
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'Tag, log in, push.',
      code: `$ docker tag notes-api:1.4.2 ${REPO}:1.4.2
$ docker login registry.example.com
Username: maya
Password:
Login Succeeded
${pushOutput}`,
    },
    {
      kind: 'text',
      text: '**What just happened.** `docker tag` gave the image a second name with the registry host in it. `docker login` checked Maya’s username and password with that registry and saved the login for later commands. Then `docker push` went through nine layers. Two were `Pushed`. Seven came back `Layer already exists`, because version 1.4.1 already uses them, so they weren’t uploaded at all. The last line names what was pushed: the tag `1.4.2` and the digest of its manifest.\n\nBehind those lines is a plain HTTP API, the **OCI Distribution API**. [Docker Architecture](lesson:docker-architecture) introduced the OCI as the group that writes the open standards for images and registries. Any registry that follows this standard works with Docker, Podman and Kubernetes alike. Here’s the same push, request by request.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'docker push: only missing blobs travel',
        width: 800,
        height: 360,
        nodes: [pMaya, pEngine, pRegistry],
        edges: pushEdges,
        steps: [
          {
            title: 'docker tag adds a second name',
            caption: '`docker tag` copies nothing. It adds a second name to the same local image, so both names show the same image ID. The new name includes the registry host, which tells `docker push` where to send it.',
            focus: ['maya', 'engine'],
            activeEdges: ['m-e'],
            nodeState: { engine: { badge: '2 names, 1 image' } },
            inspect: [{ label: 'Terminal', content: `$ docker tag notes-api:1.4.2 \\\n    ${REPO}:1.4.2` }],
          },
          {
            title: 'Maya runs docker push',
            caption: 'Maya pushes the new name. The engine reads the registry host from it and uses the login she saved with `docker login`. Then it works through the image one layer at a time.',
            focus: ['maya', 'engine'],
            activeEdges: ['m-e'],
            packets: [{ path: ['maya', 'engine'], label: 'push 1.4.2' }],
            inspect: [{ label: 'Terminal', content: `$ docker push ${REPO}:1.4.2` }],
          },
          {
            title: 'Push starts: does the registry have this layer?',
            caption: 'For each layer, the engine first asks with a `HEAD` request. A `200 OK` means the repository already has a blob with this digest. Version 1.4.1 used the same base and the same `node_modules`, so seven layers are skipped.',
            focus: ['engine', 'registry'],
            activeEdges: ['e-r'],
            packets: [
              { path: ['engine', 'registry'], label: 'HEAD blob' },
              { path: ['registry', 'engine'], label: '200 OK', tone: 'response', delay: 1 },
            ],
            inspect: [
              { label: 'Request', language: 'http', content: `HEAD /v2/acme/notes-api/blobs/${short(L_NODE_MODULES)} HTTP/1.1\nHost: registry.example.com\nAuthorization: Bearer <token>` },
              { label: 'Response', language: 'http', content: `HTTP/1.1 200 OK\nContent-Length: 412337\nDocker-Content-Digest: ${short(L_NODE_MODULES)}` },
            ],
          },
          {
            title: 'A new layer: 404',
            caption: 'The layer with the changed code in `src/` has a digest the registry has never seen. It answers `404 Not Found`, so this layer has to be uploaded.',
            focus: ['engine', 'registry'],
            activeEdges: ['e-r'],
            packets: [
              { path: ['engine', 'registry'], label: 'HEAD blob' },
              { path: ['registry', 'engine'], label: '404', tone: 'error', delay: 1 },
            ],
            inspect: [
              { label: 'Request', language: 'http', content: `HEAD /v2/acme/notes-api/blobs/${short(L_SRC)} HTTP/1.1\nHost: registry.example.com` },
              { label: 'Response', language: 'http', content: 'HTTP/1.1 404 Not Found' },
            ],
          },
          {
            title: 'Open an upload session',
            caption: 'The engine asks to start an upload. The registry answers `202 Accepted`, with a `Location` header: the URL where the data should go.',
            focus: ['engine', 'registry'],
            activeEdges: ['e-r'],
            packets: [
              { path: ['engine', 'registry'], label: 'POST uploads' },
              { path: ['registry', 'engine'], label: '202 Accepted', tone: 'response', delay: 1 },
            ],
            inspect: [
              { label: 'Request', language: 'http', content: 'POST /v2/acme/notes-api/blobs/uploads/ HTTP/1.1\nHost: registry.example.com' },
              { label: 'Response', language: 'http', content: 'HTTP/1.1 202 Accepted\nLocation: /v2/acme/notes-api/blobs/uploads/5f1e…' },
            ],
          },
          {
            title: 'Upload the layer',
            caption: 'The engine sends the compressed layer to that URL and names its digest. The registry hashes what it received and answers `201 Created` only if the hash matches. The other new layer and the image config go up the same way.',
            focus: ['engine', 'registry'],
            activeEdges: ['e-r'],
            nodeState: { engine: { tone: 'busy', badge: 'uploading' } },
            packets: [
              { path: ['engine', 'registry'], label: 'layer bytes', tone: 'data' },
              { path: ['registry', 'engine'], label: '201 Created', tone: 'response', delay: 1 },
            ],
            inspect: [
              { label: 'Request', language: 'http', content: `PUT /v2/acme/notes-api/blobs/uploads/5f1e…\n    ?digest=${short(L_SRC)} HTTP/1.1\nContent-Type: application/octet-stream\nContent-Length: 9876\n\n<compressed tar of the src/ layer>` },
              { label: 'Response', language: 'http', content: `HTTP/1.1 201 Created\nLocation: /v2/acme/notes-api/blobs/${short(L_SRC)}` },
            ],
          },
          {
            title: 'Push the manifest under the tag',
            caption: 'With every blob in place, the engine uploads the manifest to `/manifests/1.4.2`. The registry stores it and points the tag `1.4.2` at it. Simplified: newer Docker setups may also push a small index that points to this manifest.',
            focus: ['engine', 'registry'],
            activeEdges: ['e-r'],
            packets: [
              { path: ['engine', 'registry'], label: 'PUT manifest' },
              { path: ['registry', 'engine'], label: '201 Created', tone: 'response', delay: 1 },
            ],
            inspect: [
              { label: 'Request line', language: 'http', content: 'PUT /v2/acme/notes-api/manifests/1.4.2 HTTP/1.1\nContent-Type: application/vnd.oci.image.manifest.v1+json' },
              { label: 'Manifest body (shortened)', language: 'json', content: manifestJson },
            ],
          },
          {
            title: 'The registry knows 1.4.2',
            caption: 'The engine reports back, and the CLI prints the digest of the manifest it pushed, 64 hex characters in full. The tag `1.4.2` now points to it. Out of nine layers, only two travelled.',
            focus: ['maya', 'engine', 'registry'],
            activeEdges: ['m-e'],
            nodeState: { registry: { tone: 'ok', badge: '1.4.2 stored' } },
            packets: [{ path: ['engine', 'maya'], label: 'pushed: digest', tone: 'response' }],
            inspect: [{ label: 'Last line of docker push', language: 'text', content: `1.4.2: digest: ${short(D142)} size: 2080` }],
          },
        ],
      },
    },
    {
      kind: 'think',
      question: 'Next week Maya pushes 1.4.3, which changes only files in `src/`. How much data does the push upload?',
      answer: 'Very little. Only the new `src/` layer, the new image config and the new manifest are unknown to the registry. Every other layer has the same digest as before, so each `HEAD` request gets `200 OK` and nothing is uploaded for it. This is why the layer order from [The Build Cache and Layer Order](lesson:build-cache-and-layer-order) also makes pushes and pulls fast: unchanged layers keep their digests.',
    },
    {
      kind: 'text',
      text: '**A push asks before it sends, and sends only what the registry is missing.**',
    },
    { kind: 'heading', text: 'Pulling, and the latest trap' },
    {
      kind: 'text',
      text: 'A pull runs the other way. The engine fetches the manifest for a tag or digest, downloads each layer it doesn’t already have, and checks every one against its digest.\n\nNow back to Friday’s mystery. The tag `latest` is only a default: Docker uses it when you give no tag at all. It doesn’t automatically follow the newest version. It points to whatever image was last pushed with that tag. Here’s how two servers that both run "latest" ended up on different code.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Two servers, one tag, two versions',
        width: 800,
        height: 380,
        nodes: [lMaya, lRegistry, lServerA, lServerB],
        edges: latestEdges,
        steps: [
          {
            title: 'Monday: latest points to 1.4.2',
            caption: 'The repository holds two releases. Maya pushed 1.4.2 and also moved `latest` to it.',
            focus: ['registry'],
            inspect: [{ label: 'Tags in acme/notes-api', language: 'text', content: tagTable(short(D142)) }],
          },
          {
            title: 'Server A pulls latest',
            caption: 'Server A starts notes-api without a tag, so Docker uses `latest`. The registry answers with the manifest, and its digest in a header.',
            focus: ['registry', 'serverA'],
            activeEdges: ['r-a'],
            packets: [
              { path: ['serverA', 'registry'], label: 'GET latest' },
              { path: ['registry', 'serverA'], label: 'manifest 23fb…', tone: 'response', delay: 1 },
            ],
            inspect: [
              { label: 'Request', language: 'http', content: 'GET /v2/acme/notes-api/manifests/latest HTTP/1.1\nHost: registry.example.com\nAccept: application/vnd.oci.image.manifest.v1+json, …' },
              { label: 'Response', language: 'http', content: `HTTP/1.1 200 OK\nContent-Type: application/vnd.oci.image.manifest.v1+json\nDocker-Content-Digest: ${short(D142)}` },
            ],
          },
          {
            title: 'Server A runs 1.4.2',
            caption: 'Server A downloads the layers, checks each digest and starts the container. Its local copy of `latest` is now 1.4.2.',
            focus: ['serverA'],
            nodeState: { serverA: { tone: 'ok', badge: 'runs 1.4.2' } },
            inspect: [{ label: 'On server A (trimmed)', content: `$ docker run -d -p 80:3000 ${REPO}\nlatest: Pulling from acme/notes-api\nc98b29f094ef: Pull complete\n…\nDigest: ${short(D142)}` }],
          },
          {
            title: 'Wednesday: Maya releases 1.5.0',
            caption: 'Maya pushes 1.5.0 and moves `latest` to it: the same label on a new batch. Nothing tells server A. It keeps running the image it already has.',
            focus: ['maya', 'registry'],
            activeEdges: ['m-r'],
            nodeState: { serverA: { tone: 'ok', badge: 'runs 1.4.2' } },
            packets: [{ path: ['maya', 'registry'], label: 'push 1.5.0, latest', tone: 'data' }],
            inspect: [{ label: 'Tags in acme/notes-api', language: 'text', content: tagTable(`${short(D150)}  (moved)`, `1.5.0    -> ${short(D150)}`) }],
          },
          {
            title: 'Thursday: server B is added',
            caption: 'Traffic grows, so a second server runs the exact same command. It has no local copy, so it pulls `latest` and gets 1.5.0.',
            show: ['serverB', 'r-b'],
            focus: ['registry', 'serverB'],
            activeEdges: ['r-b'],
            nodeState: { serverA: { tone: 'ok', badge: 'runs 1.4.2' } },
            packets: [
              { path: ['serverB', 'registry'], label: 'GET latest' },
              { path: ['registry', 'serverB'], label: 'manifest 774d…', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Same name, different code',
            caption: 'Both servers say they run `latest`, but they run different releases. That’s Friday’s bug report: it fails on one server and not the other. Rolling back is guesswork too: which image was the "good" `latest`?',
            focus: ['serverA', 'serverB'],
            nodeState: { serverA: { tone: 'warn', badge: 'runs 1.4.2' }, serverB: { tone: 'warn', badge: 'runs 1.5.0' } },
          },
          {
            title: 'The fix: deploy an exact reference',
            caption: 'Deploy a specific version tag such as `1.5.0`, or, for a guarantee, the digest. A digest request returns exactly that manifest, and Docker verifies it. Both servers now run byte-for-byte the same image.',
            focus: ['registry', 'serverA', 'serverB'],
            activeEdges: ['r-a', 'r-b'],
            nodeState: { serverA: { tone: 'ok', badge: 'runs 1.5.0' }, serverB: { tone: 'ok', badge: 'runs 1.5.0' } },
            packets: [
              { path: ['serverA', 'registry'], label: 'GET @sha256:774d' },
              { path: ['serverB', 'registry'], label: 'GET @sha256:774d' },
              { path: ['registry', 'serverA'], label: 'manifest 774d…', tone: 'response', delay: 1 },
              { path: ['registry', 'serverB'], label: 'manifest 774d…', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Pinned by digest', content: `$ docker pull \\\n    ${REPO}@${short(D150)}` }],
          },
        ],
      },
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'docker run does not check for a newer image',
      text: 'If an image with that name is already on the machine, `docker run` uses it without asking the registry. That’s why server A stayed on 1.4.2. You can force a check with `docker pull` first, or with `docker run --pull always`. Even then, `latest` only tells you what the tag points to *now*, not what you tested.',
    },
    {
      kind: 'text',
      text: '**`latest` means "last pushed", not "newest". Deploy a version or a digest.**',
    },
    {
      kind: 'table',
      caption: 'A common tagging scheme. Push one build under several tags; only some of them should ever move.',
      columns: ['Tag', 'Points to', 'Should it move?'],
      rows: [
        ['`1.4.2`', 'One exact release', 'Never. Some registries can enforce this; Amazon ECR calls it tag immutability.'],
        ['`1.4`', 'The newest 1.4.x patch release', 'Yes, with each patch release'],
        ['`1`', 'The newest 1.x release', 'Yes'],
        ['`latest`', 'Whatever was last pushed with this tag', 'Yes. Fine for trying an image out, risky for deploying it'],
        ['`git-3f9c2d7`', 'The build of one Git commit', 'Never. Handy for tracing a running image back to its source'],
      ],
    },
    {
      kind: 'text',
      text: 'The same idea applies to your own `FROM` line. `FROM node:22-slim` can resolve to a different image next month. That’s usually good, because it brings security fixes. If you need builds that never change by surprise, pin the base image by digest. Docker’s guide warns about the cost: you then opt out of automatic security fixes, so you have to update the digest yourself, often with a tool that opens update pull requests for you.',
    },
    {
      kind: 'code',
      language: 'dockerfile',
      caption: 'Pinning the base image. The tag is kept for readers; the digest decides what is used.',
      code: 'FROM node:22-slim@sha256:be979e5523c76fa4d5ca4ebd3099078f220aa47ec39c48ad5b5df9314debd6eb',
    },
    {
      kind: 'think',
      question: 'Neha rebuilds notes-api and pushes it as `1.4.2` again, replacing the old image under that tag. Server C deployed `notes-api:1.4.2` last week. Server D deployed `notes-api@sha256:23fbe55c…`. What does each get on its next pull?',
      answer: 'Server C gets the new image, because the tag now points to a new manifest with a new digest. Server D gets exactly what it got before, because a digest can only ever name one manifest. One caveat: the old manifest no longer has a tag. Some registries clean up untagged manifests after a while, depending on their settings. After that, pulling by the old digest fails instead of returning something different.',
    },
    { kind: 'heading', text: 'One tag, many platforms' },
    {
      kind: 'text',
      text: 'One more twist. Containers share the host’s kernel and run the host CPU’s instructions directly. So an image built for `linux/amd64` (Intel and AMD processors) can’t run natively on a `linux/arm64` machine, such as an ARM cloud server or a Mac with Apple silicon running Linux containers. It needs emulation, which is slow.\n\nA **multi-platform image** solves this under one tag. The tag points to an **image index** instead of a single manifest. The index lists one manifest per platform, and each machine that pulls picks the entry for its own platform.',
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'Building and pushing 1.5.0 for two platforms with Buildx, then reading the index back. Output trimmed; Docker also adds small attestation entries, left out here.',
      code: `$ docker buildx build --platform linux/amd64,linux/arm64 \\
    -t ${REPO}:1.5.0 --push .
$ docker buildx imagetools inspect ${REPO}:1.5.0
Name:      ${REPO}:1.5.0
MediaType: application/vnd.oci.image.index.v1+json
Digest:    ${D150}

Manifests:
  Name:      ${REPO}:1.5.0@${D150_AMD}
  MediaType: application/vnd.oci.image.manifest.v1+json
  Platform:  linux/amd64

  Name:      ${REPO}:1.5.0@${D150_ARM}
  MediaType: application/vnd.oci.image.manifest.v1+json
  Platform:  linux/arm64`,
    },
    {
      kind: 'text',
      text: '**What just happened.** Buildx built the image once per platform and pushed both under the one tag `1.5.0`. `imagetools inspect` reads back what the tag points to now: an index, with its own digest, listing two manifests. Each manifest has its own digest and its own platform.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'An arm64 server pulls a multi-platform image',
        width: 800,
        height: 330,
        nodes: [mServer, mRegistry],
        edges: [{ id: 's-r', from: 'server', to: 'registry' }],
        steps: [
          {
            title: 'Ask for the tag',
            caption: 'The server asks for `1.5.0`. Its `Accept` header says it understands both image indexes and single manifests.',
            focus: ['server', 'registry'],
            activeEdges: ['s-r'],
            packets: [{ path: ['server', 'registry'], label: 'GET 1.5.0' }],
            inspect: [{ label: 'Request', language: 'http', content: 'GET /v2/acme/notes-api/manifests/1.5.0 HTTP/1.1\nHost: registry.example.com\nAccept: application/vnd.oci.image.index.v1+json,\n        application/vnd.oci.image.manifest.v1+json' }],
          },
          {
            title: 'The registry returns an index',
            caption: 'The tag points to an index, so that’s what comes back. The index holds no layers. It’s a list of manifests, each labelled with a platform.',
            focus: ['server', 'registry'],
            activeEdges: ['s-r'],
            packets: [{ path: ['registry', 'server'], label: 'image index', tone: 'response' }],
            inspect: [{ label: 'Index (shortened)', language: 'json', content: indexJson }],
          },
          {
            title: 'The server picks its platform',
            caption: 'Docker compares each entry with its own platform, `linux/arm64`, and picks the second manifest. An amd64 server pulling the same tag would pick the first.',
            focus: ['server'],
            nodeState: { server: { tone: 'busy', badge: 'picks arm64' } },
            inspect: [{ label: 'Selection', language: 'text', content: `linux/amd64  ${short(D150_AMD)}   skip\nlinux/arm64  ${short(D150_ARM)}   use` }],
          },
          {
            title: 'Fetch the arm64 manifest by digest',
            caption: 'The server requests the chosen manifest by its digest, and checks that the bytes it receives hash to that digest.',
            focus: ['server', 'registry'],
            activeEdges: ['s-r'],
            packets: [
              { path: ['server', 'registry'], label: 'GET manifest' },
              { path: ['registry', 'server'], label: 'arm64 manifest', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Request', language: 'http', content: `GET /v2/acme/notes-api/manifests/${short(D150_ARM)} HTTP/1.1\nHost: registry.example.com` }],
          },
          {
            title: 'Download the missing blobs',
            caption: 'The manifest lists the config and the layers. The server downloads only the ones it doesn’t have, each with `GET /v2/<name>/blobs/<digest>`, and verifies every digest.',
            focus: ['server', 'registry'],
            activeEdges: ['s-r'],
            nodeState: { server: { tone: 'busy', badge: 'downloading' } },
            packets: [
              { path: ['server', 'registry'], label: 'GET blobs' },
              { path: ['registry', 'server'], label: 'arm64 layers', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Native code, same tag',
            caption: 'The container runs arm64 code natively, with no emulation. Every team uses the same reference, `notes-api:1.5.0`, on every kind of machine.',
            focus: ['server'],
            nodeState: { server: { tone: 'ok', badge: 'runs 1.5.0' } },
          },
        ],
      },
    },
    { kind: 'heading', text: 'Private registries' },
    {
      kind: 'text',
      text: 'Docker Hub hosts public images and also private repositories. Most companies keep their own images in a private registry close to where they run. Common choices are the registries of the big cloud providers: Amazon Elastic Container Registry, Google Artifact Registry and Azure Container Registry. Others use GitHub Container Registry (`ghcr.io`), or run their own with open-source software such as Harbor. They all speak the same OCI Distribution API, so every command here works with any of them.\n\nIn CI, never type a password into a command line, where it lands in shell history and logs. Pipe an access token in with `--password-stdin` instead.',
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'Logging in from a CI job. The token comes from the CI system’s secret store, not from the repository.',
      code: `echo "$REGISTRY_TOKEN" | docker login registry.example.com \\
    --username ci-bot --password-stdin`,
    },
  ],
  takeaways: [
    'A full image reference is `registry/namespace/repository:tag@digest`. Docker fills in `docker.io`, `library` and `latest` when they’re missing.',
    'A **tag** is a movable label in the registry. A **digest** is the SHA-256 of the manifest, so it always names exactly one image, like a batch number that can’t be reused.',
    '`docker push` asks the registry about each blob with `HEAD` and uploads only the missing ones, then pushes the manifest under the tag.',
    '`latest` is just the default tag, not "the newest". Deploy a version tag or a digest so every server runs the same image.',
    'A **multi-platform image** puts an image index behind one tag, and each machine pulls the manifest for its own platform.',
  ],
  explainIt:
    'A registry stores images as blobs, the layers and config, plus manifests that list them by digest. A tag like `1.4.2` is just a pointer to a manifest, and it can be moved, while the digest is the hash of the manifest and can never change. When I push, Docker sends a `HEAD` for each layer and uploads only the ones the registry is missing, then puts the manifest under the tag. Because `latest` moves with every push, two servers that both pull `latest` can end up on different releases. So I deploy exact version tags or digests. For mixed CPU fleets, I build a multi-platform image, whose tag points to an index with one manifest per platform.',
  references: [
    {
      title: 'Open Container Initiative Distribution Specification',
      url: 'https://github.com/opencontainers/distribution-spec/blob/main/spec.md',
      source: 'Open Container Initiative',
      note: 'The registry HTTP API itself: pulling manifests and blobs, HEAD checks, upload sessions and tag rules.',
    },
    {
      title: 'docker image tag',
      url: 'https://docs.docker.com/reference/cli/docker/image/tag/',
      source: 'Docker Docs',
      note: 'The parts of an image reference and the defaults Docker applies.',
    },
    {
      title: 'docker image pull',
      url: 'https://docs.docker.com/reference/cli/docker/image/pull/',
      source: 'Docker Docs',
      note: 'Pulling by tag and by digest, with real output, and the trade-off of pinning.',
    },
    {
      title: 'Multi-platform builds',
      url: 'https://docs.docker.com/build/building/multi-platform/',
      source: 'Docker Docs',
      note: 'How multi-platform images are structured and the ways Buildx can build them.',
    },
    {
      title: 'Preventing image tags from being overwritten in Amazon ECR',
      url: 'https://docs.aws.amazon.com/AmazonECR/latest/userguide/image-tag-mutability.html',
      source: 'AWS documentation',
      note: 'A real registry setting that makes tags immutable, and the error a push gets when it tries to move one.',
    },
  ],
});
