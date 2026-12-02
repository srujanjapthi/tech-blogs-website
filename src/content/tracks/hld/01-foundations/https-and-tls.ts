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
  info: 'Asha’s browser, joined to the free Wi-Fi at a railway station.',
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
  info: 'The real website Asha wants to talk to.',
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
  info: 'The website’s own certificate, called the **leaf**. It says "this public key belongs to www.example.com", and an intermediate CA signed it.',
};

const intermediate: DiagramNode = {
  id: 'inter',
  label: 'Intermediate',
  sublabel: 'CA certificate',
  kind: 'file',
  x: 400,
  y: 150,
  w: 150,
  info: 'A certificate authority’s working certificate, used to sign site certificates day to day. The CA’s root signed it. The server sends it along with its own certificate.',
};

const rootCa: DiagramNode = {
  id: 'root',
  label: 'Root CA',
  sublabel: 'self-signed',
  kind: 'auth',
  x: 672,
  y: 150,
  w: 150,
  info: 'A root certificate. It signs itself, so nothing else can vouch for it. Your device trusts it because it ships in the **trust store** of your operating system or browser, after the CA has met strict requirements.',
};

/* ---------- Handshake diagram ---------- */

const client: DiagramNode = {
  id: 'client',
  label: 'Browser',
  sublabel: 'the client',
  kind: 'browser',
  x: 150,
  y: 110,
  info: 'Wants to talk privately to www.example.com, and wants proof that it really is www.example.com on the other end.',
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
      text: 'Asha is at the railway station with forty minutes to wait. Her electricity bill is due today, so she joins the free station Wi-Fi, opens her bank’s website and logs in. She pays ₹1,840, puts her phone away and boards her train.\n\nHere’s what she didn’t see. On its way to the bank, her password passed through that Wi-Fi hotspot, an internet provider and several networks after that. She has no idea who runs any of them. With plain HTTP, every request travels as readable text. Any machine on that path could read it, or quietly change it.\n\nWhat kept her safe is the `https://` in the address bar. **HTTPS** is ordinary HTTP sent inside a **TLS** (Transport Layer Security) connection. TLS does three jobs: it hides what you send, it catches any change made on the way, and it proves you’re talking to the real bank. Let’s see how it does all three in a single round trip.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'A sealed courier envelope',
      text: 'Think of how a bank sends you a new cheque book. It comes by courier in a sealed envelope, so nobody on the way sees what’s inside. A tamper-proof seal shows if anyone opened it. And before you sign for it, you check the courier’s photo ID. TLS gives every connection the same three protections.',
    },
    {
      kind: 'table',
      caption: 'Each part of the courier delivery has a partner in TLS.',
      columns: ['Courier delivery', 'TLS'],
      rows: [
        ['The envelope hides the papers inside', 'Encryption hides the request and the response'],
        ['The tamper-proof seal shows if anyone opened it', 'A short tag on every chunk of data shows if even one byte changed'],
        ['You check the courier’s ID at the door', 'The server shows a **certificate** that names the website'],
        ['The ID was issued by an office you trust', 'A **certificate authority** your device trusts signed the certificate'],
        ['A photocopied ID proves nothing: the face must match', 'The server must sign with the **private key** that matches its certificate'],
      ],
    },
    {
      kind: 'terms',
      items: [
        { term: 'Encryption', meaning: 'Scrambling data with a **key**, so that only someone with the right key can turn it back into the original.' },
        { term: 'TLS', meaning: 'Transport Layer Security: the protocol that encrypts a connection and proves who’s on the other end. HTTPS is HTTP over TLS. The protocol before it was called SSL, a name you’ll still hear.' },
        { term: 'Handshake', meaning: 'The first few messages of a TLS connection, where both sides agree on keys and the server proves who it is.' },
        { term: 'Certificate', meaning: 'A document that says "this public key belongs to this domain name", signed by an organization your browser trusts. Public keys and signatures are explained below.' },
        { term: 'Certificate authority (CA)', meaning: 'An organization trusted to check who controls a domain and sign certificates for it.' },
      ],
    },
    { kind: 'heading', text: 'Three ways plain HTTP lets you down' },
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
            caption: 'Now imagine her bank used plain HTTP. Asha logs in on the station Wi-Fi, and her request passes through the attacker’s hotspot on its way to the bank, as readable text. Three things can go wrong.',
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
            caption: 'The attacker doesn’t need to be clever. It just reads the traffic as it passes: her password, her account details, every page she opens. Keeping data secret is called **confidentiality**.',
            focus: ['attacker'],
            nodeState: { attacker: { tone: 'error', badge: 'reads it all' } },
            inspect: [{ label: 'What the attacker sees', content: 'user=asha\npassword=hunter2' }],
          },
          {
            title: 'Problem 2: tampering',
            caption: 'The bank replies with a payment form. The attacker changes the account number before passing it on, and nothing in plain HTTP lets the browser notice. Catching changes like this is called **integrity**.',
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
            caption: 'The attacker doesn’t even need the bank. It can answer Asha itself, with a copy of the bank’s login page. Her browser has no way to check who’s answering. Proving who you are is called **authentication**.',
            focus: ['browser', 'attacker'],
            activeEdges: ['b-a'],
            nodeState: { attacker: { tone: 'error', badge: 'pretends' } },
            packets: [{ path: ['attacker', 'browser'], label: 'fake bank page', tone: 'error' }],
          },
          {
            title: 'With TLS: nothing to read',
            caption: 'Now the same login over HTTPS. The attacker still carries every byte, but sees only scrambled data. Asha’s password stays secret (confidentiality).',
            activeEdges: ['b-a', 'a-k'],
            nodeState: { attacker: { tone: 'ok', badge: 'sees noise' }, browser: { tone: 'ok', badge: 'HTTPS' }, bank: { tone: 'ok', badge: 'HTTPS' } },
            packets: [{ path: ['browser', 'attacker', 'bank'], label: 'encrypted' }],
            inspect: [{ label: 'What the attacker sees now', content: '17 03 03 00 5a 3c 9f 0e d1 7a 44 b8 …\n(unreadable without the keys)' }],
          },
          {
            title: 'With TLS: a change is caught',
            caption: 'The bank’s encrypted reply comes back, and the attacker flips a few bytes. Every chunk of TLS data carries a tag, and after the edit it no longer matches, so the browser spots the change. It throws the data away and closes the connection instead of showing a wrong page (integrity).',
            focus: ['browser', 'attacker', 'bank'],
            activeEdges: ['b-a', 'a-k'],
            nodeState: {
              attacker: { tone: 'error', badge: 'edits bytes' },
              browser: { tone: 'warn', badge: 'change caught', note: 'closes the connection' },
            },
            packets: [
              { path: ['bank', 'attacker'], label: 'encrypted', tone: 'response' },
              { path: ['attacker', 'browser'], label: 'altered bytes', tone: 'error', delay: 1 },
            ],
          },
          {
            title: 'With TLS: a fake bank is spotted',
            caption: 'The attacker tries answering Asha itself. It can’t show a certificate for `bank.example` backed by the bank’s private key, so the browser refuses to load the page and shows a warning (authentication). TLS fixes all three problems, and the rest of this lesson shows how.',
            focus: ['browser', 'attacker'],
            activeEdges: ['b-a'],
            nodeState: {
              attacker: { tone: 'error', badge: 'no bank key' },
              browser: { tone: 'warn', badge: 'not trusted', note: 'shows a security warning' },
            },
            packets: [{ path: ['attacker', 'browser'], label: 'fake certificate', tone: 'error' }],
          },
        ],
      },
    },
    {
      kind: 'callout',
      tone: 'note',
      text: 'One honest limit: TLS hides what’s inside the envelope, not the address on it. The URL path, headers, cookies and body are hidden. An observer can usually still see which server you connect to, when, and roughly how much data flows. "Which server" means its IP address, and usually the domain name too.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      text: 'Browsers now push every site toward HTTPS. In July 2018, starting with Chrome 68, Google began showing a "not secure" label on every page loaded over plain HTTP. At the time, Google reported that 76 percent of Chrome traffic on Android was already protected by HTTPS, up from 42 percent ([Google blog](https://blog.google/products/chrome/milestone-chrome-security-marking-http-not-secure/)).',
    },
    { kind: 'heading', text: 'Two kinds of encryption' },
    {
      kind: 'text',
      text: 'Start with the envelope. Scrambling data so only the right side can read it needs a key, and keys come in two kinds.\n\n**Symmetric encryption** uses one secret key to both lock and unlock data. It’s very fast, so TLS uses it for all the real traffic. But there’s a catch. Both sides need the same key before they start, and Asha’s browser has never met the bank. You can’t just send a key across a network that someone is watching.\n\n**Asymmetric encryption** (also called public-key cryptography) gets around that. Each side has a pair of keys: a **public key** that anyone may see, and a **private key** that never leaves its owner. A key pair makes two things possible. First, two strangers can agree on a shared secret over an open network. This is called **key exchange**. Second, the owner of a private key can **sign** data, and anyone with the public key can check that the signature is genuine. Asymmetric operations are much slower, so TLS uses them only during the handshake.\n\nNow the seal. TLS sends data in encrypted chunks called records. Each record carries a short **tag**, worked out from the data and the key. Change even one byte on the way and the tag no longer matches, so the receiver rejects the record and closes the connection.',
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
      kind: 'text',
      text: 'How can two strangers agree on a secret while someone hears every word? The classic picture uses paint. Asha’s browser and the bank agree, in public, on a starting color. Each secretly picks a color of its own, mixes it in, and sends the mixture across. Then each adds its own secret color to the mixture it received. Both end up with exactly the same final color. Someone who saw only the two mixtures can’t un-mix them to find the secret colors.\n\nThat’s the idea behind **Diffie-Hellman key exchange** (DHE). TLS 1.3 uses it, usually in its elliptic-curve form (ECDHE): a kind of math that gives the same security with much smaller keys. **Mixing is easy and un-mixing is not, and that’s enough to build a shared secret in public.**',
    },
    { kind: 'heading', text: 'Certificates and the chain of trust' },
    {
      kind: 'text',
      text: 'There’s still a hole. Key exchange gives Asha a private line, but private with whom? An attacker in the middle could run one key exchange with her and another with the bank, then pass messages along, reading all of them. Both sides would think the line was private. It would be, privately connected to the attacker.\n\nThis is the ID check at the door. On the web, the ID is a **certificate**: a document that ties a domain name to a public key. A **certificate authority** (CA) signs it after checking that whoever asked for it really controls the domain. Your browser can’t know every website. Instead, it trusts a small set of **root CAs** that ship with your operating system or browser. Every certificate must lead back to one of them through a chain of signatures.',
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
            caption: 'During the handshake, the server sends its own certificate plus the intermediate certificate that signed it. It doesn’t send the root, because your device already has it. The browser now checks the chain, link by link.',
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
            caption: 'The browser uses the intermediate’s **public key** to check the signature on the site certificate. If even one byte of the certificate had changed, the check would fail.',
            focus: ['leaf', 'inter'],
            activeEdges: ['l-i'],
            nodeState: { leaf: { tone: 'ok', badge: 'signature ok' } },
          },
          {
            title: 'Check the intermediate’s signature',
            caption: 'Next, the browser checks the intermediate certificate’s signature, this time with the root CA’s public key.',
            focus: ['inter', 'root'],
            activeEdges: ['i-r'],
            nodeState: { leaf: { tone: 'ok', badge: 'signature ok' }, inter: { tone: 'ok', badge: 'signature ok' } },
          },
          {
            title: 'Arrive at a trusted root',
            caption: 'The root is already in the device’s trust store, so the chain ends at something the browser trusts. If the chain led to an unknown root, the browser would show a security warning instead.',
            focus: ['root'],
            nodeState: { leaf: { tone: 'ok', badge: 'signature ok' }, inter: { tone: 'ok', badge: 'signature ok' }, root: { tone: 'ok', badge: 'trusted' } },
          },
          {
            title: 'Check the details',
            caption: 'Good signatures aren’t enough. The certificate must also list the name you asked for (`www.example.com`), and today’s date must fall within its validity period.',
            focus: ['leaf'],
            nodeState: { leaf: { tone: 'ok', badge: 'name + dates ok' }, inter: { tone: 'ok', badge: 'signature ok' }, root: { tone: 'ok', badge: 'trusted' } },
            inspect: [
              {
                label: 'Final checks',
                content: 'name asked for:  www.example.com      listed: yes\ntoday’s date:    between the two dates  valid:  yes',
              },
            ],
          },
          {
            title: 'What if a check fails?',
            caption: 'Say the site forgot to renew, and its certificate ran out yesterday. The signatures are still fine, but the date check fails. The browser stops right here and shows a security warning, before it sends a single request.',
            focus: ['leaf'],
            nodeState: { leaf: { tone: 'error', badge: 'expired' }, inter: { tone: 'ok', badge: 'signature ok' }, root: { tone: 'ok', badge: 'trusted' } },
            inspect: [
              {
                label: 'Final checks (expired)',
                content: 'name asked for:  www.example.com      listed: yes\ntoday’s date:    after the end date     valid:  no\n\nresult: connection stopped, warning shown',
              },
            ],
          },
          {
            title: 'Trusted, link by link',
            caption: 'Back to our certificate, where every check passed. The browser now trusts that the public key inside really belongs to `www.example.com`, because each link was vouched for by the one above it. The handshake can carry on.',
            nodeState: { leaf: { tone: 'ok', badge: 'trusted key' }, inter: { tone: 'ok', badge: 'signature ok' }, root: { tone: 'ok', badge: 'trusted' } },
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**A certificate is trusted because of who signed it, link by link, up to a root your device already knows.**',
    },
    {
      kind: 'think',
      question: 'A certificate is public: the server sends it to anyone who connects. So what stops an attacker from copying the bank’s certificate and presenting it as their own?',
      answer:
        'A photocopy of someone’s ID doesn’t make you that person: the face has to match the photo. In TLS, the face is the **private key**. During the handshake, the server must sign the handshake messages with the private key that matches the public key in its certificate. That’s the `CertificateVerify` message you’ll meet below. The attacker can copy the certificate but doesn’t have the private key. So it can’t produce a valid signature, and the browser rejects the connection.',
    },
    { kind: 'heading', text: 'The TLS 1.3 handshake, step by step' },
    {
      kind: 'text',
      text: 'Now all the pieces meet. TLS 1.3 needs **one round trip** to set up a connection. It starts once the TCP connection is open (see [HTTP and the Request Lifecycle](lesson:http-and-request-lifecycle)). As you go, watch which messages anyone could read and which are already sealed.\n\nTwo more words first. A **hash function** turns any data into a short, fixed-size fingerprint. Change one byte of the input and the fingerprint changes completely. A **cipher suite** is a named set of algorithms that both sides agree to use. For example, `TLS_AES_128_GCM_SHA256` means AES encryption with 128-bit keys in a mode called GCM, with SHA-256 as the hash function.',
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
            caption: 'The TCP handshake is done, so the two sides can exchange bytes. Nothing is encrypted yet, and the browser can’t yet tell whether this really is `www.example.com`.',
            nodeState: { client: { badge: 'TCP open' }, site: { badge: 'TCP open' } },
          },
          {
            title: 'ClientHello',
            caption: 'The browser makes a fresh, temporary key pair just for this connection. Then it sends a **ClientHello**: the TLS versions and cipher suites it supports, and the name of the site it wants. It also sends the public half of its key pair, called its **key share**, and keeps the private half.',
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
            caption: 'The server picks TLS 1.3 and one cipher suite from the browser’s list. It makes its own temporary key pair and combines its private key with the browser’s key share. Out comes a **shared secret**, and the server works out the encryption keys from it.',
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
            caption: 'The browser combines its own private key with the server’s key share and gets exactly the same shared secret: the same paint, by a different route. Now it can decrypt the rest of the server’s messages. An eavesdropper saw both key shares, but can’t compute the secret without one of the private keys.',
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
            caption: 'Now the ID check. The browser checks the certificate chain, name and dates, as before. Then it checks the **CertificateVerify** signature with the certificate’s public key: only the private key’s holder could have made it. Last comes **Finished**, a fingerprint of every handshake message made with the new keys. It proves nobody altered them.',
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
            caption: 'From here on, every request and response is encrypted and integrity-checked with fast symmetric keys. Anyone in between sees only sealed records.',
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
      kind: 'text',
      text: 'Count the trips. The browser spoke once, the server answered once, and the browser’s first request went out right after. **Agree on a secret, prove who you are, seal everything: all in one round trip.**',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'The certificate proves identity; it doesn’t carry the key',
      text: 'Many people picture the browser encrypting a secret key with the public key from the server’s certificate. Older versions of TLS did allow that, but TLS 1.3 removed it. In a full TLS 1.3 handshake, the session keys always come from the (EC)DHE key exchange, and the certificate’s key is used only to **sign**. The key pairs are temporary and thrown away afterwards. So even if someone records the traffic today and steals the server’s private key next year, they still can’t decrypt it. This property is called **forward secrecy**.',
    },
    { kind: 'heading', text: 'Faster reconnects: resumption and 0-RTT' },
    {
      kind: 'text',
      text: 'Ten minutes later, Asha opens the bank’s site again. Does the browser have to repeat the whole handshake? Not quite. After a handshake, the server can give the browser a **session ticket**: a small encrypted blob that only the server can read. It holds what the server needs to pick up where they left off. On the next visit, the browser presents the ticket and both sides skip the certificate checks.\n\nTLS 1.3 goes one step further with **0-RTT** ("zero round trip") resumption. The browser sends its first request along with the ClientHello, before the handshake finishes.',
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
        ['Key exchange', 'RSA key transport (the browser encrypts a secret with the server’s public key) or (EC)DHE', '(EC)DHE only for new connections, so always forward secret'],
        ['Server certificate on the wire', 'Readable', 'Encrypted'],
        ['Cipher choices', 'Many, including outdated ones', 'A small set of modern ciphers'],
      ],
    },
    { kind: 'heading', text: 'HSTS: never fall back to plain HTTP' },
    {
      kind: 'text',
      text: 'The next morning, Asha types just `bank.example` into the address bar, without `https://`. The browser may first try plain HTTP, and the site then redirects it to HTTPS. That first request goes out unsealed, and it’s a gap. An attacker can catch it and keep her on plain HTTP for the rest of the visit.\n\n**HSTS** (HTTP Strict Transport Security) closes the gap. The site sends one response header over HTTPS:',
    },
    {
      kind: 'code',
      language: 'http',
      caption: 'max-age is in seconds: 31,536,000 is one year',
      code: 'Strict-Transport-Security: max-age=31536000; includeSubDomains',
    },
    {
      kind: 'text',
      text: 'For the next year, the browser will connect to this domain only over HTTPS. With `includeSubDomains`, the same goes for its subdomains, such as `login.bank.example`. The browser upgrades `http://` links itself before sending anything, and it won’t let the user click past certificate errors.\n\nThe very first visit is still exposed, because the browser hasn’t seen the header yet. So browsers also ship with a built-in **preload list** of domains that should only ever be reached over HTTPS. The Chrome team maintains this list at hstspreload.org. Firefox, Safari and Edge have preload lists based on it ([hstspreload.org](https://hstspreload.org/)). **HSTS turns "please use HTTPS" into "never use anything else".**',
    },
    { kind: 'heading', text: 'Where TLS ends' },
    {
      kind: 'text',
      text: 'In a big office, the courier doesn’t walk up to your desk. Reception signs for the envelope, opens it, and sends the papers up by internal mail. Larger systems work the same way. A **load balancer** spreads incoming requests across many application servers. A **reverse proxy** receives requests on behalf of the servers behind it. One of these, at the edge of the system, holds the certificate and decrypts incoming traffic. It then passes requests on to application servers inside a private network.\n\nThis is called **TLS termination**. It keeps certificates in one place and saves the application servers the work. The trade-off: behind that point, traffic is unencrypted unless it’s encrypted again, like internal mail anyone in the building could read. Many systems do encrypt internal traffic too. See [Load Balancers](lesson:load-balancers) and [Reverse Proxies and API Gateways](lesson:reverse-proxies-and-api-gateways).',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      text: 'Certificates expire and must be renewed. Let’s Encrypt, a free and automated CA run by the nonprofit Internet Security Research Group, issues certificates at no cost. Its default certificates are valid for 90 days. Site owners renew them routinely with an ACME client: software that proves control of the domain and fetches certificates using the ACME protocol ([Let’s Encrypt FAQ](https://letsencrypt.org/docs/faq/)). Lifetimes that short are practical only because renewal is automated. Forgetting to renew a manually managed certificate is still a common cause of outages.',
    },
  ],
  takeaways: [
    'TLS solves three problems: **eavesdropping** (encryption), **tampering** (integrity checks) and **impersonation** (certificates). The envelope, the seal and the ID check.',
    'Slow asymmetric cryptography agrees on keys and signs. Fast symmetric encryption protects the actual data.',
    'A certificate ties a domain name to a public key. It’s trusted through a chain of signatures that ends at a root CA in your device’s trust store.',
    'TLS 1.3 sets up a connection in **one round trip**: ClientHello with a key share, ServerHello with a key share plus encrypted EncryptedExtensions, Certificate, CertificateVerify and Finished, then the client’s Finished.',
    'In TLS 1.3, session keys come from (EC)DHE, which gives forward secrecy. The certificate only proves identity. 0-RTT resumption is faster but can be replayed.',
    'HSTS tells browsers to always use HTTPS for a domain. TLS is often terminated at a load balancer or reverse proxy.',
  ],
  explainIt:
    'HTTPS is HTTP inside TLS, which gives confidentiality, integrity and authentication. In TLS 1.3, the client sends a ClientHello with its supported cipher suites and a temporary, single-use Diffie-Hellman key share. The server replies with its own key share, and both sides work out the same secret without it ever crossing the network. The server then sends its certificate and a CertificateVerify signature, encrypted. The signature proves it holds the private key for a certificate that chains up to a root CA the browser trusts. After both Finished messages, application data flows under fast symmetric encryption, all in one round trip. HSTS makes sure browsers never fall back to plain HTTP.',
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
