import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ------------------------------------------------------------------ */
/* Shared nodes: a client Pod and the API server's three gates          */
/* ------------------------------------------------------------------ */

const runner: DiagramNode = {
  id: 'runner',
  label: 'ci-runner',
  sublabel: 'SA: deployer',
  kind: 'container',
  x: 75,
  y: 160,
  w: 130,
  info: 'A Pod in the `notes` namespace that runs Acme’s deployment pipeline. It runs as the ServiceAccount `deployer`, so every API call it makes carries that identity.',
};

const authn: DiagramNode = {
  id: 'authn',
  label: 'Authenticate',
  sublabel: 'who is it?',
  kind: 'auth',
  x: 255,
  y: 160,
  w: 140,
  info: '**Authentication**, the first gate inside the API server: reception. It turns the credential on the request (a certificate or a token) into a username and a list of groups. A request it can’t identify is rejected with `401 Unauthorized`.',
};

const authz: DiagramNode = {
  id: 'authz',
  label: 'Authorize',
  sublabel: 'RBAC',
  kind: 'gateway',
  x: 445,
  y: 160,
  w: 130,
  info: '**Authorization**, the second gate: the card reader. It asks whether this user may do this verb on this resource in this namespace. With RBAC, the answer comes from Roles and bindings. A refusal is `403 Forbidden`.',
};

const admit: DiagramNode = {
  id: 'admit',
  label: 'Admission',
  sublabel: 'Pod Security',
  kind: 'service',
  x: 630,
  y: 160,
  w: 130,
  info: '**Admission control**, the third gate: the guard who checks what you carry in. Admission controllers read the object itself and can change it (mutating) or reject it (validating). They act on creates, updates, deletes and connects, never on plain reads. Pod Security admission is one of them.',
};

const etcd: DiagramNode = {
  id: 'etcd',
  label: 'etcd',
  sublabel: 'storage',
  kind: 'database',
  x: 630,
  y: 300,
  w: 110,
  info: 'The cluster’s key-value store. Only requests that pass every gate are read from or written to it, and only the API server talks to it.',
};

const rbac: DiagramNode = {
  id: 'rbac',
  label: 'RBAC rules',
  sublabel: 'Roles + bindings',
  kind: 'file',
  x: 445,
  y: 300,
  w: 170,
  info: 'Every Role, ClusterRole, RoleBinding and ClusterRoleBinding in the cluster. They’re ordinary API objects stored in etcd, and the RBAC authorizer keeps an up-to-date copy in memory so each check is fast.',
};

const pipelineEdges = [
  { id: 'r-an', from: 'runner', to: 'authn' },
  { id: 'an-az', from: 'authn', to: 'authz' },
  { id: 'az-ad', from: 'authz', to: 'admit' },
  { id: 'ad-et', from: 'admit', to: 'etcd' },
  { id: 'az-rb', from: 'authz', to: 'rbac' },
];

const apiGroup = { id: 'api', label: 'kube-apiserver', x: 170, y: 92, w: 540, h: 122 };

/* ------------------------------------------------------------------ */
/* Inspect panel content                                                */
/* ------------------------------------------------------------------ */

const tokenPanel = `$ ls /var/run/secrets/kubernetes.io/serviceaccount
ca.crt  namespace  token

token payload, decoded (trimmed):
{ "sub": "system:serviceaccount:notes:deployer",
  "iat": 1796036393,
  "exp": 1796040000,
  "kubernetes.io": {
    "namespace": "notes",
    "pod": { "name": "ci-runner-6b7d9c8f4-x2kqp" },
    "serviceaccount": { "name": "deployer" } } }`;

const roleBindingPanel = `kind: RoleBinding
metadata: { name: deployer, namespace: notes }
subjects:
- kind: ServiceAccount
  name: deployer
  namespace: notes
roleRef:
  kind: Role
  name: deployer`;

const rolePanel = `kind: Role
metadata: { name: deployer, namespace: notes }
rules:
- apiGroups: [""]
  resources: ["pods"]
  verbs: ["get", "list", "watch", "create", "delete"]
- apiGroups: ["apps"]
  resources: ["deployments"]
  verbs: ["get", "list", "watch", "patch", "update"]`;

const forbiddenPanel = `HTTP/1.1 403 Forbidden
Content-Type: application/json

{ "kind": "Status", "apiVersion": "v1",
  "status": "Failure",
  "message": "secrets is forbidden: User
    \\"system:serviceaccount:notes:deployer\\"
    cannot list resource \\"secrets\\" in API group \\"\\"
    in the namespace \\"notes\\"",
  "reason": "Forbidden",
  "code": 403 }`;

const privilegedPod = `apiVersion: v1
kind: Pod
metadata:
  name: debug-tools
  namespace: notes
spec:
  containers:
  - name: tools
    image: busybox:1.37
    command: ["sleep", "3600"]
    securityContext:
      privileged: true`;

const psaError = `$ kubectl apply -f debug-tools.yaml
Error from server (Forbidden): error when creating
"debug-tools.yaml": pods "debug-tools" is forbidden:
violates PodSecurity "restricted:latest":
privileged (container "tools" must not set
securityContext.privileged=true),
allowPrivilegeEscalation != false (container "tools"
must set securityContext.allowPrivilegeEscalation=false),
unrestricted capabilities (...), runAsNonRoot != true
(...), seccompProfile (...)`;

