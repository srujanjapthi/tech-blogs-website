import { defineLesson } from '@/content/types';
import type { DiagramEdge, DiagramNode } from '@/engine/diagram/types';

const lines = (...l: string[]) => l.join('\n');

/* ------------------------------------------------------------------ */
/* Shared nodes                                                         */
/* ------------------------------------------------------------------ */

const appRepoInfo =
  'The **app repo** holds the source code of `notes-api` and its Dockerfile. Developers push commits here, and every push to `main` starts the CI pipeline.';

const registryInfo =
  'The container registry stores the built images, such as `registry.example.com/acme/notes-api:1.5.0`. CI pushes images here, and the kubelet on each node pulls them when a Pod starts ([tags and registries](lesson:docker/tags-and-registries)).';

const apiInfo =
  'The **kube-apiserver**: the front door of the cluster. Every change, whether it comes from a person, a pipeline or a controller, is an API request that it checks and stores ([cluster architecture](lesson:cluster-architecture)).';

const deployInfo =
  'The `notes-api` Deployment in the `notes` namespace. Changing its Pod template (for example the image tag) starts a [rolling update](lesson:rolling-updates-and-rollbacks).';

const argoInfo =
  '**Argo CD**, a GitOps controller that runs inside the cluster. It fetches manifests from the config repo, compares them with the live objects, and applies the difference. It talks to the cluster through the API server, using its own ServiceAccount and [RBAC](lesson:namespaces-and-rbac) permissions.';

const configRepoInfo =
  'The **config repo** (`notes-config`) holds only Kubernetes manifests: a Kustomize base and one overlay per environment ([Helm and Kustomize](lesson:helm-and-kustomize)). It’s the desired state of the cluster, the register. Nobody builds code here.';

/* ------------------------------------------------------------------ */
/* Diagram 1: push-based delivery                                       */
/* ------------------------------------------------------------------ */

const pushNodes: DiagramNode[] = [
  {
    id: 'dev',
    label: 'Neha',
    sublabel: 'developer',
    kind: 'user',
    x: 75,
    y: 90,
    w: 120,
    info: 'Neha, a developer on the notes team. She changes code and pushes it. In this setup she never touches the cluster directly: the pipeline does.',
  },
  { id: 'repo', label: 'App repo', sublabel: 'notes-api source', kind: 'git', x: 250, y: 90, w: 150, info: appRepoInfo },
  {
    id: 'ci',
    label: 'CI pipeline',
    sublabel: 'build + deploy',
    kind: 'worker',
    x: 450,
    y: 90,
    w: 140,
    info: 'An automated job runner (GitHub Actions, GitLab CI, Jenkins and so on). Here it builds and tests the image, pushes it, **and** runs `kubectl` against the cluster. To do that it stores a kubeconfig with credentials that can change the cluster.',
  },
  { id: 'registry', label: 'Registry', sublabel: 'registry.example.com', kind: 'storage', x: 660, y: 90, w: 180, info: registryInfo },
  { id: 'api', label: 'API server', sublabel: 'kube-apiserver', kind: 'server', x: 450, y: 265, w: 140, info: apiInfo },
  { id: 'deploy', label: 'notes-api', sublabel: 'Deployment', kind: 'container', x: 660, y: 265, w: 150, info: deployInfo },
];

const pushEdges: DiagramEdge[] = [
  { id: 'dev-repo', from: 'dev', to: 'repo' },
  { id: 'repo-ci', from: 'repo', to: 'ci' },
  { id: 'ci-reg', from: 'ci', to: 'registry' },
  { id: 'ci-api', from: 'ci', to: 'api' },
  { id: 'api-deploy', from: 'api', to: 'deploy' },
  { id: 'reg-deploy', from: 'registry', to: 'deploy', dashed: true },
];

/* ------------------------------------------------------------------ */
/* Diagram 2: GitOps image tag bump                                     */
/* ------------------------------------------------------------------ */

const bumpNodes: DiagramNode[] = [
  { id: 'repo', label: 'App repo', sublabel: 'notes-api code', kind: 'git', x: 90, y: 80, w: 150, info: appRepoInfo },
  {
    id: 'ci',
    label: 'CI pipeline',
    sublabel: 'build + test',
    kind: 'worker',
    x: 280,
    y: 80,
    w: 140,
    info: 'The CI pipeline builds and tests the image, pushes it to the registry, and opens a pull request in the config repo. It has write access to the registry and to the config repo, but **no credentials for the cluster**.',
  },
  { id: 'registry', label: 'Registry', sublabel: 'registry.example.com', kind: 'storage', x: 640, y: 80, w: 180, info: registryInfo },
  { id: 'config', label: 'Config repo', sublabel: 'notes-config', kind: 'git', x: 280, y: 220, w: 150, info: configRepoInfo },
  { id: 'argo', label: 'Argo CD', sublabel: 'in the cluster', kind: 'service', x: 515, y: 220, w: 150, info: argoInfo },
  { id: 'api', label: 'API server', sublabel: 'kube-apiserver', kind: 'server', x: 515, y: 350, w: 140, info: apiInfo },
  { id: 'deploy', label: 'notes-api', sublabel: 'Deployment', kind: 'container', x: 700, y: 350, w: 140, info: deployInfo },
];

