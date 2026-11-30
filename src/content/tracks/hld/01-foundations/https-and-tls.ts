import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Problems diagram ---------- */

const victim: DiagramNode = {
  id: 'browser',
  label: 'Browser',
  sublabel: 'you',
  kind: 'browser',
  x: 100,
  y: 140,
  info: 'Your browser, connected to a public Wi-Fi network in a café.',
};

const attacker: DiagramNode = {
  id: 'attacker',
  label: 'Attacker',
  sublabel: 'on public Wi-Fi',
  kind: 'user',
  x: 400,
  y: 140,
  w: 150,
  info: 'Someone who can see and change traffic on its way, for example by running a fake Wi-Fi hotspot. Routers, networks and providers along the path are in a similar position.',
};

const bank: DiagramNode = {
  id: 'bank',
  label: 'Bank server',
  sublabel: 'bank.example',
  kind: 'server',
  x: 695,
  y: 140,
  w: 140,
  info: 'The real website you want to talk to.',
};

/* ---------- Chain of trust diagram ---------- */

const leaf: DiagramNode = {
  id: 'leaf',
  label: 'Site cert',
  sublabel: 'www.example.com',
  kind: 'file',
  x: 120,
  y: 150,
  w: 150,
  info: 'The website’s own certificate (the **leaf**). It says "this public key belongs to www.example.com", and is signed by an intermediate CA.',
};

const intermediate: DiagramNode = {
  id: 'inter',
  label: 'Intermediate',
  sublabel: 'CA certificate',
  kind: 'file',
  x: 400,
  y: 150,
  w: 150,
  info: 'A certificate belonging to a certificate authority, used for signing site certificates day to day. It is itself signed by the CA’s root. The server sends it along with its own certificate.',
};

const rootCa: DiagramNode = {
  id: 'root',
  label: 'Root CA',
  sublabel: 'self-signed',
  kind: 'auth',
  x: 672,
  y: 150,
  w: 150,
  info: 'A root certificate. It signs itself, so it cannot be checked against anything else. It is trusted because your operating system or browser ships with it in its **trust store**, after the CA has met strict requirements.',
};

/* ---------- Handshake diagram ---------- */

const client: DiagramNode = {
  id: 'client',
  label: 'Browser',
  sublabel: 'the client',
  kind: 'browser',
  x: 150,
  y: 110,
  info: 'Wants to talk privately to www.example.com, and needs proof it is really talking to www.example.com.',
};