const fixedPod = `spec:
  securityContext:
    runAsNonRoot: true
    runAsUser: 1000
    seccompProfile:
      type: RuntimeDefault
  containers:
  - name: tools
    image: busybox:1.37
    command: ["sleep", "3600"]
    securityContext:
      allowPrivilegeEscalation: false
      capabilities:
        drop: ["ALL"]`;

const rbacManifest = `# The identity the pipeline Pod runs as
apiVersion: v1
kind: ServiceAccount
metadata:
  name: deployer
  namespace: notes
---
# What may be done, and where: only in namespace notes
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: deployer
  namespace: notes
rules:
  - apiGroups: [""]              # "" is the core API group
    resources: ["pods"]
    verbs: ["get", "list", "watch", "create", "delete"]
  - apiGroups: ["apps"]
    resources: ["deployments"]
    verbs: ["get", "list", "watch", "patch", "update"]
---
# Who gets it: the deployer ServiceAccount
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: deployer
  namespace: notes
subjects:
  - kind: ServiceAccount
    name: deployer
    namespace: notes
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: Role
  name: deployer
---
# The notes developers get the built-in "edit" ClusterRole,
# but only inside namespace notes
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: notes-developers-edit
  namespace: notes
subjects:
  - apiGroup: rbac.authorization.k8s.io
    kind: Group
    name: notes-developers       # a group from Acme's identity provider
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: ClusterRole
  name: edit`;

