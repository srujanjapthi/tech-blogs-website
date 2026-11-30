import type { DiagramSpec } from '@/engine/diagram/types';

/** Showcase diagram on the home page: the life of a single web request. */
export const requestJourney: DiagramSpec = {
  title: 'What happens when you open a website',
  width: 800,
  height: 330,
  nodes: [
    { id: 'browser', label: 'Your browser', kind: 'browser', x: 100, y: 190, info: 'The **client**. It starts every conversation by sending a request.' },
    { id: 'dns', label: 'DNS', sublabel: 'phone book', kind: 'dns', x: 300, y: 70, info: 'Turns a name like `blueprint.dev` into the numeric address of a server.' },
    { id: 'lb', label: 'Load balancer', kind: 'loadbalancer', x: 330, y: 190, w: 140, info: 'Spreads incoming requests across many servers so none gets overwhelmed.' },
    { id: 'app', label: 'App server', kind: 'server', x: 530, y: 190, info: 'Runs the application code that decides what to send back.' },
    { id: 'cache', label: 'Cache', sublabel: 'memory', kind: 'cache', x: 710, y: 100, info: 'Keeps recently used data in memory so it can be returned in about a millisecond.' },
    { id: 'db', label: 'Database', sublabel: 'disk', kind: 'database', x: 710, y: 270, info: 'The permanent home of the data. Reliable, but slower than memory.' },
  ],
  edges: [
    { id: 'browser-dns', from: 'browser', to: 'dns', dashed: true },
    { id: 'browser-lb', from: 'browser', to: 'lb' },
    { id: 'lb-app', from: 'lb', to: 'app' },
    { id: 'app-cache', from: 'app', to: 'cache' },
    { id: 'app-db', from: 'app', to: 'db' },
  ],
  steps: [
    {
      title: 'You type an address',
      caption: 'Your browser knows the *name* of the site, but computers find each other by numeric address.',
      focus: ['browser'],
    },
    {
      title: 'Ask DNS where the site lives',
      caption: 'The browser asks DNS, the internet’s phone book, which turns the name into an IP address.',
      focus: ['browser', 'dns'],
      activeEdges: ['browser-dns'],
      packets: [
        { path: ['browser', 'dns'], label: 'blueprint.dev?' },
        { path: ['dns', 'browser'], label: '203.0.113.7', tone: 'response', delay: 1 },
      ],
    },
    {
      title: 'Send the request',
      caption: 'The request goes to that address, where a **load balancer** greets every visitor.',
      focus: ['browser', 'lb'],
      activeEdges: ['browser-lb'],
      packets: [{ path: ['browser', 'lb'], label: 'GET /' }],
    },
    {
      title: 'Pick a server',
      caption: 'The load balancer hands the request to an app server that has room to spare.',
      focus: ['lb', 'app'],
      activeEdges: ['lb-app'],
      packets: [{ path: ['lb', 'app'], label: 'GET /' }],
    },
    {
      title: 'Check the cache first',
      caption: 'The server looks in the cache, which is fast. This time the data isn’t there: a **cache miss**.',
      focus: ['app', 'cache'],
      activeEdges: ['app-cache'],
      nodeState: { cache: { tone: 'warn', badge: 'miss' } },
      packets: [
        { path: ['app', 'cache'], label: 'page data?' },
        { path: ['cache', 'app'], label: 'not found', tone: 'error', delay: 1 },
      ],
    },
    {
      title: 'Read from the database',
      caption: 'So it reads from the database, which is slower but always has the data, and saves a copy in the cache for next time.',
      focus: ['app', 'db', 'cache'],
      activeEdges: ['app-db'],
      nodeState: { db: { tone: 'busy', badge: '~20 ms' } },
      packets: [
        { path: ['app', 'db'], label: 'SELECT …' },
        { path: ['db', 'app'], label: 'rows', tone: 'data', delay: 1 },
        { path: ['app', 'cache'], label: 'save copy', tone: 'data', delay: 2 },
      ],
    },
    {
      title: 'Send the page back',
      caption: 'The response travels back the way it came. The next visitor gets the cached copy in about a millisecond.',
      focus: ['browser', 'lb', 'app'],
      activeEdges: ['browser-lb', 'lb-app'],
      nodeState: { browser: { tone: 'ok', badge: '200 OK' } },
      packets: [{ path: ['app', 'lb', 'browser'], label: '200 OK', tone: 'response' }],
    },
  ],
};