const site: DiagramNode = {
  id: 'site',
  label: 'Web server',
  sublabel: 'www.example.com',
  kind: 'server',
  x: 650,
  y: 110,
  w: 150,
  info: 'Holds a certificate for www.example.com and the matching **private key**, which never leaves the server.',
};

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Plain HTTP is sent as readable text. On its way from your laptop to a server, every request passes through many machines you do not control: the Wi-Fi access point, your router, your internet provider, and networks between there and the server. Any of them could read it or change it.\n\n**HTTPS** is HTTP sent inside a **TLS** (Transport Layer Security) connection. TLS makes the connection private, detects any tampering, and proves you are talking to the real server. This lesson shows how, step by step.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      text: 'Browsers now push every site toward HTTPS. In July 2018, starting with Chrome 68, Google began showing a "not secure" label on every page loaded over plain HTTP. At the time, Google reported that 76 percent of Chrome traffic on Android was already protected by HTTPS, up from 42 percent ([Google blog](https://blog.google/products/chrome/milestone-chrome-security-marking-http-not-secure/)).',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Encryption', meaning: 'Scrambling data with a **key** so that only someone with the right key can turn it back into the original.' },
        { term: 'TLS', meaning: 'Transport Layer Security: the protocol that encrypts a connection and proves who is on the other end. HTTPS is HTTP over TLS. The protocol that came before it was called SSL, a name you will still hear.' },
        { term: 'Handshake', meaning: 'The first few messages of a TLS connection, where both sides agree on keys and the server proves its identity.' },
        { term: 'Certificate', meaning: 'A document that says "this public key belongs to this domain name", signed by an organization your browser trusts. Public keys and signatures are explained below.' },
        { term: 'Certificate authority (CA)', meaning: 'An organization trusted to check who controls a domain and sign certificates for it.' },
      ],
    },
    { kind: 'heading', text: 'Three problems with plain HTTP' },
    {
      kind: 'diagram',
      diagram: {
        title: 'What can go wrong without TLS',
        width: 800,
        height: 270,
        nodes: [victim, attacker, bank],
        edges: [
          { id: 'b-a', from: 'browser', to: 'attacker' },
          { id: 'a-k', from: 'attacker', to: 'bank' },
        ],
        steps: [
          {
            title: 'A login over plain HTTP',
            caption: 'You log in to your bank over plain HTTP on café Wi-Fi. The request travels through the attacker’s hotspot on its way to the bank, as readable text.',
            activeEdges: ['b-a', 'a-k'],
            packets: [{ path: ['browser', 'attacker', 'bank'], label: 'POST /login' }],
            inspect: [
              {
                label: 'The request, as sent',
                content: 'POST /login HTTP/1.1\nHost: bank.example\nContent-Type: application/x-www-form-urlencoded\n\nuser=asha&password=hunter2',
              },
            ],
          },
          {
            title: 'Problem 1: eavesdropping',
            caption: 'The attacker simply reads the traffic as it passes. Your password, your account details and every page you view are visible. Keeping data secret is called **confidentiality**.',
            focus: ['attacker'],
            nodeState: { attacker: { tone: 'error', badge: 'reads it all' } },
            inspect: [{ label: 'What the attacker sees', content: 'user=asha\npassword=hunter2' }],
          },
          {
            title: 'Problem 2: tampering',
            caption: 'The bank replies with a payment form. The attacker changes the account number before passing it on, and nothing in plain HTTP lets the browser notice. Detecting changes is called **integrity**.',
            focus: ['browser', 'attacker', 'bank'],
            activeEdges: ['b-a', 'a-k'],
            nodeState: { attacker: { tone: 'error', badge: 'edits it' } },
            packets: [
              { path: ['bank', 'attacker'], label: 'payment form', tone: 'response' },
              { path: ['attacker', 'browser'], label: 'altered form', tone: 'error', delay: 1 },
            ],
            inspect: [
              { label: 'Sent by the bank', content: 'Pay to account: 12-3456' },
              { label: 'Received by you', content: 'Pay to account: 99-0000' },
            ],
          },
          {
            title: 'Problem 3: impersonation',
            caption: 'The attacker does not even need the bank. It can answer your requests itself with a copy of the bank’s login page. The browser has no way to check who is answering. Proving identity is called **authentication**.',
            focus: ['browser', 'attacker'],
            activeEdges: ['b-a'],
            nodeState: { attacker: { tone: 'error', badge: 'pretends' } },
            packets: [{ path: ['attacker', 'browser'], label: 'fake bank page', tone: 'error' }],
          },
          {
            title: 'TLS solves all three',
            caption: 'With HTTPS, the attacker sees only scrambled bytes (confidentiality). Any change makes the integrity check fail and the connection is dropped (integrity). And only the real bank can prove it owns `bank.example` (authentication).',
            activeEdges: ['b-a', 'a-k'],
            nodeState: { attacker: { tone: 'ok', badge: 'sees noise' }, browser: { tone: 'ok', badge: 'HTTPS' }, bank: { tone: 'ok', badge: 'HTTPS' } },
            packets: [{ path: ['browser', 'attacker', 'bank'], label: 'encrypted' }],
            inspect: [{ label: 'What the attacker sees now', content: '17 03 03 00 5a 3c 9f 0e d1 7a 44 b8 …\n(unreadable without the keys)' }],
          },
        ],
      },
    },
    {
      kind: 'callout',
      tone: 'note',
      text: 'TLS hides the contents: the URL path, headers, cookies and body. An observer can still usually see which server you connect to, when, and roughly how much data flows. "Which server" means its IP address, and typically the domain name.',
    },
    { kind: 'heading', text: 'Two kinds of encryption' },
    {
      kind: 'text',
      text: '**Symmetric encryption** uses one secret key to both lock and unlock data. It is very fast, so TLS uses it for all the actual traffic. Its weakness is that both sides must already share the same key. You cannot simply send a key across a network that someone is watching.\n\n**Asymmetric encryption** (also called public-key cryptography) uses a pair of keys: a **public key** that anyone may see, and a **private key** that never leaves its owner. Key pairs make two things possible. First, two strangers can agree on a shared secret over an open network. This is called **key exchange**. Second, the owner of a private key can **sign** data, and anyone with the public key can check that the signature is genuine. Asymmetric operations are much slower, so TLS uses them only during the handshake.\n\nEncryption hides the data, but how is tampering detected? TLS sends data in encrypted chunks called records. Each record also carries a short **tag** computed from the data and the key. If anyone changes even one byte on the way, the tag no longer matches, and the receiver rejects the record.',
    },
    {
      kind: 'table',
      columns: ['Aspect', 'Symmetric', 'Asymmetric'],
      rows: [
        ['Keys', 'One shared secret key', 'A key pair: public (shared) and private (kept secret)'],
        ['Speed', 'Very fast', 'Much slower'],
        ['Used in TLS for', 'Encrypting all the data once the connection is set up', 'Agreeing on keys, and proving the server’s identity with a signature'],
        ['Examples', 'AES, ChaCha20', 'X25519 (key exchange), RSA and ECDSA (signatures)'],
      ],
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'Agreeing on a secret in public',
      text: 'Picture mixing paint. You and the server agree in public on a starting color. Each of you mixes in a secret color of your own and sends the result across. Each of you then adds your own secret color to what you received. You both end up with the same final color, but someone who saw only the two mixtures cannot separate them back into the secret colors. This is the idea behind **Diffie-Hellman key exchange** (DHE), which TLS 1.3 uses. It usually uses the elliptic-curve form (ECDHE), a kind of math that gives the same security with much smaller keys.',
    },
    { kind: 'heading', text: 'Certificates and the chain of trust' },
    {
      kind: 'text',
      text: 'Key exchange alone would give you a private connection, but private with whom? An attacker in the middle could run a key exchange with you and another with the bank. You need proof that the other side really is `www.example.com`.\n\nThat proof is a **certificate**: a document that ties a domain name to a public key. A **certificate authority** (CA) signs it after checking that the requester controls the domain. Your browser does not know every website, but it does trust a small set of **root CAs** that ship with your operating system or browser. Every certificate must lead back to one of them through a chain of signatures.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Checking the chain of trust',
        width: 800,
        height: 290,
        nodes: [leaf, intermediate, rootCa],
        edges: [
          { id: 'l-i', from: 'leaf', to: 'inter', label: 'signed by' },
          { id: 'i-r', from: 'inter', to: 'root', label: 'signed by' },
        ],
        groups: [{ id: 'store', label: 'Your device’s trust store', x: 580, y: 64, w: 190, h: 170 }],
        steps: [
          {
            title: 'The server sends its certificates',
            caption: 'During the handshake, the server sends its own certificate plus the intermediate certificate that signed it. It does not need to send the root. Your device already has it.',
            focus: ['leaf', 'inter'],
            inspect: [
              {
                label: 'Site certificate (simplified)',
                content: 'Names:      www.example.com, example.com\nIssuer:     Example Intermediate CA\nValid:      2026-10-15 to 2027-01-13\nPublic key: EC P-256, 04:8a:1f:…\nSignature:  made by Example Intermediate CA',
              },
            ],
          },
          {
            title: 'Check the site certificate’s signature',
            caption: 'The browser uses the intermediate’s **public key** to check the signature on the site certificate. If even one byte of the certificate had been changed, the check would fail.',
            focus: ['leaf', 'inter'],
            activeEdges: ['l-i'],
            nodeState: { leaf: { tone: 'ok', badge: 'signature ok' } },
          },
          {
            title: 'Check the intermediate’s signature',
            caption: 'Next, the browser checks the intermediate certificate’s signature using the root CA’s public key.',
            focus: ['inter', 'root'],
            activeEdges: ['i-r'],
            nodeState: { leaf: { tone: 'ok', badge: 'signature ok' }, inter: { tone: 'ok', badge: 'signature ok' } },
          },
          {
            title: 'Arrive at a trusted root',
            caption: 'The root certificate is in the device’s trust store, so the chain ends at something the browser already trusts. If the chain led to an unknown root, the browser would show a security warning instead.',
            focus: ['root'],
            nodeState: { leaf: { tone: 'ok', badge: 'signature ok' }, inter: { tone: 'ok', badge: 'signature ok' }, root: { tone: 'ok', badge: 'trusted' } },
          },
          {
            title: 'Check the details',
            caption: 'Valid signatures are not enough. The browser also checks that the certificate lists the name you asked for (`www.example.com`) and that today’s date is within its validity period.',
            focus: ['leaf'],
            nodeState: { leaf: { tone: 'ok', badge: 'name + dates ok' }, inter: { tone: 'ok', badge: 'signature ok' }, root: { tone: 'ok', badge: 'trusted' } },
            inspect: [
              {
                label: 'Final checks',
                content: 'name asked for:  www.example.com      listed: yes\ntoday’s date:    between the two dates  valid:  yes',
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'think',
      question: 'A certificate is public: the server sends it to anyone who connects. So what stops an attacker from copying the bank’s certificate and presenting it as their own?',
      answer:
        'A certificate on its own proves nothing about who sent it. During the handshake, the server must also sign the handshake messages with its **private key**, the one that matches the public key in the certificate. This is the `CertificateVerify` message you will see below. The attacker can copy the certificate but does not have the private key. So it cannot produce a valid signature, and the browser rejects the connection.',
    },
    { kind: 'heading', text: 'The TLS 1.3 handshake, step by step' },
    {
      kind: 'text',
      text: 'Now the pieces come together. TLS 1.3 needs **one round trip** to set up a connection. It starts after the TCP connection is open (see [HTTP and the Request Lifecycle](lesson:http-and-request-lifecycle)). Follow which messages are readable and which are already encrypted.\n\nTwo more words first. A **hash function** turns any data into a short, fixed-size fingerprint. If you change one byte of the input, the fingerprint changes completely. A **cipher suite** is a named set of algorithms that both sides agree to use. For example, `TLS_AES_128_GCM_SHA256` means AES encryption with 128-bit keys in a mode called GCM, with SHA-256 as the hash function.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'A TLS 1.3 handshake',
        width: 800,
        height: 220,
        nodes: [client, site],
        edges: [{ id: 'c-s', from: 'client', to: 'site' }],
        steps: [
          {
            title: 'The TCP connection is open',
            caption: 'The TCP handshake has finished, so the two sides can exchange bytes. Nothing is encrypted yet, and the browser does not yet know if this really is `www.example.com`.',
            nodeState: { client: { badge: 'TCP open' }, site: { badge: 'TCP open' } },
          },
          {
            title: 'ClientHello',
            caption: 'The browser makes a fresh, temporary key pair just for this connection. Then it sends a **ClientHello** with the TLS versions and cipher suites it supports and the name of the site it wants. It also sends the public half of its key pair, called its **key share**. It keeps the private half.',
            activeEdges: ['c-s'],
            nodeState: { client: { tone: 'busy', badge: 'key pair ready' } },
            packets: [{ path: ['client', 'site'], label: 'ClientHello' }],
            inspect: [
              {
                label: 'ClientHello (readable)',
                content: 'supported versions:  TLS 1.3, TLS 1.2\ncipher suites:       TLS_AES_128_GCM_SHA256\n                     TLS_AES_256_GCM_SHA384\n                     TLS_CHACHA20_POLY1305_SHA256\nkey share:           x25519, public key 9f3c…\nserver name:         www.example.com\nrandom:              32 random bytes',
              },
            ],
          },
          {
            title: 'The server chooses and computes',
            caption: 'The server picks TLS 1.3 and one cipher suite from the client’s list. It makes its own temporary key pair and combines its private key with the client’s key share. This produces a **shared secret**, and the server works out the encryption keys from it.',
            focus: ['site'],
            nodeState: { client: { badge: 'waiting' }, site: { tone: 'busy', badge: 'has the secret' } },
            inspect: [{ label: 'Server’s choice', content: 'version:       TLS 1.3\ncipher suite:  TLS_AES_128_GCM_SHA256\nkey exchange:  x25519 (ECDHE)' }],
          },
          {
            title: 'ServerHello, then encrypted proof',
            caption: 'The server sends a readable **ServerHello** with its choices and its own key share. Right behind it, in the same batch, come messages already encrypted with the new keys: its **Certificate**, a **CertificateVerify** signature, and **Finished**.',
            activeEdges: ['c-s'],
            nodeState: { site: { tone: 'busy', badge: 'has the secret' } },
            packets: [
              { path: ['site', 'client'], label: 'ServerHello', tone: 'response' },
              { path: ['site', 'client'], label: 'encrypted proof', tone: 'data', delay: 0.4 },
            ],
            inspect: [
              { label: 'ServerHello (readable)', content: 'version:       TLS 1.3\ncipher suite:  TLS_AES_128_GCM_SHA256\nkey share:     x25519, public key 41d7…' },
              {
                label: 'Then, encrypted',
                content: 'EncryptedExtensions  other negotiated settings\nCertificate          www.example.com + intermediate\nCertificateVerify    signature over the handshake\n                     so far, made with the private key\nFinished             checksum of the whole handshake',
              },
            ],
          },
          {
            title: 'The browser computes the same secret',
            caption: 'The browser combines its own private key with the server’s key share and gets exactly the same shared secret. Now it can decrypt the rest of the server’s messages. Someone watching saw both key shares but cannot compute the secret without one of the private keys.',
            focus: ['client'],
            nodeState: { client: { tone: 'busy', badge: 'has the secret' }, site: { badge: 'has the secret' } },
            inspect: [
              {
                label: 'Two routes to one secret',
                content: 'browser:  browser private key + server key share\nserver:   server private key  + browser key share\nresult:   the same shared secret on both sides\n\nthe private keys never crossed the network',
              },
            ],
          },
          {
            title: 'The browser checks the server',
            caption: 'The browser checks the certificate chain, name and dates, as in the previous diagram. Then it checks the **CertificateVerify** signature with the certificate’s public key. Only the holder of the private key could have made it. Finally comes **Finished**: a fingerprint of every handshake message, made with the new keys. It proves nobody altered them.',
            focus: ['client'],
            nodeState: { client: { tone: 'ok', badge: 'server verified' }, site: { badge: 'has the secret' } },
            inspect: [
              {
                label: 'Checks',
                content: 'certificate chain ends at a trusted root   ok\nname matches www.example.com               ok\nwithin validity dates                      ok\nCertificateVerify signature is valid       ok\nserver Finished matches the handshake      ok',
              },
            ],
          },
          {
            title: 'Client Finished, and the first request',
            caption: 'The browser sends its own encrypted **Finished**, and can send the first HTTP request right behind it, without waiting. One round trip after the ClientHello, real data is flowing.',
            activeEdges: ['c-s'],
            nodeState: { client: { tone: 'ok', badge: 'encrypted', note: '1 round trip since ClientHello' }, site: { badge: 'has the secret' } },
            packets: [
              { path: ['client', 'site'], label: 'Finished', tone: 'data' },
              { path: ['client', 'site'], label: 'GET / (encrypted)', delay: 0.4 },
            ],
          },
          {
            title: 'Encrypted application data',
            caption: 'From here on, every request and response is encrypted and integrity-checked with fast symmetric keys. Anyone in between sees only scrambled records.',
            activeEdges: ['c-s'],
            nodeState: { client: { tone: 'ok', badge: 'encrypted' }, site: { tone: 'ok', badge: 'encrypted' } },
            packets: [{ path: ['site', 'client'], label: '200 OK (encrypted)', tone: 'response' }],
            inspect: [
              {
                label: 'What an observer sees',
                content: '17 03 03 01 2a  9c 4e 0b 7f d2 81 5e …\n\n17 03 03 starts each encrypted TLS record;\nthe rest is unreadable without the keys',
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Certificates authenticate; they do not carry the session key',
      text: 'A common misunderstanding is that the browser encrypts a secret key with the server’s public key from the certificate. Older versions of TLS did allow that, but TLS 1.3 removed it. In TLS 1.3 the session keys always come from the (EC)DHE key exchange, and the certificate’s key is used only to **sign**. Because the key pairs are temporary and thrown away, recorded traffic cannot be decrypted later even if the server’s private key is stolen. This property is called **forward secrecy**.',
    },
    { kind: 'heading', text: 'Faster reconnects: resumption and 0-RTT' },
    {
      kind: 'text',
      text: 'After a handshake, the server can give the browser a **session ticket**. It is a small encrypted blob that only the server can read. It holds what the server needs to pick up where they left off. When the browser reconnects later, it presents the ticket and both sides can skip the certificate checks. TLS 1.3 also allows **0-RTT** ("zero round trip") resumption. The browser sends its first request along with the ClientHello, before the handshake finishes.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      text: 'Data sent with 0-RTT can be **replayed**: an attacker can record it and send it to the server again. Servers should only accept 0-RTT data for requests that are safe to repeat, such as a `GET` that changes nothing, and never for something like `POST /payments`. Many servers simply turn 0-RTT off.',
    },
    {
      kind: 'table',
      columns: ['Aspect', 'TLS 1.2', 'TLS 1.3'],
      rows: [
        ['Round trips for a new connection', '2', '1'],
        ['Resumed connection', '1', '1, or 0 with 0-RTT (replay risk)'],
        ['Key exchange', 'RSA key transport (the browser encrypts a secret with the server’s public key) or (EC)DHE', '(EC)DHE only, so always forward secret'],
        ['Server certificate on the wire', 'Readable', 'Encrypted'],
        ['Cipher choices', 'Many, including outdated ones', 'A small set of modern ciphers'],
      ],
    },
    { kind: 'heading', text: 'HSTS: never fall back to plain HTTP' },
    {
      kind: 'text',
      text: 'When someone types `bank.example` without `https://`, the browser may first try plain HTTP, and the site then redirects to HTTPS. That first unencrypted request is a gap. An attacker can intercept it and keep the user on plain HTTP. **HSTS** (HTTP Strict Transport Security) closes the gap. The site sends this response header over HTTPS:',
    },
    {
      kind: 'code',
      language: 'http',
      caption: 'max-age is in seconds: 31,536,000 is one year',
      code: 'Strict-Transport-Security: max-age=31536000; includeSubDomains',
    },
    {
      kind: 'text',
      text: 'For the next year, the browser will only connect to this domain over HTTPS. With `includeSubDomains`, the same goes for its subdomains, such as `login.bank.example`. It upgrades `http://` links itself before sending anything, and it does not let the user click past certificate errors. The very first visit is still exposed, so browsers also ship with a built-in **preload list** of domains that should only ever be reached over HTTPS. The Chrome team maintains this list at hstspreload.org. Firefox, Safari and Edge have preload lists based on it ([hstspreload.org](https://hstspreload.org/)).',
    },
    { kind: 'heading', text: 'Where TLS ends' },
    {
      kind: 'text',
      text: 'In a larger system, the server that performs the TLS handshake is often not the one running your application. A **load balancer** spreads incoming requests across many application servers. A **reverse proxy** receives requests on behalf of the servers behind it. One of these, at the edge of the system, holds the certificate and decrypts incoming traffic. It then passes requests on to application servers inside a private network.\n\nThis is called **TLS termination**. It keeps certificates in one place and saves the application servers the work. The trade-off is that traffic behind that point is unencrypted unless it is encrypted again. Many systems do encrypt internal traffic too. See [Load Balancers](lesson:load-balancers) and [Reverse Proxies and API Gateways](lesson:reverse-proxies-and-api-gateways).',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      text: 'Certificates expire and must be renewed. Let’s Encrypt, a free and automated CA run by the nonprofit Internet Security Research Group, issues certificates at no cost. Its default certificates are valid for 90 days. Site owners renew them routinely with an ACME client: software that proves control of the domain and fetches certificates using the ACME protocol ([Let’s Encrypt FAQ](https://letsencrypt.org/docs/faq/)). Lifetimes that short are practical only because renewal is automated. Forgetting to renew a manually managed certificate is still a common cause of outages.',
    },
  ],
  takeaways: [
    'TLS solves three problems: **eavesdropping** (encryption), **tampering** (integrity checks) and **impersonation** (certificates).',
    'Asymmetric cryptography is used to agree on keys and to sign. Fast symmetric encryption protects the actual data.',
    'A certificate ties a domain name to a public key. It is trusted through a chain of signatures leading to a root CA in your device’s trust store.',
    'TLS 1.3 sets up a connection in **one round trip**: ClientHello with a key share, ServerHello with a key share plus encrypted EncryptedExtensions, Certificate, CertificateVerify and Finished, then the client’s Finished.',
    'In TLS 1.3, session keys come from (EC)DHE, giving forward secrecy. The certificate only proves identity. 0-RTT resumption is faster but can be replayed.',
    'HSTS tells browsers to always use HTTPS for a domain. TLS is often terminated at a load balancer or reverse proxy.',
  ],
  explainIt:
    'HTTPS is HTTP inside TLS, which gives confidentiality, integrity and authentication. In TLS 1.3, the client sends a ClientHello with its supported cipher suites and a temporary, single-use Diffie-Hellman key share. The server replies with its own key share. Both sides work out the same secret without it ever crossing the network. The server then sends its certificate and a CertificateVerify signature, encrypted. The signature proves it holds the private key for a certificate that chains up to a root CA the browser trusts. After both Finished messages, application data flows under fast symmetric encryption, all in one round trip. HSTS makes sure browsers never fall back to plain HTTP.',
  references: [
    {
      title: 'RFC 9846: The Transport Layer Security (TLS) Protocol Version 1.3',
      url: 'https://www.rfc-editor.org/rfc/rfc9846',
      source: 'IETF',
      note: 'The current TLS 1.3 specification (2026), which replaced RFC 8446. Reference level.',
    },
    {
      title: 'A Detailed Look at RFC 8446 (a.k.a. TLS 1.3)',
      url: 'https://blog.cloudflare.com/rfc-8446-aka-tls-1-3/',
      source: 'Cloudflare blog',
      note: 'A readable walk through what TLS 1.3 changed and why the handshake got faster.',
    },
    {
      title: 'How It Works',
      url: 'https://letsencrypt.org/how-it-works/',
      source: 'Let’s Encrypt',
      note: 'How a CA checks that you control a domain before issuing a certificate.',
    },
    {
      title: 'HSTS Preload List Submission',
      url: 'https://hstspreload.org/',
      source: 'Chrome / hstspreload.org',
      note: 'The rules for getting a domain onto the browsers’ built-in HTTPS-only list.',
    },
  ],
});
