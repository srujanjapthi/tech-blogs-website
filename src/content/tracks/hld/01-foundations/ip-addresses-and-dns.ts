import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Addresses and ports diagram ---------- */

const laptop: DiagramNode = {
  id: 'laptop',
  label: 'Laptop',
  sublabel: '192.168.1.20',
  kind: 'browser',
  x: 100,
  y: 160,
  info: 'Your laptop. Its address, `192.168.1.20`, is a **private** address handed out by the home router. It only means something inside your home network.',
};

const router: DiagramNode = {
  id: 'router',
  label: 'Home router',
  sublabel: '198.51.100.7',
  kind: 'gateway',
  x: 272,
  y: 160,
  w: 140,
  info: 'Connects your home network to the internet. It has one **public** address, `198.51.100.7`, which every device in the home shares when talking to the outside world.',
};

const internet: DiagramNode = {
  id: 'internet',
  label: 'Internet',
  sublabel: 'many routers',
  kind: 'internet',
  x: 482,
  y: 160,
  info: 'A huge mesh of networks. A **router** is a device that forwards packets from one network to the next. Each router reads a packet’s destination address and passes it one hop closer to its target.',
};

const webServer: DiagramNode = {
  id: 'web',
  label: 'Web server',
  sublabel: '203.0.113.10',
  kind: 'server',
  x: 690,
  y: 160,
  w: 140,
  info: 'A server with a public address. A web server program on it listens on port 443 for HTTPS connections.',
};

/* ---------- DNS diagrams ---------- */

const browser: DiagramNode = {
  id: 'browser',
  label: 'Browser',
  sublabel: 'has a cache',
  kind: 'browser',
  x: 94,
  y: 122,
  info: 'The browser keeps a small cache of recent DNS answers, so a page that loads many files from the same site only looks the name up once.',
};

const os: DiagramNode = {
  id: 'os',
  label: 'OS resolver',
  sublabel: 'has a cache',
  kind: 'container',
  x: 94,
  y: 270,
  info: 'Part of your operating system, often called the **stub resolver**. Before asking the network, it checks the local `hosts` file. On most systems it also checks its own cache, which every app on the machine shares.',
};

const resolver: DiagramNode = {
  id: 'resolver',
  label: 'DNS resolver',
  sublabel: 'recursive',
  kind: 'dns',
  x: 360,
  y: 186,
  w: 150,
  info: 'The **recursive resolver** is the directory enquiry of DNS. It takes your question and keeps asking other servers until it has the final answer. It’s usually run by your internet provider, or by a public service such as Cloudflare’s `1.1.1.1` or Google’s `8.8.8.8`. It caches every answer it gets.',
};

const root: DiagramNode = {
  id: 'root',
  label: 'Root server',
  sublabel: 'top of the tree',
  kind: 'dns',
  x: 650,
  y: 70,
  w: 150,
  info: 'The top of the DNS tree. It doesn’t know any website’s address, only which servers are responsible for each top-level domain like `.com` or `.org`. There are 13 root server names (`a.root-servers.net` to `m.root-servers.net`), each served by many machines around the world.',
};

const tld: DiagramNode = {
  id: 'tld',
  label: '.com server',
  sublabel: 'top-level domain',
  kind: 'dns',
  x: 650,
  y: 186,
  w: 150,
  info: 'A **TLD** (top-level domain) name server. The `.com` servers know which name servers are responsible for every domain ending in `.com`, but not the addresses inside those domains.',
};

const auth: DiagramNode = {
  id: 'auth',
  label: 'Authoritative',
  sublabel: 'ns1.example.com',
  kind: 'dns',
  x: 650,
  y: 302,
  w: 150,
  info: 'The **authoritative name server** for `example.com`: the domain’s own official listing. It holds the actual records, set by the domain’s owner, usually through a DNS hosting provider. Its answers are the source of truth.',
};