const namespaceManifest = `apiVersion: v1
kind: Namespace
metadata:
  name: notes
  labels:
    # Reject Pods that break the restricted standard
    pod-security.kubernetes.io/enforce: restricted
    pod-security.kubernetes.io/enforce-version: latest
    # Also warn the person applying, and record it in the audit log
    pod-security.kubernetes.io/warn: restricted
    pod-security.kubernetes.io/audit: restricted`;

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'It’s 7:10 on a Friday evening, and Dev’s phone buzzes: notes is down. The `notes-api` Deployment is gone. Twenty minutes earlier, Meera from the billing team ran a cleanup script to delete old test Deployments. Every app still lives together in the `default` namespace, and the script took `notes-api` along with the rest.\n\nMeera did nothing unusual. Acme’s cluster started with one app and one administrator, Dev, and everyone still shares the same admin kubeconfig. Now the billing team and a deployment pipeline use the cluster too, and any of them can delete anything. A bug in the pipeline could read every password in the cluster. And the logs can’t say who did what, because every request arrives as the same admin.\n\nKubernetes has three tools for this. **Namespaces** divide the cluster into named areas. **RBAC** decides who may do what in each area. **Pod Security admission** decides what kind of Pods may run there.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'An office building with access cards',
      text: 'Picture an office building shared by several teams, one floor each. A floor number tells people where to sit, but on its own it locks nothing.\n\nAt reception you show who you are. Your access card then opens only the doors your job needs. And whatever card you hold, the building rules still apply: the guard at the entrance stops anyone carrying a gas cylinder.',
    },
    {
      kind: 'table',
      caption: 'Every part of the building has a partner in the cluster.',
      columns: ['In the office building', 'In Kubernetes'],
      rows: [
        ['The building, shared by several teams', 'One cluster'],
        ['A floor', 'A namespace'],
        ['Showing your ID at reception', 'Authentication: who is asking?'],
        ['The list of doors a card opens', 'A Role: allowed verbs on resources'],
        ['Putting that list on someone’s card, for one floor', 'A RoleBinding'],
        ['The card reader at each door', 'Authorization with RBAC: may you do this?'],
        ['The guard who checks what you carry in', 'Admission, such as Pod Security: is this object allowed?'],
      ],
    },
    {
      kind: 'terms',
      items: [
        { term: 'Namespace', meaning: 'A named area inside one cluster. Object names must be unique within a namespace, and many policies attach to a namespace.' },
        { term: 'ServiceAccount', meaning: 'An identity for a program running in a Pod. It’s an API object that lives in a namespace.' },
        { term: 'Role / ClusterRole', meaning: 'A list of allowed actions, such as "list pods". A Role applies inside one namespace. A ClusterRole isn’t tied to a namespace.' },
        { term: 'RoleBinding / ClusterRoleBinding', meaning: 'Grants a role to users, groups or ServiceAccounts. A RoleBinding grants it inside its own namespace; a ClusterRoleBinding grants it cluster-wide.' },
        { term: 'RBAC', meaning: 'Role-based access control: permissions are written as roles and given to people and programs through bindings.' },
        { term: 'Pod Security admission', meaning: 'A built-in admission controller that rejects Pods breaking one of three standard security levels: privileged, baseline or restricted.' },
      ],
    },
    { kind: 'heading', text: 'Namespaces: dividing one cluster' },
    {
      kind: 'text',
      text: 'Start with the smallest problem. The notes team wants a Service called `api`. So does the billing team. A namespace is a scope for names, so both teams can have their own `api`, as long as each lives in its own namespace.\n\nA new cluster starts with four namespaces: `default`, `kube-system` for the cluster’s own components, `kube-public` and `kube-node-lease`. Most objects live in a namespace: Pods, Deployments, Services, ConfigMaps, Secrets, Roles. A few are **cluster-scoped** and belong to no namespace: Nodes, PersistentVolumes, StorageClasses and Namespaces themselves. `kubectl api-resources --namespaced=false` lists them.',
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'Create a namespace, list them, and make it the default for your current kubeconfig context so you can drop `-n notes`.',
      code: `$ kubectl create namespace notes
namespace/notes created
$ kubectl get namespaces
NAME              STATUS   AGE
default           Active   41d
kube-node-lease   Active   41d
kube-public       Active   41d
kube-system       Active   41d
notes             Active   5s
$ kubectl config set-context --current --namespace=notes
Context "acme-prod" modified.`,
    },
    {
      kind: 'text',
      text: 'The last command changed only Dev’s kubeconfig file, not the cluster: from now on, Dev’s `kubectl` commands go to `notes` unless they say otherwise. Handy, but it’s only a default. Meera’s script, running with the shared admin kubeconfig, could still reach into `notes` and delete things there.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'A namespace alone is not a wall',
      text: 'Creating a namespace doesn’t stop anything by itself. By default, a Pod can still reach Pods in every other namespace over the network, as you saw in [Network policies](lesson:network-policies). A user with cluster-wide permissions can still act in every namespace. A namespace becomes a boundary only when you attach rules to it: RBAC for API access, NetworkPolicies for traffic, ResourceQuotas for capacity, and Pod Security labels for what Pods may do. **A floor is not a locked door.**',
    },
    { kind: 'heading', text: 'Who is asking: users and ServiceAccounts' },
    {
      kind: 'text',
      text: 'Reception always asks the same first question: who are you? In [kubectl and your first Pod](lesson:kubectl-and-your-first-pod) you saw that every request passes three gates inside the API server: authentication, authorization and admission. Authentication is reception.\n\nKubernetes knows two kinds of callers. **Users** are people, but Kubernetes keeps no list of them: there is no User object. A person brings proof from outside, such as a client certificate or a token from the company’s identity provider, often through OpenID Connect. The API server reads the username and groups from that proof.\n\n**ServiceAccounts** are identities for programs, and the cluster does keep these. They’re real API objects in a namespace. Every namespace gets one called `default` automatically, and it has no permissions beyond basic API discovery.',
    },
    {
      kind: 'text',
      text: 'A Pod runs as one ServiceAccount, set by `spec.serviceAccountName`, or `default` if you leave it out. The kubelet asks the API server for a short-lived token for that ServiceAccount, using the TokenRequest API. It mounts the token into the Pod at `/var/run/secrets/kubernetes.io/serviceaccount/token`.\n\nThink of a visitor pass printed for one person, for today only. The token is **bound** to its Pod. It expires after about an hour by default, the kubelet replaces it before then, and it stops working when the Pod is deleted. Before Kubernetes 1.24, every ServiceAccount automatically got a token stored in a Secret that never expired: a pass with no date on it. Current versions no longer create those.\n\n**People bring their ID from outside. Programs get a pass from the cluster, and the pass expires.**',
    },
    { kind: 'heading', text: 'Following one request through the gates' },
    {
      kind: 'text',
      text: 'Here’s the setup. Acme’s pipeline runs in a Pod called `ci-runner`, as the ServiceAccount `deployer`. Dev gave `deployer` a Role that allows working with Pods and Deployments in `notes`, and nothing else. Let’s follow two of its requests: one its card opens, and one it doesn’t.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'A ServiceAccount’s requests through authentication and RBAC',
        width: 800,
        height: 380,
        nodes: [runner, authn, authz, admit, etcd, rbac],
        edges: [
          ...pipelineEdges.filter((edge) => edge.id !== 'az-ad' && edge.id !== 'ad-et'),
          { id: 'az-et', from: 'authz', to: 'etcd', hidden: true },
        ],
        groups: [apiGroup],
        steps: [
          {
            title: 'The token is already in the Pod',
            caption: 'When the kubelet started `ci-runner`, it mounted a projected volume with three files: the token, the cluster’s CA certificate and the namespace name. The token is a signed JWT (JSON Web Token): a short signed note that names the ServiceAccount and the Pod.',
            focus: ['runner'],
            nodeState: { runner: { tone: 'ok', badge: 'token mounted' } },
            inspect: [{ label: 'Inside the Pod', content: tokenPanel, language: 'text' }],
          },
          {
            title: 'The request carries the token',
            caption: 'The pipeline wants the list of Pods in `notes`. Its client library sends the token as a bearer token to `kubernetes.default.svc`, the API server’s address inside the cluster. "Bearer" means whoever holds the token is treated as its owner.',
            focus: ['runner', 'authn'],
            activeEdges: ['r-an'],
            packets: [{ path: ['runner', 'authn'], label: 'GET pods' }],
            inspect: [{ label: 'HTTP request', content: 'GET /api/v1/namespaces/notes/pods HTTP/1.1\nHost: kubernetes.default.svc\nAuthorization: Bearer eyJhbGciOiJSUzI1NiIsImtpZCI6…\nAccept: application/json' }],
          },
          {
            title: 'Authentication: who is this?',
            caption: 'Reception checks the pass. The API server verifies the token’s signature and expiry, and that the Pod it’s bound to still exists. Out comes a username and a list of groups. A missing or invalid token would end here with `401 Unauthorized`.',
            focus: ['authn'],
            nodeState: { authn: { tone: 'ok', badge: 'identified' } },
            inspect: [{ label: 'Authenticated as', content: 'username: system:serviceaccount:notes:deployer\ngroups:\n  - system:serviceaccounts\n  - system:serviceaccounts:notes\n  - system:authenticated', language: 'yaml' }],
          },
          {
            title: 'Authorization: may it do this?',
            caption: 'Now the card reader. The request is described as a few attributes: who, which verb, which resource, which namespace. An HTTP `GET` on a collection becomes the verb `list`. The answer is no unless something says yes.',
            focus: ['authn', 'authz'],
            activeEdges: ['an-az'],
            packets: [{ path: ['authn', 'authz'], label: 'list pods?' }],
            inspect: [{ label: 'Request attributes', content: 'user:       system:serviceaccount:notes:deployer\nverb:       list\nresource:   pods\napiGroup:   ""   (the core group)\nnamespace:  notes', language: 'text' }],
          },
          {
            title: 'RBAC finds a matching rule',
            caption: 'The RBAC authorizer looks for bindings in `notes` whose subjects include this ServiceAccount. RoleBinding `deployer` points to Role `deployer`, and its first rule allows `list` on `pods`. The door opens.',
            focus: ['authz', 'rbac'],
            activeEdges: ['az-rb'],
            nodeState: { rbac: { tone: 'ok', badge: 'rule matches' }, authz: { tone: 'ok', badge: 'allowed' } },
            packets: [{ path: ['authz', 'rbac'], label: 'find rules', tone: 'data' }],
            inspect: [
              { label: 'RoleBinding (trimmed)', content: roleBindingPanel, language: 'yaml' },
              { label: 'Role (trimmed)', content: rolePanel, language: 'yaml' },
            ],
          },
          {
            title: 'Reads skip admission',
            caption: 'Admission controllers act only on requests that create, change, delete or connect to objects. Looking carries nothing in, so a plain read goes straight to storage, and the API server fetches the Pods in `notes`.',
            show: ['az-et'],
            focus: ['authz', 'admit', 'etcd'],
            activeEdges: ['az-et'],
            nodeState: { admit: { badge: 'skipped: read' } },
            packets: [{ path: ['authz', 'etcd'], label: 'read pods', tone: 'data' }],
          },
          {
            title: '200 OK',
            caption: 'The pipeline gets its list of Pods in `notes`. It couldn’t see Pods in `billing`, though: the RoleBinding grants the Role only inside its own namespace, on its own floor.',
            focus: ['runner', 'authn', 'authz', 'etcd'],
            activeEdges: ['az-et', 'an-az', 'r-an'],
            nodeState: { runner: { tone: 'ok', badge: '200 OK' } },
            packets: [{ path: ['etcd', 'authz', 'authn', 'runner'], label: 'PodList', tone: 'response' }],
            inspect: [{ label: 'HTTP response (trimmed)', content: 'HTTP/1.1 200 OK\nContent-Type: application/json\n\n{ "kind": "PodList", "apiVersion": "v1",\n  "items": [\n    { "metadata": { "name": "notes-api-7c9d8f6b5d-2xkqp" } },\n    { "metadata": { "name": "notes-api-7c9d8f6b5d-9hm4t" } },\n    { "metadata": { "name": "notes-api-7c9d8f6b5d-tz7lw" } },\n    … ] }' }],
          },
          {
            title: 'Now it asks for Secrets',
            caption: 'A new pipeline step tries to list the Secrets in `notes`. Authentication succeeds exactly as before, because the identity is fine. The only question is whether this identity may do this.',
            focus: ['runner', 'authn', 'authz'],
            activeEdges: ['r-an', 'an-az'],
            packets: [{ path: ['runner', 'authn', 'authz'], label: 'GET secrets' }],
            inspect: [{ label: 'HTTP request', content: 'GET /api/v1/namespaces/notes/secrets HTTP/1.1\nHost: kubernetes.default.svc\nAuthorization: Bearer eyJhbGciOiJSUzI1NiIsImtpZCI6…' }],
          },
          {
            title: 'No rule allows it',
            caption: 'RBAC has no deny rules. It only allows. No role bound to `deployer` mentions `secrets`, so nothing says yes, and a request nobody allows is denied.',
            focus: ['authz', 'rbac'],
            activeEdges: ['az-rb'],
            nodeState: { rbac: { tone: 'warn', badge: 'no match' }, authz: { tone: 'error', badge: 'denied' } },
            packets: [{ path: ['authz', 'rbac'], label: 'find rules', tone: 'data' }],
            inspect: [{ label: 'Request attributes', content: 'user:       system:serviceaccount:notes:deployer\nverb:       list\nresource:   secrets\nnamespace:  notes\n\nRole deployer covers: pods, deployments\n-> no rule matches -> denied', language: 'text' }],
          },
          {
            title: '403 Forbidden',
            caption: 'The API server answers with a `Status` object that names who was refused, which verb, which resource and where. When a program reports a permissions error, read this message first.',
            focus: ['runner', 'authn', 'authz'],
            activeEdges: ['an-az', 'r-an'],
            nodeState: { runner: { tone: 'error', badge: '403' } },
            packets: [{ path: ['authz', 'authn', 'runner'], label: '403 Forbidden', tone: 'error' }],
            inspect: [{ label: 'HTTP response (wrapped)', content: forbiddenPanel, language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**A 401 means "who are you?" A 403 means "I know who you are, and the answer is no."**',
    },
    { kind: 'heading', text: 'Roles and bindings' },
    {
      kind: 'text',
      text: 'So what’s written on that card? An RBAC rule has three parts. **API groups** say which part of the API: `""` is the core group with Pods, Services and Secrets, and `apps` holds Deployments. **Resources** name the kind of object, in the plural form used in URLs, such as `pods`, or `pods/log` for a Pod’s logs. **Verbs** name the actions, such as `get`, `list` or `delete`.\n\nA role only describes permissions, like a list of doors with no name on it yet. A binding gives them to **subjects**: users, groups or ServiceAccounts. Here’s everything Dev applied for the pipeline, plus access for the notes developers.',
    },
    {
      kind: 'code',
      language: 'yaml',
      caption: 'rbac.yaml: a ServiceAccount, a Role, and two RoleBindings in namespace notes. Apply with `kubectl apply -f rbac.yaml`.',
      code: rbacManifest,
    },
    {
      kind: 'text',
      text: 'Read it from the top. The ServiceAccount is the pipeline’s identity. The Role has two rules: five verbs on Pods in the core group, and five on Deployments in `apps`. Notice what’s missing: no Secrets, no Services, and no `delete` on Deployments. The first RoleBinding gives that Role to `deployer`. The second gives the built-in `edit` ClusterRole to a whole group of people, `notes-developers`, but only on the `notes` floor.',
    },
    {
      kind: 'table',
      caption: 'How HTTP requests map to RBAC verbs.',
      columns: ['HTTP method', 'RBAC verb'],
      rows: [
        ['`GET` or `HEAD` on one object', '`get`'],
        ['`GET` on a collection', '`list`, or `watch` when it streams changes'],
        ['`POST`', '`create`'],
        ['`PUT`', '`update`'],
        ['`PATCH`', '`patch`'],
        ['`DELETE` on one object / on a collection', '`delete` / `deletecollection`'],
      ],
    },
    {
      kind: 'text',
      text: 'The four kinds combine in three useful ways. A **Role + RoleBinding** grants permissions in one namespace. A **ClusterRole + RoleBinding** defines a role once and grants it namespace by namespace, which is what `notes-developers-edit` does above. A **ClusterRole + ClusterRoleBinding** grants it in every namespace, and is the only way to grant access to cluster-scoped objects such as Nodes.\n\nOne catch: after you create a binding, you can’t change which role it points to (`roleRef`). To change it, delete the binding and create a new one.',
    },
    {
      kind: 'table',
      caption: 'Built-in ClusterRoles meant for people. They’re usually granted per namespace with a RoleBinding.',
      columns: ['ClusterRole', 'What it allows', 'Watch out for'],
      rows: [
        ['`view`', 'Read most objects in a namespace', 'Can’t read Secrets or Roles and bindings'],
        ['`edit`', 'Read and change most objects in a namespace', 'Can read Secrets and run Pods as any ServiceAccount there, so it can gain those ServiceAccounts’ access'],
        ['`admin`', 'Everything in `edit`, plus managing Roles and RoleBindings in the namespace', 'Can’t change the namespace itself or its ResourceQuota'],
        ['`cluster-admin`', 'Any action on any resource', 'With a ClusterRoleBinding, full control of the whole cluster'],
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Reading a Secret has three spellings',
      text: '`get`, `list` and `watch` all return the full objects. A rule that allows only `list` on `secrets` still reveals every Secret’s data in that namespace. Treat all three as "read". Be careful with wildcards too: `resources: ["*"]` also grants any resource added to the cluster later.',
    },
    {
      kind: 'think',
      question: 'Dev binds the `edit` ClusterRole to the group `notes-developers` with a RoleBinding in `notes`. Can a notes developer read the Secrets in the `billing` namespace? And in `notes`?',
      answer: 'Not in `billing`. A RoleBinding grants the ClusterRole’s permissions only inside the RoleBinding’s own namespace, so the grant covers `notes` and nothing else. In `notes`, yes: `edit` includes reading Secrets. If the developers shouldn’t see production passwords, give them `view` plus a small custom Role for what they actually change.',
    },
    {
      kind: 'text',
      text: '**A role is a list of doors. A binding decides whose card gets that list, and on which floor.**',
    },
    { kind: 'heading', text: 'Check instead of guessing: kubectl auth can-i' },
    {
      kind: 'text',
      text: 'Running the real command to see whether it breaks is a risky way to test a card. `kubectl auth can-i` asks the API server whether a request would be allowed, without making it. With `--as`, an administrator can ask on behalf of another user or a ServiceAccount. Using `--as` is itself a permission called impersonation, which cluster admins have and most users shouldn’t.',
    },
    {
      kind: 'code',
      language: 'bash',
      code: `$ kubectl auth can-i list pods -n notes \\
    --as=system:serviceaccount:notes:deployer
yes
$ kubectl auth can-i list secrets -n notes \\
    --as=system:serviceaccount:notes:deployer
no
$ kubectl auth can-i patch deployments -n billing \\
    --as=system:serviceaccount:notes:deployer
no`,
    },
    {
      kind: 'text',
      text: 'Three questions, and the answers match the Role exactly: Pods in `notes`, yes. Secrets, no. And on the `billing` floor, nothing at all.',
    },
    { kind: 'heading', text: 'Least privilege, in practice' },
    {
      kind: 'text',
      text: 'The rule behind all of this is **least privilege**: every card opens the doors its holder needs, and no more.',
    },
    {
      kind: 'list',
      items: [
        '**One ServiceAccount per app.** Permissions given to `default` reach every Pod in the namespace that doesn’t name its own ServiceAccount.',
        '**No token if the app never calls the API.** `notes-api` only serves HTTP, so its Pods set `automountServiceAccountToken: false` and carry no credential at all.',
        '**Bind groups, not individuals.** Give `edit` or `view` to a group from your identity provider. When someone changes teams, the identity provider changes, not the cluster.',
        '**Keep cluster-admin for emergencies.** Day-to-day work happens with namespace roles.',
        '**Treat "create Pods" as a big permission.** Anyone who can create Pods in a namespace can mount its Secrets and run as any of its ServiceAccounts. That’s why the pipeline’s Role matters, and why the next gate exists.',
      ],
    },
    { kind: 'heading', text: 'Pod Security: limiting what Pods may do' },
    {
      kind: 'text',
      text: 'RBAC is the card reader. It answers "may this identity create a Pod?" and never looks inside the Pod. But a Pod can ask for a lot: privileged mode, the node’s network, a directory from the node’s disk. A Pod like that can take over its node, as described in [Container security](lesson:docker/container-security). That’s the gas cylinder, and the card reader can’t see it.\n\nThe **Pod Security Standards** define three levels. The built-in **Pod Security admission** controller enforces them per namespace. You choose a level with a label on the namespace, and a mode that says what happens to a Pod that breaks it.',
    },
    {
      kind: 'table',
      columns: ['Level', 'What it blocks', 'Meant for'],
      rows: [
        ['`privileged`', 'Nothing. It’s the absence of restrictions.', 'System workloads run by trusted admins, such as network or storage agents'],
        ['`baseline`', 'Known privilege escalations: privileged containers, sharing the node’s network, process or IPC namespaces, `hostPath` volumes, host ports, and capabilities outside a safe default list', 'Ordinary apps, usually with no changes'],
        ['`restricted`', 'Everything in baseline, plus: must run as non-root, `allowPrivilegeEscalation: false`, drop `ALL` capabilities (only `NET_BIND_SERVICE` may be added back), a seccomp profile, and only some volume types', 'Security-critical apps and lower-trust users. Acme uses it for `notes`.'],
      ],
    },
    {
      kind: 'text',
      text: 'Two of those terms are new. `allowPrivilegeEscalation: false` stops a process from gaining more privileges than its parent, for example through a setuid program. It’s the Kubernetes form of Docker’s `no-new-privileges`. **Seccomp** is a Linux kernel filter that limits which system calls a process may make. Restricted requires the profile type `RuntimeDefault` or `Localhost`.',
    },
    {
      kind: 'table',
      caption: 'The three modes. A namespace can use any of them, even with different levels.',
      columns: ['Mode label', 'What happens to a violating Pod'],
      rows: [
        ['`pod-security.kubernetes.io/enforce`', 'Rejected'],
        ['`pod-security.kubernetes.io/warn`', 'Allowed, with a warning shown to the user'],
        ['`pod-security.kubernetes.io/audit`', 'Allowed, with an annotation added to the audit log entry'],
      ],
    },
    {
      kind: 'code',
      language: 'yaml',
      caption: 'The notes namespace, labeled to enforce the restricted level. `latest` means the newest version of the standard; you can pin a specific Kubernetes minor version, such as `v1.37`, instead.',
      code: namespaceManifest,
    },
    {
      kind: 'text',
      text: 'With all three modes set to `restricted`, a bad Pod is rejected, the person applying it sees why, and the audit log records it. Let’s watch the guard at work. Rohan, a notes developer, adds a pipeline step that starts a privileged debugging Pod.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Pod Security admission rejects a privileged Pod',
        width: 800,
        height: 380,
        nodes: [runner, authn, authz, admit, etcd, rbac],
        edges: pipelineEdges,
        groups: [apiGroup],
        steps: [
          {
            title: 'The namespace asks for restricted',
            caption: 'The `notes` namespace carries the label `pod-security.kubernetes.io/enforce: restricted`. The Pod Security admission controller reads it for every Pod request in that namespace.',
            focus: ['admit'],
            nodeState: { admit: { badge: 'restricted' } },
            inspect: [{ label: 'Namespace labels (trimmed)', content: '$ kubectl get namespace notes -o yaml\napiVersion: v1\nkind: Namespace\nmetadata:\n  labels:\n    kubernetes.io/metadata.name: notes\n    pod-security.kubernetes.io/audit: restricted\n    pod-security.kubernetes.io/enforce: restricted\n    pod-security.kubernetes.io/enforce-version: latest\n    pod-security.kubernetes.io/warn: restricted\n  name: notes', language: 'yaml' }],
          },
          {
            title: 'A Pod that asks for privileged mode',
            caption: 'Rohan’s new step creates a debugging Pod with `privileged: true`. A privileged container has nearly the same access to the node as a process running directly on it.',
            focus: ['runner', 'authn'],
            activeEdges: ['r-an'],
            packets: [{ path: ['runner', 'authn'], label: 'create pod' }],
            inspect: [{ label: 'debug-tools.yaml', content: privilegedPod }],
          },
          {
            title: 'Authentication passes',
            caption: 'The token identifies `system:serviceaccount:notes:deployer`, exactly as before. Reception waves the request on to authorization.',
            focus: ['authn', 'authz'],
            activeEdges: ['an-az'],
            nodeState: { authn: { tone: 'ok', badge: 'identified' } },
            packets: [{ path: ['authn', 'authz'], label: 'create pods?' }],
          },
          {
            title: 'RBAC allows it',
            caption: 'Role `deployer` allows `create` on `pods` in `notes`, so the card reader says yes. RBAC never looks inside the Pod. It can’t see `privileged: true`.',
            focus: ['authz', 'rbac'],
            activeEdges: ['az-rb'],
            nodeState: { rbac: { tone: 'ok', badge: 'rule matches' }, authz: { tone: 'ok', badge: 'allowed' } },
            packets: [{ path: ['authz', 'rbac'], label: 'find rules', tone: 'data' }],
            inspect: [{ label: 'The same check from a laptop', content: '$ kubectl auth can-i create pods -n notes \\\n    --as=system:serviceaccount:notes:deployer\nyes' }],
          },
          {
            title: 'Mutating admission runs first',
            caption: 'Admission has two phases. Mutating controllers run first and may change the object. The ServiceAccount controller fills in `serviceAccountName: default` and adds the token volume, because the Pod named no ServiceAccount.',
            focus: ['authz', 'admit'],
            activeEdges: ['az-ad'],
            nodeState: { admit: { tone: 'busy', badge: 'mutating' } },
            packets: [{ path: ['authz', 'admit'], label: 'Pod object' }],
            inspect: [{ label: 'Added by ServiceAccount plugin', content: 'spec:\n  serviceAccountName: default\n  volumes:\n  - name: kube-api-access-7wq2m\n    projected:\n      sources:\n      - serviceAccountToken:\n          expirationSeconds: 3607\n          path: token\n      …', language: 'yaml' }],
          },
          {
            title: 'Pod Security checks the spec',
            caption: 'Validating controllers run second, and they can only accept or reject. Pod Security compares the Pod with the restricted level. `privileged: true` fails, and so do four fields the Pod never set.',
            focus: ['admit'],
            nodeState: { admit: { tone: 'error', badge: 'rejected' } },
            inspect: [{ label: 'Restricted checks', content: '✗ privileged must be unset or false\n✗ allowPrivilegeEscalation must be false\n✗ capabilities must drop ALL\n✗ runAsNonRoot must be true\n✗ seccompProfile must be RuntimeDefault or Localhost', language: 'text' }],
          },
          {
            title: '403, and nothing is stored',
            caption: 'One rejecting admission controller is enough to stop the request. The client gets `403 Forbidden` with a message listing every failed check. The Pod never reaches etcd, so no node ever sees it.',
            focus: ['runner', 'authn', 'authz', 'admit'],
            activeEdges: ['az-ad', 'an-az', 'r-an'],
            nodeState: { admit: { tone: 'error', badge: 'rejected' }, runner: { tone: 'error', badge: '403' } },
            packets: [{ path: ['admit', 'authz', 'authn', 'runner'], label: '403 Forbidden', tone: 'error' }],
            inspect: [{ label: 'kubectl output (wrapped)', content: psaError, language: 'text' }],
          },
          {
            title: 'The fixed Pod',
            caption: 'Rohan drops `privileged` and sets the restricted fields. `runAsUser: 1000` matters: busybox runs as root by default, and with `runAsNonRoot: true` the kubelet would refuse to start it.',
            focus: ['runner', 'authn'],
            activeEdges: ['r-an'],
            packets: [{ path: ['runner', 'authn'], label: 'create pod' }],
            inspect: [{ label: 'Pod spec, fixed', content: fixedPod, language: 'yaml' }],
          },
          {
            title: 'Every check passes',
            caption: 'Authentication and RBAC pass as before. This time the guard finds nothing to object to.',
            focus: ['authz', 'admit'],
            activeEdges: ['az-ad'],
            nodeState: { admit: { tone: 'ok', badge: 'restricted OK' } },
            packets: [{ path: ['authz', 'admit'], label: 'Pod object' }],
          },
          {
            title: 'Stored, then scheduled',
            caption: 'The API server validates the object, writes it to etcd and answers `201 Created`. From here the scheduler and kubelet take over, as in earlier lessons.',
            focus: ['admit', 'etcd', 'runner'],
            activeEdges: ['ad-et', 'az-ad', 'an-az', 'r-an'],
            nodeState: { etcd: { tone: 'ok', badge: 'stored' }, runner: { tone: 'ok', badge: '201 Created' } },
            packets: [
              { path: ['admit', 'etcd'], label: 'store', tone: 'data' },
              { path: ['admit', 'authz', 'authn', 'runner'], label: '201 Created', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'kubectl output', content: '$ kubectl apply -f debug-tools.yaml\npod/debug-tools created' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'One detail surprises many people. The `warn` and `audit` modes also check workload objects such as Deployments, so you hear about a problem early. The `enforce` mode checks only the Pods themselves.\n\n**The card reader asks who you are. The guard asks what you’re carrying.**',
    },
    {
      kind: 'think',
      question: 'Someone applies a Deployment whose Pod template sets `privileged: true` in the restricted `notes` namespace. `kubectl apply` prints a warning and says `deployment.apps/... created`. What happens next, and where do you see it?',
      answer: 'The Deployment and its ReplicaSet are stored, because enforce doesn’t apply to workload objects. But every Pod the ReplicaSet controller tries to create is rejected by Pod Security. So the Deployment shows 0 ready replicas and no Pods appear. The reason is in the ReplicaSet’s events (`kubectl describe replicaset ...`): `FailedCreate` with the same "violates PodSecurity" message. The person who applied it only saw a warning, which is why `warn` should match `enforce`.',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Turning it on safely',
      text: 'Before you enforce a level on a busy namespace, try it first. `kubectl label --dry-run=server --overwrite ns notes pod-security.kubernetes.io/enforce=restricted` checks the running Pods against the new level and prints warnings without changing anything. Another gentle start is to set only `warn` and `audit` everywhere and fix what they report.',
    },
  ],
  takeaways: [
    'A **namespace** scopes names and is where policies attach. On its own it blocks nothing: RBAC, NetworkPolicies, quotas and Pod Security labels make it a boundary.',
    'Every request is **authenticated** (who are you: 401 if unknown), **authorized** (may you: 403 if no rule allows it) and, for writes, passed through **admission** (is this object acceptable).',
    'Programs authenticate as **ServiceAccounts** with short-lived tokens bound to their Pod. Give each app its own ServiceAccount, and no token at all if it never calls the API.',
    '**RBAC** only allows, never denies. A Role or ClusterRole lists verbs on resources; a RoleBinding grants it in one namespace, a ClusterRoleBinding everywhere. Check with `kubectl auth can-i`.',
    '**Pod Security admission** enforces the privileged, baseline and restricted standards per namespace through labels, with enforce, warn and audit modes. Enforce applies to Pods, not to Deployments.',
  ],
  explainIt:
    'I split the cluster into namespaces, one per team or app, but I don’t treat a namespace as a wall on its own. Every API request is authenticated first: people with certificates or identity-provider tokens, programs as ServiceAccounts with short-lived tokens bound to their Pod. Then RBAC authorizes it. Roles list allowed verbs on resources, and RoleBindings grant them inside one namespace, so the pipeline can update Deployments in notes but can’t read Secrets. RBAC only allows, so anything not granted is a 403, and I check grants with kubectl auth can-i. Finally, admission validates writes. Pod Security admission enforces the restricted standard on the notes namespace, so a privileged Pod is rejected before it’s ever stored.',
  references: [
    {
      title: 'Using RBAC Authorization',
      url: 'https://kubernetes.io/docs/reference/access-authn-authz/rbac/',
      source: 'Kubernetes documentation',
      note: 'The full RBAC reference: Roles, bindings, subjects, the built-in roles and how escalation is prevented.',
    },
    {
      title: 'Controlling Access to the Kubernetes API',
      url: 'https://kubernetes.io/docs/concepts/security/controlling-access/',
      source: 'Kubernetes documentation',
      note: 'A short overview of the authentication, authorization and admission stages every request passes.',
    },
    {
      title: 'Service Accounts',
      url: 'https://kubernetes.io/docs/concepts/security/service-accounts/',
      source: 'Kubernetes documentation',
      note: 'What ServiceAccounts are for, the default ServiceAccount, and how Pods get short-lived tokens.',
    },
    {
      title: 'Pod Security Admission',
      url: 'https://kubernetes.io/docs/concepts/security/pod-security-admission/',
      source: 'Kubernetes documentation',
      note: 'Namespace labels, the enforce, audit and warn modes, and exemptions.',
    },
    {
      title: 'Pod Security Standards',
      url: 'https://kubernetes.io/docs/concepts/security/pod-security-standards/',
      source: 'Kubernetes documentation',
      note: 'Every field the baseline and restricted levels check, with allowed values. Reference material.',
    },
  ],
});