const bumpEdges: DiagramEdge[] = [
  { id: 'repo-ci', from: 'repo', to: 'ci' },
  { id: 'ci-reg', from: 'ci', to: 'registry' },
  { id: 'ci-config', from: 'ci', to: 'config' },
  { id: 'config-argo', from: 'config', to: 'argo' },
  { id: 'argo-api', from: 'argo', to: 'api' },
  { id: 'api-deploy', from: 'api', to: 'deploy' },
  { id: 'reg-deploy', from: 'registry', to: 'deploy', dashed: true },
];

/* ------------------------------------------------------------------ */
/* Diagram 3: drift and self-heal                                       */
/* ------------------------------------------------------------------ */

const driftNodes: DiagramNode[] = [
  { id: 'config', label: 'Config repo', sublabel: 'replicas: 3', kind: 'git', x: 120, y: 80, w: 150, info: configRepoInfo },
  {
    id: 'eng',
    label: 'Kabir',
    sublabel: 'kubectl, by hand',
    kind: 'user',
    x: 120,
    y: 230,
    w: 150,
    info: 'Kabir, on call this week, has `kubectl` access and changes a live object directly instead of changing Git. He may have a good reason, such as an incident, but the change exists only in the cluster.',
  },
  { id: 'argo', label: 'Argo CD', sublabel: 'selfHeal: true', kind: 'service', x: 430, y: 80, w: 150, info: argoInfo },
  { id: 'api', label: 'API server', sublabel: 'kube-apiserver', kind: 'server', x: 430, y: 230, w: 140, info: apiInfo },
  { id: 'deploy', label: 'notes-api', sublabel: 'Deployment', kind: 'container', x: 680, y: 230, w: 150, info: deployInfo },
];