const otherUser: DiagramNode = {
  id: 'other',
  label: 'Another user',
  sublabel: 'same resolver',
  kind: 'browser',
  x: 100,
  y: 186,
  w: 150,
  info: 'Your neighbor. Their computer uses the same recursive resolver as yours, for example because you share an internet provider.',
};

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Meera wants to call her friend Kabir. She doesn’t know his number by heart, and she doesn’t need to. She taps his name, her phone finds the number in her contacts, and the call goes through. The phone network never sees the name "Kabir". It only understands numbers.\n\nThe internet works the same way. In the last lesson, Ravi’s browser sent a request "to the server". But billions of devices are connected to the internet, so how does a request find the right one? Every device needs a number, an **address**. And people need a way to reach those addresses without memorizing numbers.\n\nThis lesson covers both halves. **IP addresses** are the numbers computers use. **DNS** is the system that turns a name like `example.com` into one of those numbers.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'Phone numbers, extensions and contacts',
      text: 'An IP address is like a phone number: it gets you to the right machine. A port is like an office extension. The main number reaches the building, and the extension picks the desk.\n\nDNS works like your phone’s contact list, backed by a directory enquiry service. Usually the number is already saved, and you get it instantly. When it isn’t, you call directory enquiry, and the operator does the searching and comes back with the number.',
    },
    {
      kind: 'terms',
      items: [
        { term: 'IP address', meaning: 'A number that identifies a device on a network, such as `203.0.113.10`. Data crosses a network in small chunks called **packets**, and each packet carries its destination address, like the address on an envelope.' },
        { term: 'Port', meaning: 'A number from 0 to 65535 that picks one program on a machine. Web servers usually listen on port `443` for HTTPS, the encrypted form of the web’s request format (see [HTTPS and TLS](lesson:https-and-tls)).' },
        { term: 'DNS', meaning: 'The Domain Name System: a worldwide directory, spread across many servers, that maps names like `www.example.com` to IP addresses.' },
        { term: 'Resolver', meaning: 'A server that answers DNS questions for you by asking other DNS servers. It caches the answers: it keeps a copy to reuse when someone asks the same question.' },
        { term: 'Authoritative server', meaning: 'The DNS server that holds the official records for a domain.' },
        { term: 'TTL', meaning: 'Time to live: how many seconds a DNS answer may be cached before it must be looked up again.' },
      ],
    },
    { kind: 'heading', text: 'IP addresses: IPv4 and IPv6' },
    {
      kind: 'text',
      text: 'Every device on the internet is reached through an **IP address**, and two versions are in use today.\n\nA bit is a single 0 or 1. **IPv4** addresses are 32 bits long, written as four numbers from 0 to 255 separated by dots. That allows about 4.3 billion addresses. It sounded like plenty once, but it turned out to be too few, and new IPv4 addresses have effectively run out. IANA is the body that hands out large address blocks to the five regional internet registries. It gave out its last free IPv4 blocks on February 3, 2011.\n\n**IPv6** addresses are 128 bits long. That’s enough that running out isn’t a practical concern.',
    },
    {
      kind: 'table',
      columns: ['Aspect', 'IPv4', 'IPv6'],
      rows: [
        ['Length', '32 bits', '128 bits'],
        ['Written as', 'Four decimal numbers (0–255) separated by dots', 'Eight groups of hexadecimal digits (base 16: the digits 0–9 plus a–f) separated by colons; a run of all-zero groups can be shortened to `::`'],
        ['Example', '`203.0.113.10`', '`2001:db8::10` (short for `2001:0db8:0000:0000:0000:0000:0000:0010`)'],
        ['Number of addresses', 'About 4.3 billion (2^32)', 'About 3.4 × 10^38 (2^128)'],
      ],
    },
    {
      kind: 'callout',
      tone: 'note',
      text: 'The addresses in this course come from ranges set aside for documentation (`192.0.2.x`, `198.51.100.x`, `203.0.113.x` and `2001:db8::`), so they never point at a real machine.',
    },
    { kind: 'heading', text: 'Ports: which program on the machine' },
    {
      kind: 'text',
      text: 'One server can run many programs at once: a web server, a database, a remote login service. The IP address gets a packet to the right machine. The **port** gets it to the right program, the way an extension gets a call to the right desk. Well-known services have standard ports: `80` for HTTP, `443` for HTTPS, `22` for SSH (remote login) and `53` for DNS. Databases have defaults too, such as `5432` for PostgreSQL, a popular open-source database.\n\nThe client uses a port as well. A connection is an ongoing conversation with one program on another machine, and the next lesson shows how one is opened. When your browser opens a connection, the operating system picks a temporary port for it, such as `51514`. Replies come back to that port, so they reach the browser and not some other program.\n\n**The address finds the machine. The port finds the program.**',
    },
    { kind: 'heading', text: 'Public and private addresses' },
    {
      kind: 'text',
      text: 'Some ranges of IPv4 addresses are **private**: `10.x.x.x`, `172.16.x.x` to `172.31.x.x`, and `192.168.x.x`. Any network can use them inside, so millions of homes and offices reuse the very same ones. They can’t be reached directly from the internet. A **public** address is unique worldwide and reachable from anywhere.\n\nOpen your laptop’s Wi-Fi details at home and you’ll often see something like `192.168.1.20`. Your neighbor’s laptop may have exactly the same address. That’s fine, because neither address is used outside its own home.\n\nThe box that makes this work is your home router. It connects your home network to your internet provider, has one public address, and gives each device inside a private one. When a device talks to the internet, the router swaps the private address for its public one. It remembers the swap, so it can pass the reply back to the right device. This is called **NAT** (network address translation).',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'A packet leaves home and comes back',
        width: 800,
        height: 290,
        nodes: [laptop, router, internet, webServer],
        edges: [
          { id: 'l-r', from: 'laptop', to: 'router' },
          { id: 'r-i', from: 'router', to: 'internet' },
          { id: 'i-w', from: 'internet', to: 'web' },
        ],
        groups: [{ id: 'home', label: 'Home network (private addresses)', x: 20, y: 70, w: 340, h: 180 }],
        steps: [
          {
            title: 'Every device has an address',
            caption: 'The laptop has a **private** address from the home router. The router has one **public** address for the whole home. The web server has its own public address. Let’s follow one packet from the laptop to the server and back.',
            nodeState: {
              laptop: { badge: 'private' },
              router: { badge: 'public' },
              web: { badge: 'public' },
            },
          },
          {
            title: 'The laptop sends a packet',
            caption: 'The laptop wants the HTTPS service on `203.0.113.10`, so it sends a packet to port `443`. Its operating system picked a temporary source port, `51514`, so the reply can find its way back to the right app.',
            focus: ['laptop', 'router'],
            activeEdges: ['l-r'],
            packets: [{ path: ['laptop', 'router'], label: 'to :443' }],
            inspect: [{ label: 'Packet addresses', content: 'from  192.168.1.20 : 51514\nto    203.0.113.10 : 443' }],
          },
          {
            title: 'The router swaps the source address',
            caption: 'A private address means nothing on the internet, so the router replaces the "from" address with its own public one, often with a different port too. It writes the swap into a table, so it can recognize the reply.',
            focus: ['router'],
            nodeState: { router: { tone: 'busy', badge: 'NAT' } },
            inspect: [
              { label: 'Packet addresses (rewritten)', content: 'from  198.51.100.7 : 40001\nto    203.0.113.10 : 443' },
              { label: 'Router’s NAT table', content: 'public port   private address\n40001     ->  192.168.1.20 : 51514' },
            ],
          },
          {
            title: 'Across the internet',
            caption: 'Routers along the way read only the destination address. Each one forwards the packet one hop closer, until it reaches the network that owns `203.0.113.10`.',
            focus: ['router', 'internet', 'web'],
            activeEdges: ['r-i', 'i-w'],
            packets: [{ path: ['router', 'internet', 'web'], label: 'to :443' }],
          },
          {
            title: 'Port 443 picks the program',
            caption: 'The server’s operating system sees destination port `443` and hands the packet to the program listening there: the web server. A database on the same machine, listening on another port, never sees it.',
            focus: ['web'],
            nodeState: { web: { tone: 'busy', badge: 'port 443' } },
          },
          {
            title: 'The reply goes to the public address',
            caption: 'The server replies to the address the packet came from. It only ever saw the router’s public address, so that’s where the reply goes.',
            focus: ['web', 'internet', 'router'],
            activeEdges: ['i-w', 'r-i'],
            packets: [{ path: ['web', 'internet', 'router'], label: 'to :40001', tone: 'response' }],
            inspect: [{ label: 'Packet addresses', content: 'from  203.0.113.10 : 443\nto    198.51.100.7 : 40001' }],
          },
          {
            title: 'The router delivers it home',
            caption: 'The router looks up port `40001` in its table. It changes the destination back to the laptop’s private address and port, and passes the packet on. The server never saw the private address, and the laptop never noticed the swap.',
            focus: ['router', 'laptop'],
            activeEdges: ['l-r'],
            nodeState: { laptop: { tone: 'ok', badge: 'reply' } },
            packets: [{ path: ['router', 'laptop'], label: 'to :51514', tone: 'response' }],
            inspect: [{ label: 'Packet addresses (rewritten)', content: 'from  203.0.113.10 : 443\nto    192.168.1.20 : 51514' }],
          },
        ],
      },
    },
    {
      kind: 'callout',
      tone: 'real-world',
      text: 'Data centers use the same idea for safety. Usually only the front door of a system has a public address. One example is a load balancer, a component that spreads traffic across servers (covered in [Load Balancers](lesson:load-balancers)). Application servers and databases get private addresses, so nobody on the internet can even try to connect to them directly.',
    },
    { kind: 'heading', text: 'DNS: from a name to an address' },
    {
      kind: 'text',
      text: 'People remember `www.example.com`, not `203.0.113.10`. Names also let a site move to new servers without everyone learning a new number, the way a shop can change its phone number and you can still find it by name. **DNS** is the directory that connects names to numbers.\n\nYou’ll see the word **cache** a lot below. A cache is a saved copy of a recent answer, like a number saved in your contacts. It lets the next identical question be answered at once, without looking it up again. Finding the answer there is a **cache hit**. Not finding it is a **cache miss**.\n\nNo single server could hold every name on the internet, so DNS is split into a tree. The **root** servers know who runs each top-level domain (`.com`, `.org`, `.in`). The **`.com`** servers know who runs each `.com` domain. The domain’s **authoritative** server knows the actual addresses. A **recursive resolver** walks this tree for you.',
    },
    {
      kind: 'table',
      caption: 'Your phone and DNS, side by side.',
      columns: ['On your phone', 'In DNS'],
      rows: [
        ['Your contact list: numbers you saved earlier', 'The caches in your browser and operating system'],
        ['Directory enquiry: you ask once, and it does the searching', 'The recursive resolver'],
        ['The directories that say where to look next', 'The root and `.com` servers'],
        ['The business’s own official listing', 'The authoritative name server'],
      ],
    },
    {
      kind: 'text',
      text: 'Here’s a lookup for `www.example.com` when nothing is cached yet. Every hop is one question or one answer.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Looking up www.example.com from scratch',
        width: 800,
        height: 370,
        nodes: [browser, os, resolver, root, tld, auth],
        edges: [
          { id: 'b-o', from: 'browser', to: 'os' },
          { id: 'o-r', from: 'os', to: 'resolver' },
          { id: 'r-root', from: 'resolver', to: 'root' },
          { id: 'r-tld', from: 'resolver', to: 'tld' },
          { id: 'r-auth', from: 'resolver', to: 'auth' },
        ],
        groups: [{ id: 'computer', label: 'Your computer', x: 14, y: 40, w: 160, h: 290 }],
        steps: [
          {
            title: 'Check the browser’s cache',
            caption: 'You type `https://www.example.com`. To connect, the browser needs an IP address, so it first checks its own small cache of recent lookups. This is your first visit, so there’s nothing there.',
            focus: ['browser'],
            nodeState: { browser: { tone: 'warn', badge: 'cache miss' } },
            inspect: [{ label: 'Browser DNS cache', content: 'www.example.com   (no entry)' }],
          },
          {
            title: 'Ask the operating system',
            caption: 'The browser asks the operating system. The OS checks its `hosts` file, a small text file where names can be pinned to addresses by hand. On most systems it also checks its own cache, which every app on the computer shares. Still nothing.',
            focus: ['browser', 'os'],
            activeEdges: ['b-o'],
            nodeState: { os: { tone: 'warn', badge: 'cache miss' } },
            packets: [{ path: ['browser', 'os'], label: 'www.example.com?' }],
          },
          {
            title: 'Ask the recursive resolver',
            caption: 'The OS sends the question across the network to its **recursive resolver**, usually over UDP port `53`. UDP sends a single packet without setting up a connection first, which suits a short question and answer. (The next lesson compares it with TCP.) The resolver promises a final answer. It checks its cache first, but nobody has asked it for this name recently.',
            focus: ['os', 'resolver'],
            activeEdges: ['o-r'],
            nodeState: { resolver: { tone: 'warn', badge: 'cache miss' } },
            packets: [{ path: ['os', 'resolver'], label: 'www.example.com?' }],
            inspect: [{ label: 'DNS query', content: ';; QUESTION SECTION:\n;www.example.com.        IN  A\n\n(A = "give me the IPv4 address")' }],
          },
          {
            title: 'Start at the root',
            caption: 'The resolver starts at the top of the tree. It knows the root servers’ addresses because they’re built into its configuration. It asks a root server the same question.',
            focus: ['resolver', 'root'],
            activeEdges: ['r-root'],
            nodeState: { resolver: { tone: 'busy', badge: 'resolving' } },
            packets: [{ path: ['resolver', 'root'], label: 'www.example.com?' }],
          },
          {
            title: 'The root points to .com',
            caption: 'The root server doesn’t know the address. It answers with a **referral**: "I don’t know, but these servers handle `.com`." The `NS` (name server) lines in the reply name them. Referrals like this rarely change, so they come with a long TTL: 172,800 seconds, which is two days.',
            focus: ['resolver', 'root'],
            activeEdges: ['r-root'],
            nodeState: { resolver: { tone: 'busy', badge: 'resolving' } },
            packets: [{ path: ['root', 'resolver'], label: 'ask .com', tone: 'data' }],
            inspect: [
              {
                label: 'Root’s reply (a referral)',
                content: ';; AUTHORITY SECTION:\ncom.   172800  IN  NS  a.gtld-servers.net.\ncom.   172800  IN  NS  b.gtld-servers.net.\n...\n;; plus the addresses of these servers',
              },
            ],
          },
          {
            title: 'Ask a .com server',
            caption: 'The resolver repeats the question to one of the `.com` servers it was just told about.',
            focus: ['resolver', 'tld'],
            activeEdges: ['r-tld'],
            nodeState: { resolver: { tone: 'busy', badge: 'resolving' } },
            packets: [{ path: ['resolver', 'tld'], label: 'www.example.com?' }],
          },
          {
            title: 'The .com server points to example.com',
            caption: 'Another referral: "`example.com` is handled by `ns1.example.com` and `ns2.example.com`." Those names sit inside `example.com` itself. To find `ns1.example.com`, the resolver would have to ask `ns1.example.com`: a loop. So the reply also includes their addresses, called **glue**.',
            focus: ['resolver', 'tld'],
            activeEdges: ['r-tld'],
            nodeState: { resolver: { tone: 'busy', badge: 'resolving' } },
            packets: [{ path: ['tld', 'resolver'], label: 'ask ns1', tone: 'data' }],
            inspect: [
              {
                label: '.com server’s reply (a referral)',
                content: ';; AUTHORITY SECTION:\nexample.com.     172800 IN NS ns1.example.com.\nexample.com.     172800 IN NS ns2.example.com.\n;; ADDITIONAL SECTION (glue):\nns1.example.com. 172800 IN A  198.51.100.53\nns2.example.com. 172800 IN A  198.51.100.54',
              },
            ],
          },
          {
            title: 'Ask the authoritative server',
            caption: 'The resolver asks `ns1.example.com` at `198.51.100.53`. This server holds the domain’s real records, set by whoever owns `example.com`.',
            focus: ['resolver', 'auth'],
            activeEdges: ['r-auth'],
            nodeState: { resolver: { tone: 'busy', badge: 'resolving' } },
            packets: [{ path: ['resolver', 'auth'], label: 'www.example.com?' }],
          },
          {
            title: 'The real answer',
            caption: 'The authoritative server replies with the address, flagged as an **authoritative answer** (`aa`). The `300` is the TTL: anyone may cache this answer for 300 seconds (five minutes).',
            focus: ['resolver', 'auth'],
            activeEdges: ['r-auth'],
            nodeState: { auth: { tone: 'ok', badge: 'answer' } },
            packets: [{ path: ['auth', 'resolver'], label: '203.0.113.10', tone: 'response' }],
            inspect: [
              {
                label: 'Authoritative reply',
                content: ';; flags: qr aa\n;; ANSWER SECTION:\nwww.example.com.   300   IN   A   203.0.113.10',
              },
            ],
          },
          {
            title: 'The resolver caches and replies',
            caption: 'The resolver stores everything it learned, each entry with its own expiry time. Then it sends the final answer back to your computer. The next person who asks it for this name gets an instant answer.',
            focus: ['resolver', 'os'],
            activeEdges: ['o-r'],
            nodeState: { resolver: { tone: 'ok', badge: 'cached' } },
            packets: [{ path: ['resolver', 'os'], label: '203.0.113.10', tone: 'response' }],
            inspect: [
              {
                label: 'Resolver cache',
                content: 'www.example.com.  A   203.0.113.10   expires in 300 s\nexample.com.      NS  ns1, ns2       expires in 2 days\ncom.              NS  a.gtld-...     expires in 2 days',
              },
            ],
          },
          {
            title: 'The answer reaches the browser',
            caption: 'The operating system caches the answer for other apps and passes it to the browser, which caches it too. Every layer now knows the address.',
            focus: ['os', 'browser'],
            activeEdges: ['b-o'],
            nodeState: { os: { tone: 'ok', badge: 'cached' }, browser: { tone: 'ok', badge: 'cached' } },
            packets: [{ path: ['os', 'browser'], label: '203.0.113.10', tone: 'response' }],
          },
          {
            title: 'Now the browser can connect',
            caption: 'With the address in hand, the browser can open a connection to `203.0.113.10` on port `443`. That took four network round trips: one to the resolver and three from the resolver to other servers. Caching is what lets almost every later lookup skip most of them.',
            focus: ['browser'],
            nodeState: { browser: { tone: 'ok', badge: '203.0.113.10', note: 'connects to port 443' } },
          },
        ],
      },
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'Recursive and iterative',
      text: 'Your computer asks the resolver a **recursive** question: "find the final answer for me", the way you’d ask directory enquiry. The resolver asks the root, `.com` and authoritative servers **iterative** questions. Each one either answers or says who to ask next.\n\nThis is simplified. Real resolvers try another server if one doesn’t respond. Many send each server only the part of the name it needs. Clients often ask for the IPv4 (`A`) and IPv6 (`AAAA`) addresses at the same time.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Public resolvers',
      text: 'You don’t have to use your internet provider’s resolver. Google runs a public one at `8.8.8.8`. Cloudflare launched `1.1.1.1` on April 1, 2018, and described it as a privacy-first DNS service ([Cloudflare blog](https://blog.cloudflare.com/announcing-1111/)). It promised never to write the querying IP addresses to disk, and to wipe all logs within 24 hours. Privacy is a selling point because a recursive resolver sees every name its users look up.',
    },
    { kind: 'heading', text: 'Caching makes DNS fast' },
    {
      kind: 'text',
      text: 'In practice, a full walk from the root is rare. One resolver serves many users, so popular names are almost always cached, and the root and `.com` referrals stay cached for days. Here’s what happens next for your neighbor, who uses the same resolver.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Later lookups, using the cache',
        width: 800,
        height: 370,
        nodes: [otherUser, resolver, root, tld, auth],
        edges: [
          { id: 'u-r', from: 'other', to: 'resolver' },
          { id: 'r-root', from: 'resolver', to: 'root' },
          { id: 'r-tld', from: 'resolver', to: 'tld' },
          { id: 'r-auth', from: 'resolver', to: 'auth' },
        ],
        steps: [
          {
            title: 'One minute later',
            caption: 'Sixty seconds after your lookup, your neighbor asks the same resolver for `www.example.com`. Watch how many other servers the resolver has to contact this time.',
            focus: ['other', 'resolver'],
            activeEdges: ['u-r'],
            packets: [{ path: ['other', 'resolver'], label: 'www.example.com?' }],
          },
          {
            title: 'Answered straight from the cache',
            caption: 'The resolver has a valid cached answer, so it replies at once without contacting any other server. Notice the TTL. It passes on the time *remaining* (240 s), so caches further down can’t keep the answer longer than the original 300 s.',
            focus: ['other', 'resolver'],
            activeEdges: ['u-r'],
            nodeState: { resolver: { tone: 'ok', badge: 'cache hit' } },
            packets: [{ path: ['resolver', 'other'], label: '203.0.113.10', tone: 'response' }],
            inspect: [{ label: 'Resolver’s reply', content: ';; ANSWER SECTION:\nwww.example.com.   240   IN   A   203.0.113.10' }],
          },
          {
            title: 'Five minutes after the first lookup',
            caption: 'The 300 seconds are up and the entry for `www.example.com` expires. The referrals for `.com` and `example.com` are still valid: they last two days.',
            focus: ['resolver'],
            nodeState: { resolver: { tone: 'warn', badge: 'A expired' } },
            inspect: [
              {
                label: 'Resolver cache',
                content: 'www.example.com.  A   (expired, removed)\nexample.com.      NS  ns1, ns2   expires in ~2 days\ncom.              NS  a.gtld-... expires in ~2 days',
              },
            ],
          },
          {
            title: 'Someone asks again',
            caption: 'A new question for the same name arrives. This time the resolver has to look it up again.',
            focus: ['other', 'resolver'],
            activeEdges: ['u-r'],
            nodeState: { resolver: { tone: 'warn', badge: 'cache miss' } },
            packets: [{ path: ['other', 'resolver'], label: 'www.example.com?' }],
          },
          {
            title: 'Straight to the authoritative server',
            caption: 'The resolver still knows who is authoritative for `example.com`, so it skips the root server and the `.com` server entirely and asks `ns1.example.com` directly. One round trip instead of three.',
            focus: ['resolver', 'auth'],
            activeEdges: ['r-auth'],
            nodeState: {
              resolver: { tone: 'busy', badge: 'resolving' },
              root: { badge: 'skipped' },
              tld: { badge: 'skipped' },
            },
            packets: [{ path: ['resolver', 'auth'], label: 'www.example.com?' }],
          },
          {
            title: 'A fresh answer',
            caption: 'The authoritative server answers with the record, and a full TTL of 300 seconds. If the domain owner had changed the address in the meantime, this answer would carry the new one.',
            focus: ['resolver', 'auth'],
            activeEdges: ['r-auth'],
            nodeState: { auth: { tone: 'ok', badge: 'answer' } },
            packets: [{ path: ['auth', 'resolver'], label: '203.0.113.10', tone: 'response' }],
            inspect: [{ label: 'Authoritative reply', content: ';; flags: qr aa\n;; ANSWER SECTION:\nwww.example.com.   300   IN   A   203.0.113.10' }],
          },
          {
            title: 'Cached again for 300 seconds',
            caption: 'The resolver caches the answer for another 300 seconds and passes it on. Until it expires, everyone who uses this resolver gets an instant answer. It’s also why a changed address reaches people only as old copies expire.',
            focus: ['resolver', 'other'],
            activeEdges: ['u-r'],
            nodeState: { resolver: { tone: 'ok', badge: 'cached' }, other: { tone: 'ok', badge: '203.0.113.10' } },
            packets: [{ path: ['resolver', 'other'], label: '203.0.113.10', tone: 'response' }],
            inspect: [
              {
                label: 'Resolver cache',
                content: 'www.example.com.  A   203.0.113.10   expires in 300 s\nexample.com.      NS  ns1, ns2       expires in ~2 days\ncom.              NS  a.gtld-...     expires in ~2 days',
              },
            ],
          },
        ],
      },
    },
    { kind: 'heading', text: 'DNS record types' },
    {
      kind: 'text',
      text: 'A domain’s authoritative server holds a set of **records**, like the lines of a business’s official listing: one for the address, one for email, and so on. Each record has a name, a TTL, a class (almost always `IN`, for internet), a type and a value:',
    },
    {
      kind: 'code',
      language: 'dns',
      caption: 'Anatomy of a DNS record',
      code: '; name              TTL    class  type   value\nwww.example.com.    300    IN     A      203.0.113.10',
    },
    {
      kind: 'table',
      caption: 'The record types you’ll meet most often.',
      columns: ['Type', 'What it holds', 'Example'],
      rows: [
        ['`A`', 'An IPv4 address for the name', '`www.example.com. 300 IN A 203.0.113.10`'],
        ['`AAAA`', 'An IPv6 address for the name', '`www.example.com. 300 IN AAAA 2001:db8::10`'],
        ['`CNAME`', 'An alias: "this name is really that other name; look that one up instead"', '`shop.example.com. 3600 IN CNAME shops.example.net.`'],
        ['`MX`', 'The mail servers for the domain, with a priority (lower is preferred)', '`example.com. 3600 IN MX 10 mail.example.com.`'],
        ['`NS`', 'The authoritative name servers for the domain', '`example.com. 86400 IN NS ns1.example.com.`'],
        ['`TXT`', 'Free text, used for things like proving you own a domain and email security policies. The example is an SPF record, which lists the servers allowed to send email for the domain; `-all` means none are.', '`example.com. 3600 IN TXT "v=spf1 -all"`'],
      ],
    },
    {
      kind: 'text',
      text: 'One name can have several records of the same type. If `www.example.com` has three `A` records, the answer lists three addresses. The client connects to one of them, and often tries another if that one doesn’t respond. Many DNS servers also rotate the order of the list from one answer to the next, so different users start with different servers. This simple way of spreading traffic is called **DNS round robin**. [Load Balancers](lesson:load-balancers) covers more precise ways.',
    },
    {
      kind: 'code',
      language: 'dns',
      caption: 'One name, three servers',
      code: 'www.example.com.   300   IN   A   203.0.113.10\nwww.example.com.   300   IN   A   203.0.113.11\nwww.example.com.   300   IN   A   203.0.113.12',
    },
    {
      kind: 'callout',
      tone: 'warning',
      text: 'A name that has a `CNAME` can’t have any other records. That’s why you usually can’t put a `CNAME` on the bare domain (`example.com`), which must also have `NS` records. Many DNS providers offer their own workaround for this, under names such as "ALIAS" or "CNAME flattening".',
    },
    { kind: 'heading', text: 'TTL: fresh answers or fast answers' },
    {
      kind: 'text',
      text: 'Here’s where DNS differs from your contacts. A saved contact stays until you delete it, but every DNS answer expires. Why? Because addresses change. If a cached copy lived forever, everyone holding it would keep going to a site’s old server long after the site moved.\n\nThe domain owner chooses each record’s TTL. The choice is a trade-off between how quickly changes take effect and how much work caching saves.',
    },
    {
      kind: 'table',
      columns: ['Aspect', 'Short TTL (e.g. 60 s)', 'Long TTL (e.g. 86,400 s, one day)'],
      rows: [
        ['Changes reach users', 'Within about a minute', 'Can take up to a day'],
        ['Load on authoritative servers', 'Higher: caches ask again every minute', 'Lower: most questions are answered from caches'],
        ['Lookup speed for users', 'More cache misses, so more slow lookups', 'Almost always a fast cached answer'],
        ['Good for', 'Records you may need to change quickly, like during a move to new servers or a failover (switching traffic to a backup when the main server fails)', 'Records that rarely change, like `NS` and `MX`'],
      ],
    },
    { kind: 'heading', text: 'What "DNS propagation" really means' },
    {
      kind: 'text',
      text: 'When you change a DNS record, the authoritative server has the new value immediately. But resolvers around the world keep the old answer until their cached copy expires, which can take up to the old TTL. People call this "propagation", but nothing is being pushed anywhere. During that window, some users reach the old address and some reach the new one.\n\n**Nothing is pushed. Old copies expire, and caches ask again.**',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'When nobody can reach the authoritative servers',
      text: 'On October 4, 2021, Facebook’s services went offline worldwide. Meta’s engineering write-up explains the DNS part. A maintenance command accidentally cut the connections between its data centers. Networks use a protocol called BGP to tell each other which addresses they can reach. Meta’s DNS servers are designed to stop announcing their addresses through BGP when they can’t reach the data centers, so they did. The DNS servers were still running, but no resolver could reach them, so nobody could look up Meta’s names ([Engineering at Meta](https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/)).',
    },
    {
      kind: 'think',
      question: 'You plan to move your website to a new server next week. Your `A` record has a TTL of 86,400 seconds (one day). What should you do, and in what order?',
      answer:
        'First, today, lower the TTL to something short, such as 300 seconds. Second, wait at least one full old TTL (a day), so every cache has picked up the short TTL. Third, change the `A` record to the new server’s address. Caches now update within about five minutes. Fourth, keep the old server running for a while longer, because some clients and resolvers hold answers longer than they should. Finally, once traffic has moved, raise the TTL again.',
    },
  ],
  takeaways: [
    'An **IP address** finds the machine. A **port** finds the program on it (HTTPS uses `443`).',
    'IPv4 addresses are 32 bits and have run out. IPv6 addresses are 128 bits. Private addresses work only inside a network, and NAT lets many devices share one public address.',
    'A DNS lookup checks the browser cache, then the OS, then a recursive resolver, which asks the root, the TLD servers and finally the authoritative server.',
    'Every DNS answer has a **TTL**, and caches at every layer keep it until then. That’s why DNS is fast, and why changes take time to reach everyone.',
    'Common records: `A` (IPv4), `AAAA` (IPv6), `CNAME` (alias), `MX` (mail), `NS` (name servers), `TXT` (text).',
  ],
  explainIt:
    'Computers find each other by IP address, and a port picks the program on the machine, like 443 for HTTPS. DNS turns a name into an address: the browser checks its cache, then the operating system, then asks a recursive resolver. If the resolver has nothing cached, it asks a root server, which refers it to the .com servers. Those refer it to the domain’s authoritative server, which returns the record. Every answer has a TTL, and each layer caches it until it expires. That makes lookups fast, but a DNS change only reaches everyone once the old cached copies expire.',
  references: [
    {
      title: 'RFC 1034: Domain Names - Concepts and Facilities',
      url: 'https://www.rfc-editor.org/rfc/rfc1034',
      source: 'IETF',
      note: 'The original 1987 description of DNS: the tree, resolvers and caching. Dense but foundational.',
    },
    {
      title: 'Announcing 1.1.1.1: the fastest, privacy-first consumer DNS service',
      url: 'https://blog.cloudflare.com/announcing-1111/',
      source: 'Cloudflare blog',
      note: 'Why a company runs a public recursive resolver, and what it promises about privacy.',
    },
    {
      title: 'More details about the October 4 outage',
      url: 'https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/',
      source: 'Engineering at Meta',
      note: 'A short, readable account of how DNS and routing took a global service offline.',
    },
  ],
});
