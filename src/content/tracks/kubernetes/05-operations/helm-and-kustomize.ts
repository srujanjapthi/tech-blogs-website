import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ------------------------------------------------------------------ */
/* Diagram 1: helm upgrade --install, upgrade and rollback              */
/* ------------------------------------------------------------------ */

const chartBox: DiagramNode = {
  id: 'chart',
  label: 'Chart',
  sublabel: './notes-api',
  kind: 'file',
  x: 95,
  y: 90,
  w: 150,
  info: 'A **chart**: a directory with `Chart.yaml` (name and versions), `values.yaml` (default settings) and `templates/` (manifests with placeholders). It can be packaged as a versioned `.tgz` and shared.',
};

const valuesBox: DiagramNode = {
  id: 'values',
  label: 'Values files',
  sublabel: 'per environment',
  kind: 'file',
  x: 95,
  y: 260,
  w: 150,
  info: 'Settings that fill the templates. The chart’s own `values.yaml` holds defaults; files passed with `-f` override them, and `--set` overrides those.',
};

const helmBox: DiagramNode = {
  id: 'helm',
  label: 'helm CLI',
  sublabel: 'renders + tracks',
  kind: 'worker',
  x: 310,
  y: 175,
  w: 160,
  info: 'The Helm command-line tool, running on Dev’s laptop or in a pipeline. It renders templates locally, then talks to the API server like kubectl does. There is no Helm server in the cluster.',
};

const helmApi: DiagramNode = {
  id: 'api',
  label: 'API server',
  kind: 'gateway',
  x: 520,
  y: 175,
  w: 130,
  info: 'The cluster’s API server. To it, Helm is just another client creating and updating objects, with the permissions of whoever runs Helm.',
};

const objectsBox: DiagramNode = {
  id: 'objects',
  label: 'Deployment',
  sublabel: '+ Service',
  kind: 'service',
  x: 705,
  y: 90,
  w: 150,
  info: 'The objects rendered from the chart: here a Deployment and a Service named `notes-api`. Helm labels each with `app.kubernetes.io/managed-by: Helm` and annotates it with the release name.',
};

const releaseBox: DiagramNode = {
  id: 'release',
  label: 'Release record',
  sublabel: 'Secret per revision',
  kind: 'storage',
  x: 705,
  y: 260,
  w: 170,
  info: 'Helm’s memory. For each revision of a release, Helm stores one Secret in the release’s namespace, named `sh.helm.release.v1.<release>.v<revision>`. It holds the chart, the values and the rendered manifest, compressed.',
};

/* ------------------------------------------------------------------ */
/* Diagram 2: Kustomize base and overlays                               */
/* ------------------------------------------------------------------ */

const baseBox: DiagramNode = {
  id: 'base',
  label: 'base/',
  sublabel: 'plain YAML',
  kind: 'file',
  x: 85,
  y: 200,
  w: 140,
  info: 'The **base**: ordinary, valid manifests plus a `kustomization.yaml` that lists them. It knows nothing about the overlays that use it.',
};

const stagingBox: DiagramNode = {
  id: 'staging',
  label: 'staging overlay',
  sublabel: 'overlays/staging',
  kind: 'file',
  x: 300,
  y: 90,
  w: 190,
  info: 'An **overlay** for staging: a `kustomization.yaml` that points at the base and changes only what differs, here the namespace and the image tag.',
};

const prodBox: DiagramNode = {
  id: 'prod',
  label: 'production overlay',
  sublabel: 'overlays/production',
  kind: 'file',
  x: 300,
  y: 310,
  w: 190,
  info: 'The overlay for production: namespace `notes`, an `env: production` label, a pinned image tag and a patch that sets 3 replicas.',
};

const buildBox: DiagramNode = {
  id: 'build',
  label: 'Build',
  sublabel: 'kubectl kustomize',
  kind: 'worker',
  x: 520,
  y: 200,
  w: 160,
  info: 'Kustomize, built into kubectl. It loads the base, applies the overlay’s changes in order, and prints plain YAML. Nothing is stored in the cluster about how the YAML was made.',
};

const kApi: DiagramNode = {
  id: 'kapi',
  label: 'API server',
  kind: 'gateway',
  x: 710,
  y: 200,
  w: 130,
  info: 'Receives the built manifests from `kubectl apply -k`, exactly as if you had written them by hand.',
};

/* ------------------------------------------------------------------ */
/* Files                                                                */
/* ------------------------------------------------------------------ */

const chartYaml = `apiVersion: v2              # chart format for Helm 3 and later
name: notes-api
description: Acme's notes API
type: application
version: 0.3.0              # the chart's own version
appVersion: "1.4.2"         # the app version it deploys by default`;