const driftEdges: DiagramEdge[] = [
  { id: 'config-argo', from: 'config', to: 'argo' },
  { id: 'eng-api', from: 'eng', to: 'api' },
  { id: 'argo-api', from: 'argo', to: 'api' },
  { id: 'api-deploy', from: 'api', to: 'deploy' },
];

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Friday, 5:30 pm. Dev opens the live `notes-api` Deployment and finds two surprises. It runs 6 replicas, though the manifests in Git say 3. And it has an environment variable that appears in no file anywhere. Production was changed three ways this week: by Dev from a laptop, by the CI pipeline after every merge, and by Kabir with a quick `kubectl edit` during Tuesday’s incident. Which of these changes were meant to stay? Nobody can say.\n\nThe notes app itself is in good shape: manifests organized with Kustomize, a Deployment with probes, a Service and an HTTPRoute. What’s missing is a clear answer to one question. When a developer finishes a change to `notes-api`, how does the new version reach the cluster, and how does the cluster stay the way Git describes it? Many teams answer with a model called **GitOps**.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'The society register',
      text: 'A housing society keeps a register: which flat owns which parking slot, which renovations are approved, whose name is on the gate list. Every change is written in the register first, and the committee signs it. Then the manager makes the building match: he repaints slot numbers and updates the gate list.\n\nOn his rounds, if someone has painted their own slot number, he paints it back to what the register says. And if an entry was a mistake, the committee strikes it out, and the manager undoes the change.',
    },
    {
      kind: 'table',
      caption: 'Every part of the society register has a partner in GitOps.',
      columns: ['In the housing society', 'In GitOps'],
      rows: [
        ['The register', 'The config repo: the desired state of the cluster'],
        ['Writing a change and getting it signed', 'A pull request, reviewed and merged'],
        ['The manager', 'A controller in the cluster, such as Argo CD or Flux'],
        ['The manager’s rounds', 'Continuous reconciliation'],
        ['A slot number someone painted themselves', 'Drift: a manual `kubectl` change'],
        ['Painting it back to match the register', 'Self-heal'],
        ['Striking out a wrong entry', 'A rollback with `git revert`'],
      ],
    },
    {
      kind: 'terms',
      items: [
        { term: 'Continuous integration (CI)', meaning: 'An automated job that runs on every push: it builds the code, runs the tests and, for a container app, builds and pushes an image.' },
        { term: 'Continuous delivery (CD)', meaning: 'Automation that takes a built and tested version and deploys it to an environment such as staging or production.' },
        { term: 'Config repo', meaning: 'A Git repository that holds only deployment manifests. It describes what should run, not how the code is built.' },
        { term: 'GitOps', meaning: 'Delivery in which the desired state lives in Git and a controller inside the cluster pulls it and keeps the cluster matching it.' },
        { term: 'Drift', meaning: 'Any difference between the desired state in Git and the live objects in the cluster, for example after a manual `kubectl` change.' },
        { term: 'Sync', meaning: 'One run of applying the desired state from Git to the cluster. After a successful sync, the application is *Synced*; when they differ, it’s *OutOfSync*.' },
      ],
    },
    { kind: 'heading', text: 'Step one: CI turns a commit into an image' },
    {
      kind: 'text',
      text: 'Every delivery pipeline starts the same way. A developer pushes a commit to the app repo, and a CI system starts a job. The job installs dependencies, runs the tests and builds the container image with the Dockerfile from the [Docker course](lesson:docker/project-containerize-a-web-app).\n\nThe job then tags the image with a version, such as `1.5.0`, and pushes it to the registry. Use a new tag for every build and never reuse one. A tag is a movable pointer, so `latest` or a reused tag can mean different images on different nodes ([tags and registries](lesson:docker/tags-and-registries)). If you want an exact guarantee, deploy by digest (`@sha256:…`), which never changes.',
    },
    {
      kind: 'text',
      text: 'The interesting part is what happens next: how the new tag gets into the Deployment in the cluster. There are two models, **push** and **pull**. The broader pipeline (environments, approvals, test stages) is covered in [CI/CD pipelines and environments](lesson:system-design/ci-cd-and-environments).',
    },
    { kind: 'heading', text: 'Push-based delivery: the pipeline runs kubectl' },
    {
      kind: 'text',
      text: 'In the push model, the CI pipeline deploys as its last step. It holds a kubeconfig for the cluster, stored as a CI secret, and runs `kubectl apply` or `helm upgrade`. In society terms, it’s a contractor with a master key: he lets himself in, makes the change and leaves. Here’s one release, start to finish.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Push-based delivery',
        width: 800,
        height: 360,
        nodes: pushNodes,
        edges: pushEdges,
        groups: [{ id: 'cluster', label: 'Kubernetes cluster', x: 360, y: 200, w: 420, h: 125 }],
        steps: [
          {
            title: 'Neha pushes a commit',
            caption: 'Neha merges a change to `main` in the app repo. The Git server notifies the CI system, which starts a pipeline run for this commit.',
            focus: ['dev', 'repo'],
            packets: [
              { path: ['dev', 'repo'], label: 'git push' },
              { path: ['repo', 'dev'], label: 'main updated', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Terminal', content: lines('$ git push origin main', 'To git.example.com:acme/notes-api.git', '   3f9a1c2..8d41e7b  main -> main') }],
          },
          {
            title: 'CI builds and tests the image',
            caption: 'The pipeline checks out commit `8d41e7b`, runs the tests and builds the image. Nothing has touched the cluster yet.',
            focus: ['repo', 'ci'],
            packets: [{ path: ['repo', 'ci'], label: 'commit 8d41e7b' }],
            nodeState: { ci: { tone: 'busy', badge: 'building' } },
            inspect: [{ label: 'Pipeline steps', content: lines('npm ci', 'npm test', 'docker build -t \\', '  registry.example.com/acme/notes-api:1.5.0 .') }],
          },
          {
            title: 'CI pushes the image',
            caption: 'The new image goes to the registry under the tag `1.5.0`. The registry also reports its digest, the content hash that identifies this exact image.',
            focus: ['ci', 'registry'],
            packets: [{ path: ['ci', 'registry'], label: 'push 1.5.0', tone: 'data' }],
            inspect: [
              {
                label: 'docker push',
                content: lines(
                  '$ docker push registry.example.com/acme/notes-api:1.5.0',
                  'The push refers to repository',
                  '  [registry.example.com/acme/notes-api]',
                  'a3c1d9e07b52: Pushed',
                  '1.5.0: digest: sha256:7be2…41c9 size: 1789',
                ),
              },
            ],
          },
          {
            title: 'CI runs kubectl against the cluster',
            caption: 'The pipeline sets the new image on the Deployment, using the kubeconfig stored in its secrets. This is the defining trait of push: a system **outside** the cluster holds credentials that can change it. The contractor has the master key.',
            focus: ['ci', 'api'],
            packets: [
              { path: ['ci', 'api'], label: 'set image 1.5.0' },
              { path: ['api', 'ci'], label: '200 OK', tone: 'response', delay: 1 },
            ],
            nodeState: { ci: { badge: 'cluster creds', tone: 'warn' } },
            inspect: [
              {
                label: 'Deploy step',
                content: lines(
                  '$ kubectl -n notes set image deployment/notes-api \\',
                  '    notes-api=registry.example.com/acme/notes-api:1.5.0',
                  'deployment.apps/notes-api image updated',
                ),
              },
            ],
          },
          {
            title: 'The Deployment rolls out',
            caption: 'The API server stores the change, and the Deployment controller starts a rolling update. As each new Pod is scheduled, the kubelet on its node pulls the `1.5.0` image from the registry.',
            focus: ['api', 'deploy', 'registry'],
            packets: [
              { path: ['api', 'deploy'], label: 'new Pod template', tone: 'data' },
              { path: ['registry', 'deploy'], label: 'pull 1.5.0', tone: 'data', delay: 1 },
            ],
            nodeState: { deploy: { tone: 'busy', badge: 'rolling out' } },
          },
          {
            title: 'The pipeline waits, then finishes',
            caption: 'The last step runs `kubectl rollout status` and ends when the rollout succeeds. After that, nothing outside the cluster is watching it.',
            focus: ['ci', 'api', 'deploy'],
            nodeState: { ci: { tone: 'ok', badge: 'done' }, deploy: { tone: 'ok', badge: '1.5.0' } },
            packets: [
              { path: ['ci', 'api'], label: 'rollout status' },
              { path: ['api', 'ci'], label: 'rolled out', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Last pipeline step', content: lines('$ kubectl -n notes rollout status deployment/notes-api', 'deployment "notes-api" successfully rolled out') }],
          },
          {
            title: 'A hand edit goes unnoticed',
            caption: 'Days later, someone scales the Deployment by hand. Nothing notices: the cluster and Git disagree until the next pipeline run overwrites the change. With push, the cluster matches Git only at the moment of a deploy.',
            focus: ['api', 'deploy'],
            packets: [{ path: ['api', 'deploy'], label: 'replicas: 6', tone: 'data' }],
            nodeState: {
              ci: { tone: 'ok', badge: 'done' },
              deploy: { tone: 'warn', badge: 'edited by hand', note: 'Git still says 3 replicas' },
            },
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Push-based delivery is simple and widely used, and it’s a fine starting point. It has two built-in weaknesses, though. First, the CI system holds credentials that can change production. Anyone who can change a pipeline file, or who breaks into the CI system, can deploy anything. Second, nothing keeps the cluster matching Git between deploys. That’s how Dev ended up with Friday’s two surprises.\n\n**The contractor makes the change and leaves. Nobody checks the building afterwards.**',
    },
    { kind: 'heading', text: 'Pull-based delivery: GitOps' },
    {
      kind: 'text',
      text: 'GitOps turns the direction around. A controller runs **inside** the cluster, watches a Git repository, and applies whatever it finds there. CI never talks to the cluster. To deploy, you change Git: you write in the register, and the manager does the rest.\n\nIf this sounds familiar, it should. It’s the [control loop](lesson:desired-state-and-controllers) from the start of this course, one level up. A Deployment controller makes Pods match a Deployment. A GitOps controller makes the cluster match a Git repository. The OpenGitOps project, part of the CNCF, defines GitOps with four principles:',
    },
    {
      kind: 'list',
      ordered: true,
      items: [
        '**Declarative.** The desired state is described declaratively: manifests, not scripts of commands.',
        '**Versioned and immutable.** The desired state is stored with a complete version history, so every change is a commit you can review, audit and revert.',
        '**Pulled automatically.** Software agents pull the desired state from the source. Nobody pushes it into the cluster.',
        '**Continuously reconciled.** The agents keep observing the real state and keep applying the desired state, not just once at deploy time.',
      ],
    },
    {
      kind: 'table',
      caption: 'Push and pull side by side. Both can deploy the same manifests; they differ in who applies them and when.',
      columns: ['', 'Push (CI runs kubectl)', 'Pull (GitOps controller)'],
      rows: [
        ['Who applies changes', 'The CI pipeline, from outside the cluster', 'A controller inside the cluster'],
        ['Cluster credentials', 'Stored in the CI system', 'Stay in the cluster; CI needs only Git and registry access'],
        ['API server exposure', 'Must be reachable from the CI runners', 'Can stay private: the controller makes outbound connections to Git'],
        ['Manual changes (drift)', 'Unnoticed until the next deploy', 'Detected, and reverted if self-heal is on'],
        ['How to deploy', 'Run the pipeline', 'Merge a commit to the config repo'],
        ['How to roll back', 'Re-run an old pipeline, or `kubectl rollout undo`', 'Revert the commit'],
        ['Extra moving parts', 'None beyond CI', 'A controller to install, upgrade and monitor'],
      ],
    },
    { kind: 'heading', text: 'Argo CD and Flux' },
    {
      kind: 'text',
      text: 'The two best-known open-source GitOps controllers are Argo CD and Flux. Both are CNCF projects, and both read plain YAML, Kustomize and Helm.\n\n**Argo CD** describes each deployed app with an `Application` object. Its main parts are a repository server, which fetches Git and renders the manifests, and an application controller. The controller compares the rendered manifests with the live objects and reports the app as *Synced* or *OutOfSync*, plus a health status such as *Healthy*, *Progressing* or *Degraded*. Argo CD also has a web UI that shows every object and its diff.',
    },
    {
      kind: 'code',
      language: 'yaml',
      caption: 'An Argo CD Application for notes-api. Application objects live in the namespace where Argo CD is installed, `argocd` by default.',
      code: `apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: notes-api
  namespace: argocd
spec:
  project: default
  source:
    repoURL: https://git.example.com/acme/notes-config.git
    targetRevision: main
    path: apps/notes-api/overlays/production
  destination:
    server: https://kubernetes.default.svc   # the cluster Argo CD runs in
    namespace: notes
  syncPolicy:
    automated:
      prune: true      # delete objects that were removed from Git
      selfHeal: true   # undo changes made directly in the cluster`,
    },
    {
      kind: 'text',
      text: 'Read it as one sentence: take `main` of `notes-config`, build the production overlay, and keep it applied in the `notes` namespace of this cluster.\n\nWithout `syncPolicy.automated`, Argo CD only reports differences and waits for someone to press Sync. With it, Argo CD syncs whenever Git changes. Two options matter. `prune: true` deletes live objects whose manifests were removed from Git; without it, automated sync never deletes anything. `selfHeal: true` makes Argo CD also sync when the **cluster** changes, not only when Git does.\n\nArgo CD checks Git for new commits every 120 seconds plus up to 60 seconds of random delay by default, so at most about 3 minutes. A webhook from the Git server removes that delay.',
    },
    {
      kind: 'text',
      text: '**Flux** splits the same job into small controllers, each with its own object. A `GitRepository` tells the source controller what to fetch and how often. A Flux `Kustomization` tells the kustomize controller which path to build and apply. Despite the name, this Flux object is different from the `kustomization.yaml` file you met in [Helm and Kustomize](lesson:helm-and-kustomize), although it uses that file when one is present.',
    },
    {
      kind: 'code',
      language: 'yaml',
      caption: 'The same app with Flux. Both objects live in Flux’s own namespace, flux-system.',
      code: `apiVersion: source.toolkit.fluxcd.io/v1
kind: GitRepository
metadata:
  name: notes-config
  namespace: flux-system
spec:
  interval: 1m          # how often to check Git for new commits
  url: https://git.example.com/acme/notes-config.git
  ref:
    branch: main
---
apiVersion: kustomize.toolkit.fluxcd.io/v1
kind: Kustomization
metadata:
  name: notes-api
  namespace: flux-system
spec:
  interval: 10m         # re-apply and correct drift at least this often
  sourceRef:
    kind: GitRepository
    name: notes-config
  path: ./apps/notes-api/overlays/production
  prune: true
  targetNamespace: notes`,
    },
    {
      kind: 'text',
      text: 'Same register, same building, two objects. The `GitRepository` checks Git every minute. The `Kustomization` builds the production overlay into `notes`, re-applies it at least every 10 minutes, and with `prune: true` deletes what was removed from Git.',
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'Private repositories',
      text: 'Real config repos are private. Argo CD stores repository credentials in its own Secrets; Flux takes a `secretRef` on the `GitRepository`. Either way, the credential only needs **read** access to Git.',
    },
    { kind: 'heading', text: 'Shipping a new version: the image tag bump' },
    {
      kind: 'text',
      text: 'With GitOps, deploying `notes-api` 1.5.0 means changing one line in the register: the image tag in the config repo. Acme keeps two repositories. The **app repo** holds code; the **config repo** holds manifests. Argo CD’s own best-practice guide recommends this split for several reasons:',
    },
    {
      kind: 'list',
      items: [
        'Changing a manifest, such as a resource limit, shouldn’t trigger a full code build and test run.',
        'The config repo’s history becomes a clean audit log of what was deployed and when.',
        'People who can commit code don’t automatically get the right to change production.',
        'If CI committed manifest changes back to the app repo, each commit would trigger another build: an endless loop.',
      ],
    },
    {
      kind: 'text',
      text: 'The CI job gains one last step. Instead of running `kubectl`, it edits the image tag in the production overlay and opens a pull request. A pull request is a proposed change that others review before it’s merged.',
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'A sketch of the final CI step. Its token can write to the config repo, but it has no access to the cluster.',
      code: `git clone https://git.example.com/acme/notes-config.git
cd notes-config/apps/notes-api/overlays/production
# rewrite newTag for this image in kustomization.yaml
kustomize edit set image registry.example.com/acme/notes-api:1.5.0
git switch -c bump-notes-api-1.5.0
git commit -am "notes-api: deploy 1.5.0"
git push origin bump-notes-api-1.5.0
gh pr create --base main --head bump-notes-api-1.5.0 \\
  --title "notes-api: deploy 1.5.0" --body "Built from 8d41e7b"`,
    },
    {
      kind: 'text',
      text: 'Notice what’s missing: no kubeconfig and no `kubectl`. The pipeline proposes an entry in the register and stops there. Here’s the whole release, from commit to running Pods.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'From commit to rollout with GitOps',
        width: 800,
        height: 420,
        nodes: bumpNodes,
        edges: bumpEdges,
        groups: [{ id: 'cluster', label: 'Kubernetes cluster', x: 410, y: 160, w: 380, h: 250 }],
        steps: [
          {
            title: 'A change lands in the app repo',
            caption: 'Neha merges a change to `notes-api`. CI starts a run for commit `8d41e7b`, exactly as in the push model.',
            focus: ['repo', 'ci'],
            packets: [{ path: ['repo', 'ci'], label: 'commit 8d41e7b' }],
          },
          {
            title: 'CI builds, tests and pushes 1.5.0',
            caption: 'The tests pass and the image is pushed to the registry. So far nothing differs from push-based delivery.',
            focus: ['ci', 'registry'],
            packets: [{ path: ['ci', 'registry'], label: 'push 1.5.0', tone: 'data' }],
            nodeState: { ci: { tone: 'busy', badge: 'building' } },
            inspect: [{ label: 'Pipeline steps', content: lines('npm ci', 'npm test', 'docker build -t \\', '  registry.example.com/acme/notes-api:1.5.0 .', 'docker push registry.example.com/acme/notes-api:1.5.0') }],
          },
          {
            title: 'CI opens a pull request in the config repo',
            caption: 'Instead of contacting the cluster, CI changes one line in the production overlay and opens a pull request. The diff is the whole deployment.',
            focus: ['ci', 'config'],
            packets: [{ path: ['ci', 'config'], label: 'PR: tag 1.5.0', tone: 'event' }],
            inspect: [
              {
                label: 'Pull request diff',
                language: 'text',
                content: lines(
                  'apps/notes-api/overlays/production/kustomization.yaml',
                  '',
                  ' images:',
                  '   - name: registry.example.com/acme/notes-api',
                  '-    newTag: 1.4.2',
                  '+    newTag: 1.5.0',
                ),
              },
            ],
          },
          {
            title: 'A reviewer merges it',
            caption: 'A teammate reviews and merges the pull request. The merge commit on `main` is now the desired state of production, with a name and a timestamp attached: a signed entry in the register.',
            focus: ['config'],
            nodeState: { config: { tone: 'ok', badge: 'merged' } },
            inspect: [{ label: 'git log', content: lines('$ git log --oneline -1', 'c72d0e4 notes-api: deploy 1.5.0 (#214)') }],
          },
          {
            title: 'Argo CD fetches the new commit',
            caption: 'Within about three minutes, or at once if a webhook is set up, Argo CD sees that `main` moved to `c72d0e4`. It fetches the commit and renders the overlay with Kustomize.',
            focus: ['config', 'argo'],
            packets: [
              { path: ['argo', 'config'], label: 'fetch main' },
              { path: ['config', 'argo'], label: 'c72d0e4', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Argo CD compares desired and live state',
            caption: 'The rendered Deployment asks for image `1.5.0`; the live one still runs `1.4.2`. Every other field matches. Argo CD marks the app **OutOfSync**.',
            focus: ['argo'],
            nodeState: { argo: { tone: 'warn', badge: 'OutOfSync' } },
            inspect: [
              { label: 'kubectl get applications', content: lines('$ kubectl get applications -n argocd', 'NAME        SYNC STATUS   HEALTH STATUS', 'notes-api   OutOfSync     Healthy') },
              { label: 'Diff (Deployment notes-api)', language: 'text', content: lines('-  image: registry.example.com/acme/notes-api:1.4.2', '+  image: registry.example.com/acme/notes-api:1.5.0') },
            ],
          },
          {
            title: 'Argo CD syncs',
            caption: 'Automated sync is on, so Argo CD applies the rendered manifests through the API server. It uses its own ServiceAccount, whose RBAC rules limit what it may change.',
            focus: ['argo', 'api'],
            packets: [
              { path: ['argo', 'api'], label: 'apply Deployment' },
              { path: ['api', 'argo'], label: '200 OK', tone: 'response', delay: 1 },
            ],
            nodeState: { argo: { tone: 'busy', badge: 'syncing' } },
          },
          {
            title: 'The rolling update runs',
            caption: 'From here on it’s a normal [rolling update](lesson:rolling-updates-and-rollbacks): a new ReplicaSet, new Pods that pull `1.5.0` from the registry, and old Pods removed as new ones become ready.',
            focus: ['api', 'deploy', 'registry'],
            packets: [
              { path: ['api', 'deploy'], label: 'new Pod template', tone: 'data' },
              { path: ['registry', 'deploy'], label: 'pull 1.5.0', tone: 'data', delay: 1 },
            ],
            nodeState: { deploy: { tone: 'busy', badge: 'rolling out' }, argo: { badge: 'Progressing' } },
          },
          {
            title: 'Synced and Healthy',
            caption: 'All Pods run `1.5.0` and pass their readiness probes. Argo CD’s watch sees the finished rollout, so it reports **Synced** (live matches Git) and **Healthy**. The cluster and Git agree, and Argo CD keeps checking that they still do.',
            focus: ['api', 'argo', 'deploy'],
            packets: [{ path: ['api', 'argo'], label: 'rollout done', tone: 'event' }],
            nodeState: { argo: { tone: 'ok', badge: 'Synced' }, deploy: { tone: 'ok', badge: '3/3 on 1.5.0' } },
            inspect: [{ label: 'kubectl get applications', content: lines('$ kubectl get applications -n argocd', 'NAME        SYNC STATUS   HEALTH STATUS', 'notes-api   Synced        Healthy') }],
          },
        ],
      },
    },
    {
      kind: 'think',
      question: 'Why does CI open a pull request instead of committing the new tag straight to `main` in the config repo?',
      answer:
        'Because the merge **is** the deployment. A pull request gives a human, or an automated policy, a chance to approve each production change, and it records who approved it. Teams often let CI commit directly to a staging overlay so staging always runs the newest build, and keep pull requests for production. Tools can also open these pull requests for you: Flux has image automation controllers that write new tags to a branch, and Argo CD has a separate project called Argo CD Image Updater.',
    },
    {
      kind: 'text',
      text: '**In GitOps, a deploy is a signed entry in the register. The merge is the release.**',
    },
    { kind: 'heading', text: 'Drift detection and self-heal' },
    {
      kind: 'text',
      text: 'Continuous reconciliation is what makes GitOps more than "CI with extra steps". The controller compares Git with the cluster all the time, not only when Git changes: those are the manager’s rounds. Watch what happens when Kabir scales `notes-api` by hand during a busy afternoon.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'A manual change is reverted',
        width: 800,
        height: 330,
        nodes: driftNodes,
        edges: driftEdges,
        groups: [{ id: 'cluster', label: 'Kubernetes cluster', x: 320, y: 30, w: 465, h: 275 }],
        steps: [
          {
            title: 'Git and the cluster agree',
            caption: 'The production overlay says `replicas: 3`. Argo CD keeps the manifests it rendered from Git, and the live Deployment has 3 replicas, so it reports **Synced**.',
            focus: ['config', 'argo', 'deploy'],
            packets: [{ path: ['config', 'argo'], label: 'desired: 3', tone: 'data' }],
            nodeState: { argo: { tone: 'ok', badge: 'Synced' }, deploy: { badge: '3 replicas' } },
            inspect: [{ label: 'kubectl get applications', content: lines('$ kubectl get applications -n argocd', 'NAME        SYNC STATUS   HEALTH STATUS', 'notes-api   Synced        Healthy') }],
          },
          {
            title: 'Kabir scales the Deployment by hand',
            caption: 'Kabir sees high load and runs `kubectl scale` directly against the cluster. The API server accepts it: he has the RBAC permission to do so.',
            focus: ['eng', 'api'],
            packets: [
              { path: ['eng', 'api'], label: 'replicas: 6' },
              { path: ['api', 'eng'], label: 'scaled', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Terminal', content: lines('$ kubectl -n notes scale deployment/notes-api --replicas=6', 'deployment.apps/notes-api scaled') }],
          },
          {
            title: 'The Deployment grows to 6 Pods',
            caption: 'The Deployment controller sees the new replica count and creates three more Pods. The live object no longer matches Git.',
            focus: ['api', 'deploy'],
            packets: [{ path: ['api', 'deploy'], label: 'replicas: 6', tone: 'data' }],
            nodeState: { deploy: { tone: 'warn', badge: '6 replicas' } },
          },
          {
            title: 'Argo CD notices the drift',
            caption: 'Argo CD keeps a cache of the live objects, updated through watches on the API server, so it sees the change within seconds. Comparing it with Git, it marks the app **OutOfSync**.',
            focus: ['argo', 'api'],
            packets: [{ path: ['api', 'argo'], label: 'watch event', tone: 'event' }],
            nodeState: { argo: { tone: 'warn', badge: 'OutOfSync' }, deploy: { tone: 'warn', badge: '6 replicas' } },
            inspect: [{ label: 'Diff (Deployment notes-api)', language: 'text', content: lines('spec:', '-  replicas: 3     # desired, from Git', '+  replicas: 6     # live') }],
          },
          {
            title: 'Self-heal re-applies Git',
            caption: 'Because `selfHeal: true` is set, Argo CD syncs again after a short self-heal timeout (5 seconds by default). It applies the Deployment from Git, which says 3 replicas.',
            focus: ['config', 'argo', 'api'],
            packets: [
              { path: ['argo', 'api'], label: 'apply replicas: 3' },
              { path: ['api', 'argo'], label: '200 OK', tone: 'response', delay: 1 },
            ],
            nodeState: { argo: { tone: 'busy', badge: 'syncing' } },
          },
          {
            title: 'The extra Pods are removed',
            caption: 'The Deployment controller scales back to 3 and the three extra Pods shut down gracefully. The manual change lasted only a few seconds.',
            focus: ['api', 'deploy'],
            packets: [{ path: ['api', 'deploy'], label: 'replicas: 3', tone: 'data' }],
            nodeState: { deploy: { tone: 'ok', badge: '3 replicas' } },
          },
          {
            title: 'Back to Synced',
            caption: 'Argo CD’s watch confirms 3 replicas: live matches Git again. The lesson for Kabir: in a GitOps cluster, the way to change production is a commit. If 6 replicas are really needed, change the overlay, or better, let an autoscaler decide.',
            focus: ['config', 'argo', 'api', 'deploy'],
            packets: [{ path: ['api', 'argo'], label: 'watch event', tone: 'event' }],
            nodeState: { argo: { tone: 'ok', badge: 'Synced' }, deploy: { tone: 'ok', badge: '3 replicas' } },
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Flux corrects drift too, but on a schedule. On every `interval` of a Flux `Kustomization`, the kustomize controller re-applies the manifests and undoes `kubectl` edits to the fields they set. With `interval: 10m`, a manual change can survive up to ten minutes. Argo CD without `selfHeal` only reports drift and leaves the change in place, which some teams prefer for production so that a human decides.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Leave out fields that something else owns',
      text: 'A GitOps controller fights any other writer of the same field. The classic case is a [HorizontalPodAutoscaler](lesson:autoscaling): if Git says `replicas: 3` and the HPA scales to 8, every sync pushes the count back to 3. The fix, recommended by both the Kubernetes and Argo CD docs, is to **remove `spec.replicas` from the manifest** when an HPA manages it. Argo CD can also be told to ignore specific fields with `ignoreDifferences`.',
    },
    {
      kind: 'think',
      question: 'It’s 3 a.m. and production is overloaded. Self-heal keeps undoing your `kubectl scale`. What are your options?',
      answer:
        'The GitOps-native fix is a small commit that raises the replica count (or the HPA’s `maxReplicas`). It’s reviewed quickly, recorded, and applied in about a minute. If you truly need to act on the cluster directly, pause automation first: turn off automated sync for that one Application in Argo CD, or run `flux suspend kustomization notes-api`. Afterwards, write the fix into Git and re-enable syncing, otherwise the next sync silently undoes your change.',
    },
    {
      kind: 'text',
      text: '**The register always wins. Change the register, not the building.**',
    },
    { kind: 'heading', text: 'Rollbacks and secrets' },
    {
      kind: 'text',
      text: '**Rollback is a revert.** If 1.5.0 misbehaves, strike out the entry: revert the commit that bumped the tag. The controller syncs the old tag, and the Deployment rolls back with a normal rolling update. Running `kubectl rollout undo` in a self-healing cluster doesn’t stick, because the controller re-applies 1.5.0 from Git. Argo CD’s own rollback button refuses to run while automated sync is enabled, for the same reason.\n\n**Secrets must not sit in Git in plain form.** A Kubernetes Secret manifest is only base64-encoded ([ConfigMaps and Secrets](lesson:configmaps-and-secrets)), and Git keeps every old version forever. Three common patterns solve this:',
    },
    {
      kind: 'list',
      items: [
        '**Sealed Secrets**: commit an encrypted `SealedSecret`. Only a controller in the cluster holds the key that turns it back into a Secret.',
        '**SOPS**: encrypt the values inside the YAML file. Flux’s kustomize controller can decrypt SOPS files right before it applies them.',
        '**External Secrets Operator**: commit only a pointer (an `ExternalSecret`) that names a secret in a cloud secret manager or Vault. The operator creates the Kubernetes Secret in the cluster.',
      ],
    },
    {
      kind: 'text',
      text: 'Argo CD’s documentation strongly recommends the in-cluster approaches above over plugins that inject secrets while rendering manifests. The reason: with injection, Argo CD itself must read the secret values and caches the rendered manifests.',
    },
    { kind: 'heading', text: 'Progressive delivery' },
    {
      kind: 'text',
      text: 'A rolling update checks readiness probes, nothing more. If 1.5.0 passes its readiness probe (`/readyz`) but returns errors on `POST /notes`, the rollout completes and every user gets the bug. A Deployment can pause a rollout, but it can’t judge the new version by its error rate and roll back on its own.\n\n**Progressive delivery** adds that judgment. The new version first receives a small share of traffic, a **canary** ([deployment strategies](lesson:system-design/deployment-strategies)). A controller compares its metrics, such as error rate and latency, with thresholds you set. If they stay healthy, it shifts more traffic step by step; if not, it rolls back automatically.',
    },
    {
      kind: 'list',
      items: [
        '**Argo Rollouts** adds a `Rollout` resource that you use instead of a Deployment. It uses the same Pod template, adds canary and blue-green strategies, and queries a metrics provider to decide whether to promote or abort.',
        '**Flagger**, part of the Flux family, keeps your Deployment and manages canary, A/B and blue-green releases around it. It shifts traffic through a service mesh or an ingress or gateway controller.',
      ],
    },
    {
      kind: 'text',
      text: 'Both fit GitOps: you still deploy by changing the tag in Git, and the progressive controller decides how fast the new version takes over. Start with plain rolling updates and good readiness probes. Add progressive delivery when you have reliable metrics to base decisions on.\n\n**An automated rollback is only as good as the signal behind it.**',
    },
  ],
  takeaways: [
    'CI builds, tests and pushes an image with a unique tag; delivery is the separate step of getting that tag into the cluster.',
    'Push-based delivery runs `kubectl` from CI, so CI holds cluster credentials and nothing corrects drift between deploys.',
    'GitOps keeps the desired state in Git and lets a controller in the cluster, such as Argo CD or Flux, pull and continuously reconcile it.',
    'A deploy is a merged commit to the config repo, usually a one-line image tag bump; a rollback is a revert.',
    'Self-heal reverts manual changes, so leave fields that other controllers own, like replicas under an HPA, out of Git.',
    'Never commit plain Secrets; use Sealed Secrets, SOPS or External Secrets Operator. Add canaries with Argo Rollouts or Flagger when you have good metrics.',
  ],
  explainIt:
    'Our CI pipeline builds and tests each commit, pushes an image with a unique tag, and then opens a pull request that bumps that tag in a separate config repo. Merging the pull request is the deployment: Argo CD, running inside the cluster, pulls the new commit, sees the live Deployment is out of sync, and applies it, which triggers a normal rolling update. Because the controller keeps comparing Git with the cluster, manual `kubectl` changes are detected and reverted, so Git stays the single source of truth. CI never holds cluster credentials, rollbacks are Git reverts, and secrets live in a secret manager referenced from Git rather than in Git itself.',
  references: [
    {
      title: 'OpenGitOps',
      url: 'https://opengitops.dev/',
      source: 'OpenGitOps (CNCF)',
      note: 'The four GitOps principles in their official wording. Short and vendor-neutral.',
    },
    {
      title: 'Automated Sync Policy',
      url: 'https://argo-cd.readthedocs.io/en/stable/user-guide/auto_sync/',
      source: 'Argo CD documentation',
      note: 'Exactly how automated sync, prune and self-heal behave, including the timing defaults. Intermediate.',
    },
    {
      title: 'Best Practices',
      url: 'https://argo-cd.readthedocs.io/en/stable/user-guide/best_practices/',
      source: 'Argo CD documentation',
      note: 'Why to separate config and source repos, and why to leave HPA-managed replicas out of Git.',
    },
    {
      title: 'Core Concepts',
      url: 'https://fluxcd.io/flux/concepts/',
      source: 'Flux documentation',
      note: 'Sources, reconciliation and Kustomizations as Flux defines them. Beginner to intermediate.',
    },
    {
      title: 'Argo Rollouts - Kubernetes Progressive Delivery Controller',
      url: 'https://argoproj.github.io/argo-rollouts/',
      source: 'Argo Project',
      note: 'What a Deployment cannot do during a release, and how canary analysis fills the gap.',
    },
  ],
});