const valuesYaml = `replicaCount: 2

image:
  repository: registry.example.com/acme/notes-api
  tag: ""                   # empty: use the chart's appVersion

resources:
  requests:
    cpu: 100m
    memory: 128Mi
  limits:
    memory: 256Mi`;

const deploymentTpl = `apiVersion: apps/v1
kind: Deployment
metadata:
  name: {{ .Release.Name }}
  labels:
    app: {{ .Release.Name }}
spec:
  replicas: {{ .Values.replicaCount }}
  selector:
    matchLabels:
      app: {{ .Release.Name }}
  template:
    metadata:
      labels:
        app: {{ .Release.Name }}
    spec:
      containers:
        - name: notes-api
          image: "{{ .Values.image.repository }}:{{ .Values.image.tag | default .Chart.AppVersion }}"
          ports:
            - containerPort: 3000
          resources:
            {{- toYaml .Values.resources | nindent 12 }}`;

const valuesProd = `replicaCount: 3
resources:
  requests:
    cpu: 250m
    memory: 256Mi
  limits:
    memory: 512Mi`;

const helmTemplateOut = `$ helm template notes-api ./notes-api -f values-production.yaml
---
# Source: notes-api/templates/service.yaml
apiVersion: v1
kind: Service
metadata:
  name: notes-api
spec:
  selector:
    app: notes-api
  ports:
    - port: 80
      targetPort: 3000
---
# Source: notes-api/templates/deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: notes-api
  labels:
    app: notes-api
spec:
  replicas: 3
  selector:
    matchLabels:
      app: notes-api
  template:
    metadata:
      labels:
        app: notes-api
    spec:
      containers:
        - name: notes-api
          image: "registry.example.com/acme/notes-api:1.4.2"
          ports:
            - containerPort: 3000
          resources:
            limits:
              memory: 512Mi
            requests:
              cpu: 250m
              memory: 256Mi`;

const baseDeployment = `apiVersion: apps/v1
kind: Deployment
metadata:
  name: notes-api
spec:
  replicas: 1
  selector:
    matchLabels:
      app: notes-api
  template:
    metadata:
      labels:
        app: notes-api
    spec:
      containers:
        - name: notes-api
          image: registry.example.com/acme/notes-api:1.4.2
          ports:
            - containerPort: 3000
          resources:
            requests:
              cpu: 250m
              memory: 256Mi`;

const baseKustomization = `apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
resources:
  - deployment.yaml
  - service.yaml`;

const prodKustomization = `apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
namespace: notes
resources:
  - ../../base
labels:
  - pairs:
      env: production
images:
  - name: registry.example.com/acme/notes-api
    newTag: "1.4.2"
patches:
  - path: replicas.yaml`;

const stagingKustomization = `apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
namespace: notes-staging
resources:
  - ../../base
labels:
  - pairs:
      env: staging
images:
  - name: registry.example.com/acme/notes-api
    newTag: "1.5.0"`;

const replicasPatch = `apiVersion: apps/v1
kind: Deployment
metadata:
  name: notes-api
spec:
  replicas: 3`;

const kustomizeOut = `$ kubectl kustomize overlays/production
apiVersion: v1
kind: Service
metadata:
  labels:
    env: production
  name: notes-api
  namespace: notes
spec:
  ports:
  - port: 80
    targetPort: 3000
  selector:
    app: notes-api
---
apiVersion: apps/v1
kind: Deployment
metadata:
  labels:
    env: production
  name: notes-api
  namespace: notes
spec:
  replicas: 3
  selector:
    matchLabels:
      app: notes-api
  template:
    metadata:
      labels:
        app: notes-api
    spec:
      containers:
      - image: registry.example.com/acme/notes-api:1.4.2
        name: notes-api
        ports:
        - containerPort: 3000
        resources:
          requests:
            cpu: 250m
            memory: 256Mi`;

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Thursday evening. Neha, a notes developer, finds a readiness probe in staging that gives up too early. She fixes it in the staging copy of the Deployment, the Pods turn Ready, and she goes home. Two weeks later the same release reaches production, and its Pods fail the very same probe. Production has its own copy of that file, and nobody fixed it there.\n\nAcme runs notes in two places: `notes-staging` for testing and `notes` for production. The manifests are nearly the same. Staging runs one replica of the newest image; production runs three replicas of the released one, with more memory. Copying the YAML folder and editing the copy worked for a week. Then the copies drifted: a fix in one, a new setting in the other, an image tag to change in several files. Now nobody is sure which differences are on purpose.\n\nTwo tools solve this in opposite ways. **Helm** fills templates with values. **Kustomize** takes plain YAML and patches it.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'One sweet shop, two ways to vary a recipe',
      text: 'A sweet shop keeps one master recipe card for its laddoos. For Diwali, it clips a small note to the card: "double the batch, add saffron". The card itself never changes. That’s Kustomize: one complete original, plus a short list of changes for each occasion.\n\nThe same shop sells a packaged gulab jamun mix. The box prints the steps with blanks for the amounts: "___ ml of milk for ___ pieces". Each buyer fills in their own numbers. That’s Helm: a template with blanks, and values that fill them.',
    },
    {
      kind: 'table',
      caption: 'Each part of the sweet shop has a partner in the two tools.',
      columns: ['In the sweet shop', 'In Kubernetes'],
      rows: [
        ['The packaged mix: printed steps with blanks', 'A Helm chart: templates with placeholders'],
        ['The amounts suggested on the box', 'The chart’s own `values.yaml`'],
        ['The amounts you write in for your batch', 'Your values: `-f` files and `--set`'],
        ['The master recipe card', 'A Kustomize base: complete, plain YAML'],
        ['The Diwali note clipped to the card', 'An overlay: only the changes for one environment'],
      ],
    },
    {
      kind: 'terms',
      items: [
        { term: 'Chart', meaning: 'A Helm package: templates for a set of Kubernetes objects, default values, and metadata such as a version.' },
        { term: 'Values', meaning: 'The settings that fill a chart’s templates, such as the replica count or image tag.' },
        { term: 'Release', meaning: 'One installation of a chart in a cluster, with a name. Installing the same chart twice creates two releases.' },
        { term: 'Revision', meaning: 'A numbered version of a release. Every install, upgrade and rollback creates the next one.' },
        { term: 'Kustomization', meaning: 'A `kustomization.yaml` file that lists manifests and the changes to make to them.' },
        { term: 'Base and overlay', meaning: 'A base is a reusable set of manifests. An overlay points at a base and adds changes for one environment.' },
      ],
    },
    { kind: 'heading', text: 'Helm: templates plus values' },
    {
      kind: 'text',
      text: 'Let’s open the box. A chart is a directory with three parts: `Chart.yaml` describes the chart, `values.yaml` holds the default settings, and `templates/` holds manifests with blanks in them. The blanks use the Go template language and sit between `{{` and `}}`.',
    },
    {
      kind: 'code',
      language: 'text',
      caption: 'The notes-api chart.',
      code: `notes-api/
  Chart.yaml            # name, chart version, app version
  values.yaml           # default values
  templates/
    deployment.yaml
    service.yaml
values-staging.yaml     # kept next to the chart, one per environment
values-production.yaml`,
    },
    {
      kind: 'text',
      text: 'First, the label on the box. Notice that it carries two versions.',
    },
    { kind: 'code', language: 'yaml', caption: 'notes-api/Chart.yaml', code: chartYaml },
    {
      kind: 'text',
      text: '`version` belongs to the chart and goes up whenever the chart changes. `appVersion` names the notes-api version this chart deploys by default. Next, the suggested amounts.',
    },
    { kind: 'code', language: 'yaml', caption: 'notes-api/values.yaml', code: valuesYaml },
    {
      kind: 'text',
      text: 'An empty `tag` doesn’t mean "no tag". The template decides what an empty tag means, and here’s the template.',
    },
    {
      kind: 'code',
      language: 'yaml',
      caption: 'notes-api/templates/deployment.yaml. The image tag falls back to the chart’s appVersion when the value is empty. The Service template is plain YAML with `{{ .Release.Name }}` as its name and selector.',
      code: deploymentTpl,
    },
    {
      kind: 'text',
      text: 'Every `{{ }}` is a blank. `.Release.Name` is the name you give the release at install time, here `notes-api`. `.Values` reads the merged values, and `.Chart` reads `Chart.yaml`. On the image line, `default` supplies a fallback: if the tag is empty, use `.Chart.AppVersion`. The last line takes the whole `resources` map from the values, and `nindent 12` starts a new line and indents it 12 spaces, so it lands inside the container.\n\nProduction’s own amounts go in a small file of its own.',
    },
    { kind: 'code', language: 'yaml', caption: 'values-production.yaml: only what differs from the defaults.', code: valuesProd },
    {
      kind: 'text',
      text: 'Values merge from least to most specific. The chart’s `values.yaml` comes first, then each file passed with `-f` (the rightmost wins), then `--set` on the command line. Maps merge key by key, so `values-production.yaml` changes the CPU request without repeating the image settings.\n\nTo see the result without touching the cluster, render it locally with `helm template`. Each document starts with a comment naming the template it came from.',
    },
    {
      kind: 'code',
      language: 'yaml',
      caption: 'Rendering the production values. `toYaml` writes keys in alphabetical order, so `limits` comes before `requests`.',
      code: helmTemplateOut,
    },
    {
      kind: 'text',
      text: '**What just happened.** Every blank got a value. The 3 replicas and the larger resources came from the production file. The tag was empty, so the image fell back to `appVersion` and became `1.4.2`. Nothing reached the cluster: it’s a taste of the batch before anything is served.',
    },
    { kind: 'heading', text: 'Helm remembers: releases and revisions' },
    {
      kind: 'text',
      text: 'Rendering is only half of Helm. The other half is memory. Helm records what it installed, revision by revision, inside the cluster, and that record is what makes upgrades and rollbacks possible. Let’s follow notes-api through an install, an upgrade to 1.5.0, and a rollback.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'helm install, upgrade and rollback',
        width: 800,
        height: 340,
        nodes: [chartBox, valuesBox, helmBox, helmApi, objectsBox, releaseBox],
        edges: [
          { id: 'c-h', from: 'chart', to: 'helm' },
          { id: 'v-h', from: 'values', to: 'helm' },
          { id: 'h-a', from: 'helm', to: 'api' },
          { id: 'a-o', from: 'api', to: 'objects' },
          { id: 'a-r', from: 'api', to: 'release' },
        ],
        groups: [{ id: 'ns', label: 'namespace notes', x: 600, y: 30, w: 195, h: 295 }],
        steps: [
          {
            title: 'Load the chart and the values',
            caption: 'Dev runs `helm upgrade --install`. With `--install`, Helm installs the release if it doesn’t exist yet and upgrades it otherwise, so the same command works every time.',
            focus: ['chart', 'values', 'helm'],
            activeEdges: ['c-h', 'v-h'],
            packets: [
              { path: ['chart', 'helm'], label: 'templates', tone: 'data' },
              { path: ['values', 'helm'], label: 'values', tone: 'data' },
            ],
            inspect: [{ label: 'Command', content: '$ helm upgrade --install notes-api ./notes-api \\\n    --namespace notes -f values-production.yaml' }],
          },
          {
            title: 'Merge the values',
            caption: 'Defaults from `values.yaml` first, then `values-production.yaml` on top. The tag is still empty, so the template will use the chart’s `appVersion`, 1.4.2.',
            focus: ['helm'],
            nodeState: { helm: { tone: 'busy', badge: 'merging' } },
            inspect: [{ label: 'Merged values', content: 'replicaCount: 3                    # production file\nimage:\n  repository: registry.example.com/acme/notes-api\n  tag: ""                          # default\nresources:\n  requests: { cpu: 250m, memory: 256Mi }   # production\n  limits: { memory: 512Mi }                # production', language: 'yaml' }],
          },
          {
            title: 'Render the templates',
            caption: 'Helm fills every blank and sorts the resulting objects into a safe install order: the Service before the Deployment. This rendered text is the release’s **manifest**.',
            focus: ['helm'],
            nodeState: { helm: { tone: 'busy', badge: 'rendering' } },
            inspect: [{ label: 'Rendered (excerpt)', content: '---\n# Source: notes-api/templates/deployment.yaml\napiVersion: apps/v1\nkind: Deployment\nmetadata:\n  name: notes-api\nspec:\n  replicas: 3\n  …\n          image: "registry.example.com/acme/notes-api:1.4.2"', language: 'yaml' }],
          },
          {
            title: 'Record revision 1, then create objects',
            caption: 'Before creating anything, Helm stores a release record for revision 1 with status `pending-install`. Then it creates the Deployment and Service, adding a `managed-by: Helm` label and release annotations to each.',
            focus: ['helm', 'api', 'release', 'objects'],
            activeEdges: ['h-a', 'a-r', 'a-o'],
            nodeState: { release: { tone: 'busy', badge: 'v1 pending' } },
            packets: [
              { path: ['helm', 'api', 'release'], label: 'record v1', tone: 'data' },
              { path: ['helm', 'api', 'objects'], label: 'create', delay: 2 },
            ],
            inspect: [{ label: 'Added to each object', content: 'metadata:\n  labels:\n    app.kubernetes.io/managed-by: Helm\n  annotations:\n    meta.helm.sh/release-name: notes-api\n    meta.helm.sh/release-namespace: notes', language: 'yaml' }],
          },
          {
            title: 'Mark it deployed',
            caption: 'Once the API server has accepted the objects, Helm updates the record to `deployed`. By default it doesn’t wait for Pods to become ready. Pass `--wait` for that.',
            focus: ['helm', 'api', 'release', 'objects'],
            activeEdges: ['h-a', 'a-r', 'a-o'],
            nodeState: { release: { tone: 'ok', badge: 'v1 deployed' }, objects: { tone: 'ok' } },
            packets: [
              { path: ['objects', 'api', 'helm'], label: '201 Created', tone: 'response' },
              { path: ['helm', 'api', 'release'], label: 'deployed', tone: 'data', delay: 2 },
            ],
            inspect: [{ label: 'helm output', content: 'Release "notes-api" does not exist. Installing it now.\nNAME: notes-api\nLAST DEPLOYED: Mon Nov 30 10:12:44 2026\nNAMESPACE: notes\nSTATUS: deployed\nREVISION: 1\nDESCRIPTION: Install complete\nTEST SUITE: None', language: 'text' }],
          },
          {
            title: 'Upgrade to 1.5.0',
            caption: 'The team releases chart 0.4.0 with `appVersion: "1.5.0"`. Helm renders again and compares the result with revision 1’s stored manifest. Only the image changed, so only the Deployment is updated, which starts a rolling update.',
            focus: ['chart', 'helm', 'api', 'objects'],
            activeEdges: ['c-h', 'h-a', 'a-o'],
            nodeState: { objects: { tone: 'busy', badge: 'rolling out' } },
            packets: [
              { path: ['chart', 'helm'], label: 'chart 0.4.0', tone: 'data' },
              { path: ['helm', 'api', 'objects'], label: 'update image', delay: 1 },
            ],
            inspect: [{ label: 'What changed', content: '  kind: Deployment, name: notes-api\n-   image: "registry.example.com/acme/notes-api:1.4.2"\n+   image: "registry.example.com/acme/notes-api:1.5.0"\n\n  Service notes-api: unchanged', language: 'text' }],
          },
          {
            title: 'Revision 2 is recorded',
            caption: 'The API server accepts the update. Helm stores a second Secret for revision 2 and marks revision 1 `superseded`. It keeps up to 10 revisions per release by default, so you can always see what ran before.',
            focus: ['helm', 'api', 'release', 'objects'],
            activeEdges: ['h-a', 'a-r', 'a-o'],
            nodeState: { release: { tone: 'ok', badge: 'v2 deployed' }, objects: { tone: 'busy', badge: 'rolling out' } },
            packets: [
              { path: ['objects', 'api', 'helm'], label: '200 OK', tone: 'response' },
              { path: ['helm', 'api', 'release'], label: 'record v2', tone: 'data', delay: 2 },
            ],
            inspect: [{ label: 'Release Secrets (AGE trimmed)', content: '$ kubectl get secrets -n notes -l owner=helm\nNAME                              TYPE                 DATA\nsh.helm.release.v1.notes-api.v1   helm.sh/release.v1   1\nsh.helm.release.v1.notes-api.v2   helm.sh/release.v1   1', language: 'text' }],
          },
          {
            title: 'Version 1.5.0 is broken: roll back',
            caption: 'The new Pods crash with `NOTES_EXPORT_BUCKET is not set`, the same missing variable Dev found while [debugging](lesson:debugging-and-observability). Dev runs `helm rollback notes-api 1`. Helm reads revision 1’s record, which holds the exact manifest that worked.',
            focus: ['release', 'api', 'helm'],
            activeEdges: ['a-r', 'h-a'],
            nodeState: { objects: { tone: 'error', badge: 'CrashLoopBackOff' } },
            packets: [{ path: ['release', 'api', 'helm'], label: 'read v1', tone: 'data' }],
            inspect: [{ label: 'Command', content: '$ helm rollback notes-api 1 -n notes\nRollback was a success! Happy Helming!' }],
          },
          {
            title: 'Apply revision 1 again, as revision 3',
            caption: 'Helm applies revision 1’s manifest, so the Deployment goes back to 1.4.2. A rollback doesn’t erase history. It creates revision 3, a copy of revision 1, and keeps revision 2 for the record.',
            focus: ['helm', 'api', 'objects', 'release'],
            activeEdges: ['h-a', 'a-o', 'a-r'],
            nodeState: { objects: { tone: 'ok', badge: '1.4.2' }, release: { tone: 'ok', badge: 'v3 deployed' } },
            packets: [
              { path: ['helm', 'api', 'objects'], label: 'image 1.4.2' },
              { path: ['objects', 'api', 'helm'], label: '200 OK', tone: 'response', delay: 2 },
              { path: ['helm', 'api', 'release'], label: 'record v3', tone: 'data', delay: 4 },
            ],
            inspect: [{ label: 'helm history (columns trimmed)', content: '$ helm history notes-api -n notes\nREVISION  STATUS      CHART            DESCRIPTION\n1         superseded  notes-api-0.3.0  Install complete\n2         superseded  notes-api-0.4.0  Upgrade complete\n3         deployed    notes-api-0.3.0  Rollback to 1', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Release records can hold secrets',
      text: 'The release Secret contains the values you passed, compressed and base64-encoded. If you put a database password in a values file or `--set`, anyone who can read Secrets in that namespace can read it, for every revision. Prefer charts that reference an existing Kubernetes Secret by name, and keep the password itself out of Helm.',
    },
    {
      kind: 'list',
      items: [
        '**Third-party software is Helm’s home ground.** Databases, monitoring stacks and ingress controllers ship as charts. Artifact Hub lists public ones, and many are installed straight from an OCI registry: `helm install my-podinfo oci://ghcr.io/stefanprodan/charts/podinfo --version 6.11.2`.',
        '**Look before you install.** `helm template` renders locally, `helm lint` checks a chart, and `helm get manifest notes-api` shows what a release actually applied.',
        '**Helm deletes what you remove.** Because it remembers the previous manifest, an upgrade deletes objects that are no longer in the chart.',
        '**Helm 4 is the current major version.** It uses server-side apply by default for new releases. `--rollback-on-failure` rolls an upgrade back automatically if it fails.',
      ],
    },
    {
      kind: 'think',
      question: 'After the rollback, `helm history` shows revisions 1, 2 and 3. Why does Helm create revision 3 instead of simply deleting revision 2 and making revision 1 current again?',
      answer: 'Because the history should describe what actually happened in the cluster, in order. Version 1.5.0 really did run for a while, and someone may need to know that later, for example when reading logs from that period. Revision 3 records that a rollback happened, when, and to what. It also keeps the numbering simple: the newest revision is always the one that’s deployed. And if the problem turns out to be elsewhere, revision 2 is still there to roll forward to.',
    },
    {
      kind: 'text',
      text: '**Helm remembers every batch it made, so going back is one command.**',
    },
    { kind: 'heading', text: 'Kustomize: a base plus overlays' },
    {
      kind: 'text',
      text: 'Now the master recipe card. Kustomize has no templates and no blanks. Every file is a complete, valid manifest that you could apply as it is. Differences between environments are written as changes to those files.\n\nKustomize is built into kubectl. `kubectl kustomize <dir>` prints the result, and `kubectl apply -k <dir>` applies it. The directory must contain a `kustomization.yaml`.',
    },
    {
      kind: 'code',
      language: 'text',
      caption: 'The notes-api folder in Acme’s `notes-config` Git repository. The commands below run inside `apps/notes-api/`.',
      code: `apps/notes-api/
  base/
    kustomization.yaml
    deployment.yaml
    service.yaml
  overlays/
    staging/
      kustomization.yaml
    production/
      kustomization.yaml
      replicas.yaml`,
    },
    {
      kind: 'code',
      language: 'yaml',
      caption: 'base/deployment.yaml: an ordinary manifest. We keep it short so the differences stand out; the real file also sets the probes and the securityContext that the restricted `notes` namespace requires, as in the [project](lesson:project-deploy-a-web-app). base/service.yaml is the usual `notes-api` Service on port 80 with `targetPort: 3000`.',
      code: baseDeployment,
    },
    {
      kind: 'code',
      language: 'yaml',
      caption: 'overlays/production/kustomization.yaml. `namespace` and `labels` apply to every object; `images` changes the tag in every container that uses that image; `patches` merges replicas.yaml into the matching Deployment.',
      code: prodKustomization,
    },
    {
      kind: 'text',
      text: 'That’s the whole Diwali note: a namespace, a label, an image tag and one patch. Not a single line of the Deployment is repeated. Here’s how Kustomize turns the card and the note into YAML.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Building the production overlay',
        width: 800,
        height: 400,
        nodes: [baseBox, stagingBox, prodBox, buildBox, kApi],
        edges: [
          { id: 'b-s', from: 'base', to: 'staging' },
          { id: 'b-p', from: 'base', to: 'prod' },
          { id: 's-b', from: 'staging', to: 'build' },
          { id: 'p-b', from: 'prod', to: 'build' },
          { id: 'bu-a', from: 'build', to: 'kapi' },
        ],
        steps: [
          {
            title: 'The base: plain manifests',
            caption: 'The base lists two ordinary files. `kubectl apply -k base` would work on its own: one replica of 1.4.2 in your current namespace.',
            focus: ['base'],
            inspect: [{ label: 'base/kustomization.yaml', content: baseKustomization, language: 'yaml' }],
          },
          {
            title: 'The production overlay',
            caption: 'The overlay names the base as a resource and lists only what’s different for production. It never repeats the Deployment.',
            focus: ['prod'],
            inspect: [{ label: 'overlays/production/…', content: prodKustomization, language: 'yaml' }],
          },
          {
            title: 'Build the base first',
            caption: 'Dev runs `kubectl kustomize overlays/production`. Kustomize follows `../../base`, builds that kustomization into a list of objects, and hands the list to the overlay.',
            focus: ['base', 'prod'],
            activeEdges: ['b-p'],
            packets: [{ path: ['base', 'prod'], label: '2 objects', tone: 'data' }],
          },
          {
            title: 'Apply the transformations',
            caption: 'The overlay’s fields run over every object: set the namespace, add the label, set the image tag. These are edits to structured data, not search-and-replace on text.',
            focus: ['prod', 'build'],
            activeEdges: ['p-b'],
            nodeState: { build: { tone: 'busy', badge: 'transforming' } },
            packets: [{ path: ['prod', 'build'], label: 'objects + edits', tone: 'data' }],
            inspect: [{ label: 'Changes to the Deployment', content: '+ metadata.namespace: notes\n+ metadata.labels.env: production\n  image: registry.example.com/acme/notes-api:1.4.2\n         (tag set by images: "1.4.2")', language: 'text' }],
          },
          {
            title: 'Merge the patch',
            caption: 'replicas.yaml names the Deployment by kind and name and contains only the field to change. Kustomize merges it in, like a strategic merge patch with `kubectl patch`.',
            focus: ['build'],
            nodeState: { build: { tone: 'busy', badge: 'patching' } },
            inspect: [{ label: 'production/replicas.yaml', content: replicasPatch, language: 'yaml' }],
          },
          {
            title: 'Plain YAML comes out',
            caption: 'The output is ordinary YAML, sorted with the Service before the Deployment and with keys in alphabetical order. You can review it, diff it or store it.',
            focus: ['build'],
            nodeState: { build: { tone: 'ok', badge: 'built' } },
            inspect: [{ label: 'kubectl kustomize (excerpt)', content: '---\napiVersion: apps/v1\nkind: Deployment\nmetadata:\n  labels:\n    env: production\n  name: notes-api\n  namespace: notes\nspec:\n  replicas: 3\n  …\n      containers:\n      - image: registry.example.com/acme/notes-api:1.4.2', language: 'yaml' }],
          },
          {
            title: 'Apply it',
            caption: '`kubectl apply -k` builds and applies in one step. The API server sees normal objects. Kustomize keeps no record in the cluster: your Git history is the only history.',
            focus: ['build', 'kapi'],
            activeEdges: ['bu-a'],
            nodeState: { kapi: { tone: 'ok', badge: 'applied' } },
            packets: [
              { path: ['build', 'kapi'], label: 'apply' },
              { path: ['kapi', 'build'], label: 'created', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Command', content: '$ kubectl apply -k overlays/production\nservice/notes-api created\ndeployment.apps/notes-api created' }],
          },
          {
            title: 'Staging builds from the same base',
            caption: 'The staging overlay uses the same base with a different namespace and the newer tag, and keeps the base’s single replica. Neha’s probe fix now goes in the base, once, and both environments get it.',
            focus: ['base', 'staging', 'build'],
            activeEdges: ['b-s', 's-b'],
            packets: [
              { path: ['base', 'staging'], label: '2 objects', tone: 'data' },
              { path: ['staging', 'build'], label: 'objects + edits', tone: 'data', delay: 1 },
            ],
            inspect: [{ label: 'overlays/staging/…', content: stagingKustomization, language: 'yaml' }],
          },
        ],
      },
    },
    {
      kind: 'code',
      language: 'yaml',
      caption: 'The complete output for production. Compare it with the base: the namespace, the label and the replica count are the only differences. The overlay pins the tag, but to the same `1.4.2`.',
      code: kustomizeOut,
    },
    {
      kind: 'text',
      text: 'Kustomize can also generate objects. A `configMapGenerator` builds a ConfigMap from files or literals and adds a hash of the contents to its name, such as `notes-config-8mbdf7882g`. It also updates every reference to that ConfigMap in your Deployments to use the new name.\n\nOne thing Kustomize doesn’t do is delete. If you remove `service.yaml` from the base, `kubectl apply -k` simply stops sending it, and the old Service stays in the cluster until someone deletes it.',
    },
    {
      kind: 'think',
      question: 'Why does Kustomize add a content hash to the names of generated ConfigMaps, instead of keeping the name `notes-config`?',
      answer: 'Environment variables from a ConfigMap are read only when a container starts, so editing a ConfigMap in place doesn’t reach running Pods. With a hash, changed contents produce a new name. Kustomize rewrites the Deployment’s reference to that new name, which changes the Pod template, which starts a rolling update. New Pods get the new config, and old Pods keep the old ConfigMap until they’re replaced. Rolling back the Deployment brings back the old name, and with it the old config.',
    },
    { kind: 'heading', text: 'Helm or Kustomize?' },
    {
      kind: 'table',
      columns: ['', 'Helm', 'Kustomize'],
      rows: [
        ['How it works', 'Templates filled in with values', 'Plain YAML, changed by overlays and patches'],
        ['What is in Git', 'Templates and values files', 'Ordinary manifests and small overlay files'],
        ['To learn', 'Go templates, functions, chart layout', 'A handful of fields; no template language'],
        ['Sharing', 'Versioned charts in repositories and OCI registries; a large public catalog', 'Bases as directories or Git URLs; no package format'],
        ['History and rollback', 'Revisions stored in the cluster; `helm rollback`', 'None in the cluster; revert in Git and apply again'],
        ['Removed objects', 'Deleted on upgrade', 'Left behind unless deleted separately'],
        ['Tooling', 'A separate CLI', 'Built into kubectl'],
        ['Typical use', 'Installing third-party software; publishing your app for others', 'Your own apps across a few environments'],
      ],
    },
    {
      kind: 'text',
      text: 'Many teams use both: Helm for software they install from others, Kustomize for their own services. Some render a third-party chart with `helm template` and keep the output as a Kustomize base they can patch. Either way, the result is plain manifests in Git, and [GitOps and continuous delivery](lesson:gitops-and-delivery) takes the next step: a controller in the cluster applies them for you.\n\n**Helm fills in blanks. Kustomize edits a complete original. Both end in plain YAML.**',
    },
  ],
  takeaways: [
    'Copying YAML per environment leads to drift. Helm and Kustomize keep one source and describe only the differences.',
    '**Helm** renders a chart’s templates with merged values: `values.yaml`, then `-f` files, then `--set`. `helm template` shows the result without touching the cluster.',
    'A Helm **release** is tracked in the cluster, one Secret per revision. Every install, upgrade and rollback adds a revision, and `helm rollback` re-applies a stored manifest.',
    '**Kustomize** has no templates: an overlay points at a base of plain manifests and sets the namespace, labels, image tags and patches. Use `kubectl kustomize` to preview and `kubectl apply -k` to apply.',
    'Helm suits packaged, shareable software; Kustomize suits your own apps across environments. Many teams use both.',
  ],
  explainIt:
    'Running the same app in several environments by copying YAML leads to drift, so we keep one source. With Helm, a chart holds templates and default values; each environment has a small values file, and Helm renders the manifests and applies them as a release. Helm stores every revision as a Secret in the namespace, so helm rollback can re-apply the last good manifest, and it shows the history of what ran. With Kustomize, a base holds plain manifests and an overlay per environment sets the namespace, labels, image tag and small patches, with no template language; kubectl apply -k builds and applies it, and Git is the history. We use Helm for third-party software and Kustomize for our own services.',
  references: [
    {
      title: 'Using Helm',
      url: 'https://helm.sh/docs/intro/using_helm/',
      source: 'Helm documentation',
      note: 'Installing, customizing with values, upgrading and rolling back releases, with real command output.',
    },
    {
      title: 'Charts',
      url: 'https://helm.sh/docs/topics/charts/',
      source: 'Helm documentation',
      note: 'The chart format: directory layout, Chart.yaml fields, versions and dependencies.',
    },
    {
      title: 'Declarative Management of Kubernetes Objects Using Kustomize',
      url: 'https://kubernetes.io/docs/tasks/manage-kubernetes-objects/kustomization/',
      source: 'Kubernetes documentation',
      note: 'Generators, cross-cutting fields, patches, images, and bases and overlays, each with its output.',
    },
    {
      title: 'The Kustomization File',
      url: 'https://kubectl.docs.kubernetes.io/references/kustomize/kustomization/',
      source: 'Kustomize reference (kubectl.docs.kubernetes.io)',
      note: 'Every field a kustomization.yaml can contain. Reference material.',
    },
  ],
});
