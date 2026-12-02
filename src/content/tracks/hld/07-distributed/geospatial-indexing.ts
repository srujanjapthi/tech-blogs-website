import { defineLesson } from '@/content/types';
import type { DiagramEdge, DiagramNode } from '@/engine/diagram/types';

/* ---------- Shared nodes ---------- */

const riderApp: DiagramNode = {
  id: 'rider',
  label: 'Rider app',
  sublabel: 'phone with GPS',
  kind: 'mobile',
  x: 110,
  y: 200,
  w: 140,
  info: 'Priya’s phone. It knows where she is from GPS and asks the backend which drivers are close by.',
};

/* ---------- The naive scan ---------- */

const scanApp: DiagramNode = {
  id: 'app',
  label: 'App server',
  sublabel: 'builds the query',
  kind: 'server',
  x: 380,
  y: 200,
  w: 150,
  info: 'Turns "drivers within 2 km" into a SQL query on the drivers table.',
};

const scanDb: DiagramNode = {
  id: 'db',
  label: 'Database',
  sublabel: 'index on latitude',
  kind: 'database',
  x: 660,
  y: 200,
  w: 170,
  info: 'A relational database with a `drivers` table that holds each driver’s latitude and longitude. It has an ordinary [B-tree index](lesson:database-indexes) on the `lat` column.',
};

const scanEdges: DiagramEdge[] = [
  { id: 'r-app', from: 'rider', to: 'app' },
  { id: 'app-db', from: 'app', to: 'db' },
];

/* ---------- Geohash encoding ---------- */

const point: DiagramNode = {
  id: 'pt',
  label: 'Rider location',
  sublabel: '12.9716, 77.5946',
  kind: 'user',
  x: 120,
  y: 200,
  w: 170,
  info: 'The point we want to encode: Priya’s position in central Bengaluru, latitude 12.9716 and longitude 77.5946.',
};

const lonRange: DiagramNode = {
  id: 'lon',
  label: 'Longitude range',
  sublabel: 'west ↔ east',
  kind: 'generic',
  x: 410,
  y: 80,
  w: 180,
  info: 'The range of longitudes that still contains the point. It starts as the whole world, −180 to 180, and is cut in half on every odd-numbered bit.',
};

const latRange: DiagramNode = {
  id: 'lat',
  label: 'Latitude range',
  sublabel: 'south ↔ north',
  kind: 'generic',
  x: 410,
  y: 320,
  w: 180,
  info: 'The range of latitudes that still contains the point. It starts at −90 to 90 and is cut in half on every even-numbered bit.',
};

const bitString: DiagramNode = {
  id: 'bits',
  label: 'Bit string',
  sublabel: 'one bit per halving',
  kind: 'file',
  x: 680,
  y: 140,
  w: 170,
  info: 'Collects one bit for every halving: 0 for the lower half (west or south), 1 for the upper half (east or north). Longitude and latitude bits take turns.',
};

const geohashOut: DiagramNode = {
  id: 'hash',
  label: 'Geohash',
  sublabel: '5 bits per char',
  kind: 'generic',
  x: 680,
  y: 290,
  w: 170,
  hidden: true,
  info: 'Every 5 bits become one base32 character. The longer the string, the smaller the cell it names.',
};

const encodeEdges: DiagramEdge[] = [
  { id: 'pt-lon', from: 'pt', to: 'lon' },
  { id: 'pt-lat', from: 'pt', to: 'lat' },
  { id: 'lon-bits', from: 'lon', to: 'bits' },
  { id: 'lat-bits', from: 'lat', to: 'bits' },
  { id: 'bits-hash', from: 'bits', to: 'hash', hidden: true },
];

/* ---------- Nearby query with geohash ---------- */

const locService: DiagramNode = {
  id: 'svc',
  label: 'Location service',
  sublabel: 'finds nearby drivers',
  kind: 'service',
  x: 400,
  y: 200,
  w: 180,
  info: 'Answers "who is near this point?". It works out geohash cells, asks the index for drivers in those cells, then checks exact distances.',
};

const geoIndex: DiagramNode = {
  id: 'idx',
  label: 'Geo index',
  sublabel: 'drivers by cell',
  kind: 'database',
  x: 670,
  y: 200,
  w: 160,
  info: 'Stores each driver with the geohash of their position, indexed so all drivers in one cell come back quickly. It could be a SQL table with an ordinary index on the cell column, or Redis.',
};

const queryEdges: DiagramEdge[] = [
  { id: 'r-svc', from: 'rider', to: 'svc' },
  { id: 'svc-idx', from: 'svc', to: 'idx' },
];

/* ---------- Quadtree ---------- */

const qRoot: DiagramNode = {
  id: 'root',
  label: 'Whole map',
  sublabel: 'x 0–100, y 0–100',
  kind: 'generic',
  x: 100,
  y: 210,
  w: 160,
  info: 'The root of the quadtree: one cell covering the whole map. In this simplified example the map is a flat 100 × 100 square, and a cell may hold at most 4 points.',
};

const quad = (id: string, label: string, sublabel: string, x: number, y: number, info: string): DiagramNode => ({
  id,
  label,
  sublabel,
  kind: 'generic',
  x,
  y,
  w: 170,
  hidden: true,
  info,
});

const qNW = quad('nw', 'NW quadrant', 'x 0–50, y 50–100', 340, 50, 'The top-left quarter of the map. It holds no points, so it stays one large leaf.');
const qNE = quad('ne', 'NE quadrant', 'x 50–100, y 50–100', 340, 150, 'The top-right quarter: our "downtown", where most points are. It fills up first and splits again.');
const qSW = quad('sw', 'SW quadrant', 'x 0–50, y 0–50', 340, 280, 'The bottom-left quarter. It holds a single point, P3, and never needs to split.');
const qSE = quad('se', 'SE quadrant', 'x 50–100, y 0–50', 340, 380, 'The bottom-right quarter. It’s empty.');

const qNENW = quad('ne-nw', 'NE › NW', 'x 50–75, y 75–100', 620, 50, 'A small cell inside downtown. It ends up holding P1 and P6.');
const qNENE = quad('ne-ne', 'NE › NE', 'x 75–100, y 75–100', 620, 140, 'A small cell inside downtown. It holds P4 and P5.');
const qNESW = quad('ne-sw', 'NE › SW', 'x 50–75, y 50–75', 620, 230, 'A small cell inside downtown. It’s empty.');
const qNESE = quad('ne-se', 'NE › SE', 'x 75–100, y 50–75', 620, 320, 'A small cell inside downtown. It holds P2.');

const quadEdges: DiagramEdge[] = [
  { id: 'root-nw', from: 'root', to: 'nw', hidden: true },
  { id: 'root-ne', from: 'root', to: 'ne', hidden: true },
  { id: 'root-sw', from: 'root', to: 'sw', hidden: true },
  { id: 'root-se', from: 'root', to: 'se', hidden: true },
  { id: 'ne-nenw', from: 'ne', to: 'ne-nw', hidden: true },
  { id: 'ne-nene', from: 'ne', to: 'ne-ne', hidden: true },
  { id: 'ne-nesw', from: 'ne', to: 'ne-sw', hidden: true },
  { id: 'ne-nese', from: 'ne', to: 'ne-se', hidden: true },
];
const level1 = ['nw', 'ne', 'sw', 'se'];
const level1Edges = ['root-nw', 'root-ne', 'root-sw', 'root-se'];
const level2 = ['ne-nw', 'ne-ne', 'ne-sw', 'ne-se'];
const level2Edges = ['ne-nenw', 'ne-nene', 'ne-nesw', 'ne-nese'];

/* ---------- Live driver locations in Redis ---------- */

const driverApp: DiagramNode = {
  id: 'driver',
  label: 'Driver app',
  sublabel: 'sends position',
  kind: 'mobile',
  x: 110,
  y: 90,
  w: 160,
  info: 'Each online driver’s phone reports its position every few seconds while the driver is available.',
};

const liveRider: DiagramNode = { ...riderApp, y: 310 };

const liveService: DiagramNode = {
  ...locService,
  info: 'Receives location updates from drivers and nearby queries from riders. It keeps no state of its own. All positions live in Redis, so any instance can serve any request.',
};

const redisGeo: DiagramNode = {
  id: 'redis',
  label: 'Redis',
  sublabel: 'key drivers:blr',
  kind: 'cache',
  x: 670,
  y: 200,
  w: 160,
  info: 'An in-memory store. Its geo commands keep each driver’s position in a sorted set, scored by a 52-bit geohash, so updates and radius searches are both fast.',
};

const liveEdges: DiagramEdge[] = [
  { id: 'd-svc', from: 'driver', to: 'svc' },
  { id: 'r-svc', from: 'rider', to: 'svc' },
  { id: 'svc-redis', from: 'svc', to: 'redis' },
];

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'It’s 7 pm, it’s raining, and Priya is standing outside her office in central Bengaluru. She opens a cab app, and within a second little cars appear around her blue dot: every driver within 2 km. Behind that map, a server has just answered a question it gets thousands of times a second. Who is near this point?\n\nThat sounds easy until you count. Lakhs of drivers may be online, and every one of them moves every few seconds. You already know how an [index](lesson:database-indexes) finds a row by its key, like user 42. But "near this point" isn’t a key. It needs two numbers at once, latitude and longitude, plus a distance. An ordinary index sorts by one value, so it can’t answer this well.\n\n**Geospatial indexes** fix this with one trick: they turn areas of the map into keys that an ordinary index can handle.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'PIN codes and grid squares',
      text: 'Look at a PIN code. Read it from the left, and each digit narrows down the place. The first digit, 5, covers Karnataka, Andhra Pradesh and Telangana. Every PIN in central Bengaluru starts with 560. So two addresses that share their first three digits are usually close to each other.\n\nGeospatial indexes give every spot on the map a code like that. The difference is that their areas are neat grid squares, like the squares on a city map, and you can make them as small as you like. To find cafés near you on that map, you’d check your own square and the eight around it. You wouldn’t read the whole city.',
    },
    { kind: 'heading', text: 'Latitude and longitude in one minute' },
    {
      kind: 'text',
      text: 'A position on Earth is two angles. **Latitude** says how far north or south of the equator you are, from −90° at the South Pole to 90° at the North Pole. **Longitude** says how far east or west you are, from −180° to 180°, measured from a line through Greenwich, London. Priya is at about 12.97° north and 77.59° east.\n\nOne degree of latitude is about 111 km everywhere. One degree of longitude is about 111 km at the equator, but it shrinks toward the poles, because the lines of longitude meet there. In Bengaluru, at about 13° north, it’s about 108 km. In Delhi, at about 28.6° north, it’s down to about 98 km. So in Bengaluru, a 2 km step is about 0.018° of latitude, or about 0.0185° of longitude.\n\nDistance between two points is measured along Earth’s curved surface. The usual formula is the **haversine formula**, which treats Earth as a sphere. It’s a few lines of math, and every geo library includes it.',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Bounding box', meaning: 'The smallest rectangle, in latitude and longitude, that holds a shape. A circle of radius 2 km fits in a box 4 km wide and 4 km tall.' },
        { term: 'Cell', meaning: 'A fixed area of the map with a name or number. At each level of detail, every point falls in exactly one cell.' },
        { term: 'Geohash', meaning: 'A short string that names a rectangular cell, like `tdr1v9`. Longer strings name smaller cells inside the shorter ones.' },
        { term: 'Quadtree', meaning: 'A tree that splits a square into four smaller squares whenever it holds too many points, so busy areas get small cells.' },
        { term: 'Candidate', meaning: 'A point that might match because it’s in a nearby cell. Its exact distance gets checked next.' },
      ],
    },
    { kind: 'heading', text: 'Why a normal index struggles' },
    {
      kind: 'text',
      text: 'The obvious design stores each driver’s `lat` and `lng` in a table, indexes `lat`, and searches a box around Priya. Here’s what the database actually does with that.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Searching a box with an index on latitude',
        width: 800,
        height: 380,
        nodes: [riderApp, scanApp, scanDb],
        edges: scanEdges,
        steps: [
          {
            title: 'Priya asks for nearby drivers',
            caption: 'Priya’s app sends her position and the search radius.',
            focus: ['rider', 'app'],
            activeEdges: ['r-app'],
            packets: [{ path: ['rider', 'app'], label: 'nearby, 2 km' }],
            inspect: [{ label: 'HTTP request', content: 'GET /drivers/nearby?lat=12.9716&lng=77.5946&radius_km=2\nHost: api.example.com' }],
          },
          {
            title: 'Turn the circle into a box',
            caption: 'SQL compares plain numbers, so the server draws a box around the circle. It converts 2 km into degrees, using the sizes from the section above.',
            focus: ['app'],
            nodeState: { app: { tone: 'busy', badge: 'circle → box' } },
            inspect: [{ label: 'Box around Priya', content: '2 km ≈ 0.018° of latitude\n2 km ≈ 0.0185° of longitude (at 13° N)\n\nlat: 12.9536 to 12.9896\nlng: 77.5761 to 77.6131' }],
          },
          {
            title: 'Query the box',
            caption: 'The server asks for every driver inside the box.',
            focus: ['app', 'db'],
            activeEdges: ['app-db'],
            packets: [{ path: ['app', 'db'], label: 'SELECT …' }],
            inspect: [{ label: 'SQL', content: 'SELECT id, lat, lng FROM drivers\nWHERE lat BETWEEN 12.9536 AND 12.9896\n  AND lng BETWEEN 77.5761 AND 77.6131;' }],
          },
          {
            title: 'The index narrows only one direction',
            caption: 'The latitude index quickly finds every driver in a band 4 km tall. But that band wraps all the way around the Earth. It holds every driver at that latitude, in other cities and on other continents.',
            focus: ['db'],
            nodeState: { db: { tone: 'warn', badge: 'whole band' } },
            inspect: [{ label: 'What the index can narrow', content: 'lat 12.9536–12.9896   yes: a range in the index\nlng 77.5761–77.6131   no: rows in the band are\n                      sorted by lat, not by lng' }],
          },
          {
            title: 'Read the band, keep a few',
            caption: 'The database reads every row in the band and checks its longitude. With these made-up numbers, it reads 40,000 rows to keep 9. A composite index on `(lat, lng)` doesn’t fix this: after a range on the first column, the second can’t narrow the search.',
            focus: ['db'],
            nodeState: { db: { tone: 'warn', badge: '40,000 read', note: '9 kept (illustrative numbers)' } },
          },
          {
            title: 'A box is not a circle',
            caption: 'The 9 rows come back, but the box’s corners are about 2.8 km from Priya. The server must still work out each exact distance. Here 7 of the 9 are within 2 km.',
            focus: ['app', 'db'],
            activeEdges: ['app-db'],
            nodeState: { app: { tone: 'ok', badge: '7 within 2 km' } },
            packets: [{ path: ['db', 'app'], label: '9 rows', tone: 'data' }],
          },
          {
            title: 'The right answer, at a high price',
            caption: 'Seven cars appear around Priya’s blue dot. The answer is correct, but finding it meant reading 40,000 rows, and every rider’s request pays that again.',
            focus: ['rider', 'app'],
            activeEdges: ['r-app'],
            nodeState: { rider: { tone: 'ok', badge: '7 drivers' }, db: { tone: 'warn', badge: '40,000 read' } },
            packets: [{ path: ['app', 'rider'], label: '7 drivers', tone: 'response' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'The trouble is that a B-tree sorts by one value, and nearness needs two. So what if we squeezed latitude and longitude into **one** value that keeps nearby points close together? Then an ordinary sorted index would work again. The ideas that follow are different ways to build that value.\n\n**A B-tree can sort by one number. Nearness needs two.**',
    },
    { kind: 'heading', text: 'Geohash, step by step' },
    {
      kind: 'text',
      text: 'Remember how a PIN code zooms in one digit at a time. A **geohash** does the same with a game of halves. Start with the whole world. Is the point in the west half or the east half? Write 0 for west, 1 for east. Now, is it in the south half or the north half? Write 0 for south, 1 for north. Keep halving whatever is left, taking turns between longitude and latitude, as many times as you like.\n\nThe bits are then written in **base32**, five bits per character. The 32 characters are the digits 0–9 and the lowercase letters, leaving out a, i, l and o. Let’s encode Priya’s position.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Encoding a location as a geohash',
        width: 800,
        height: 400,
        nodes: [point, lonRange, latRange, bitString, geohashOut],
        edges: encodeEdges,
        steps: [
          {
            title: 'Start with the whole world',
            caption: 'The point could be anywhere, so the ranges start at the full world: −180 to 180 for longitude and −90 to 90 for latitude. No bits yet.',
            focus: ['pt', 'lon', 'lat'],
            nodeState: { lon: { badge: '−180 to 180' }, lat: { badge: '−90 to 90' } },
            inspect: [{ label: 'Point', content: 'lat = 12.9716\nlng = 77.5946' }],
          },
          {
            title: 'Bit 1: west or east?',
            caption: 'The middle of −180 to 180 is 0. Priya’s longitude, 77.5946, is above the middle, so she’s in the east half. The first bit is 1, and the range shrinks to 0 to 180.',
            focus: ['pt', 'lon', 'bits'],
            activeEdges: ['pt-lon', 'lon-bits'],
            nodeState: { lon: { tone: 'busy', badge: '0 to 180' }, bits: { badge: '1' } },
            packets: [{ path: ['lon', 'bits'], label: '1', tone: 'data' }],
            inspect: [{ label: 'Bit 1 (longitude)', content: 'range  -180 .. 180   middle 0\n77.5946 ≥ 0  → upper half → bit 1\nnew range  0 .. 180' }],
          },
          {
            title: 'Bit 2: south or north?',
            caption: 'Now latitude. The middle of −90 to 90 is 0. She’s at 12.9716, above the middle, so she’s in the north half. The second bit is 1.',
            focus: ['pt', 'lat', 'bits'],
            activeEdges: ['pt-lat', 'lat-bits'],
            nodeState: { lat: { tone: 'busy', badge: '0 to 90' }, bits: { badge: '11' } },
            packets: [{ path: ['lat', 'bits'], label: '1', tone: 'data' }],
            inspect: [{ label: 'Bit 2 (latitude)', content: 'range  -90 .. 90   middle 0\n12.9716 ≥ 0  → upper half → bit 1\nnew range  0 .. 90' }],
          },
          {
            title: 'Bits 3 and 4: the same again',
            caption: 'The ranges keep halving, taking turns. The longitude middle is now 90, and she’s below it: bit 0. The latitude middle is 45, and she’s below it: bit 0.',
            focus: ['lon', 'lat', 'bits'],
            activeEdges: ['lon-bits', 'lat-bits'],
            nodeState: { lon: { tone: 'busy', badge: '0 to 90' }, lat: { tone: 'busy', badge: '0 to 45' }, bits: { badge: '1100' } },
            packets: [
              { path: ['lon', 'bits'], label: '0', tone: 'data' },
              { path: ['lat', 'bits'], label: '0', tone: 'data', delay: 0.6 },
            ],
            inspect: [{ label: 'Bits 3 and 4', content: 'lng: middle 90   77.5946 < 90  → 0\nlat: middle 45   12.9716 < 45  → 0' }],
          },
          {
            title: 'Bit 5 completes the first character',
            caption: 'The longitude middle is 45, and she’s above it: bit 1. Five bits, 11001, make the number 25, which is the character `t`. The cell `t` covers longitude 45 to 90 and latitude 0 to 45.',
            show: ['hash', 'bits-hash'],
            focus: ['lon', 'bits', 'hash'],
            activeEdges: ['lon-bits', 'bits-hash'],
            nodeState: { lon: { tone: 'busy', badge: '45 to 90' }, bits: { badge: '11001' }, hash: { tone: 'ok', badge: 't' } },
            packets: [{ path: ['bits', 'hash'], label: '11001 → t', tone: 'data' }],
            inspect: [{ label: 'Base32', content: 'value:  0 ... 9   10  11  12  ...  25  ...  31\nchar:   0 ... 9   b   c   d   ...  t   ...  z\n\nalphabet: 0123456789bcdefghjkmnpqrstuvwxyz\n\n11001 = 25  → "t"' }],
          },
          {
            title: 'Five more bits: d',
            caption: 'The next five halvings give 01100, which is 12. Character 12 in the alphabet is `d`. The cell `td` is roughly 625 km tall and 1,200 km wide. It covers Bengaluru, Mysuru, Mangaluru and Goa.',
            focus: ['bits', 'hash'],
            activeEdges: ['bits-hash'],
            nodeState: { bits: { badge: '11001 01100' }, hash: { tone: 'ok', badge: 'td' } },
            packets: [{ path: ['bits', 'hash'], label: '01100 → d', tone: 'data' }],
            inspect: [{ label: 'Bits 6 to 10', content: 'lat middle 22.5      below → 0\nlng middle 67.5      above → 1\nlat middle 11.25     above → 1\nlng middle 78.75     below → 0\nlat middle 16.875    below → 0\n\n01100 = 12 → "d"' }],
          },
          {
            title: 'Keep going: tdr1v9',
            caption: 'After 30 halvings there are six characters, `tdr1v9`. That cell is about 610 m tall and 1.2 km wide here.',
            focus: ['bits', 'hash'],
            activeEdges: ['bits-hash'],
            nodeState: { bits: { badge: '30 bits' }, hash: { tone: 'ok', badge: 'tdr1v9' } },
            inspect: [{ label: '30 bits in groups of 5', content: '11001 01100 10111 00001 11011 01001\n  t     d     r     1     v     9\n\ncell: lat 12.96936 .. 12.97485\n      lng 77.58545 .. 77.59644' }],
          },
          {
            title: 'Every prefix is a bigger cell',
            caption: 'Cut characters off the end and you get the bigger cells that contain this one. `tdr1v` contains `tdr1v9`, and `tdr1` contains `tdr1v`. Each extra character makes the cell 32 times smaller.',
            focus: ['hash'],
            nodeState: { hash: { tone: 'ok', badge: 'tdr1v9' } },
            inspect: [{ label: 'Prefixes (height × width)', content: 'sizes at 13° N\n\ntdr1      about 19.5 km × 38.1 km\ntdr1v     about 4.9 km × 4.8 km\ntdr1v9    about 610 m × 1.2 km\ntdr1v9q   about 150 m × 150 m' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Every geohash is built by zooming in from the whole world, so **nearby points usually share a long prefix**. That’s what makes geohashes useful. Store the geohash in an ordinary text column with an ordinary index. Now "all points in cell `tdr1v`" is a simple range on a sorted column: every geohash from `tdr1v` up to, but not including, `tdr1w`.',
    },
    {
      kind: 'table',
      caption: 'Places around Priya, with their 6-character geohashes. Straight-line distances from the haversine formula.',
      columns: ['Point', 'Distance from Priya', 'Geohash', 'Shared prefix'],
      rows: [
        ['Priya (12.9716, 77.5946)', '0', '`tdr1v9`', 'all 6'],
        ['Driver 1 (12.9760, 77.5950)', '0.49 km', '`tdr1vd`', '`tdr1v`'],
        ['Driver 3 (12.9860, 77.6020)', '1.79 km', '`tdr1vu`', '`tdr1v`'],
        ['Yelahanka (13.1007, 77.5963)', '14.4 km', '`tdr4t8`', '`tdr`'],
        ['Mysuru (12.2958, 76.6394)', '128 km', '`tdnmzy`', '`td`'],
      ],
    },
    {
      kind: 'table',
      caption: 'A geohash reads like a PIN code.',
      columns: ['PIN code', 'Geohash'],
      rows: [
        ['`5` covers Karnataka, Andhra Pradesh and Telangana', '`t` covers a cell thousands of kilometers across'],
        ['`560` narrows it to Bengaluru', '`tdr` narrows it to a cell about 150 km across, around Bengaluru'],
        ['Each extra digit zooms in', 'Each extra character makes the cell 32 times smaller'],
        ['Addresses that share the first digits are usually close', 'Points that share a long prefix are always close'],
        ['Neighbors across a state border can differ from the first digit', 'Neighbors across a cell edge can share almost nothing'],
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'The edge problem',
      text: 'The reverse isn’t true: close points don’t always share a prefix. Take (13.0077, 77.5800) and (13.0080, 77.5800), only 33 m apart in north Bengaluru. Their geohashes are `tdr1vr` and `tdr4j2`, which share only `tdr`, no more than Yelahanka 14 km away. A line of latitude, 13.0078125°, runs between them and splits two big cells.\n\nPIN codes have the same quirk. Two towns a few kilometers apart, on either side of the border between Karnataka and Tamil Nadu, don’t even share a first digit: 5 on one side, 6 on the other. With geohashes, points on either side of the equator, or of the 180° line of longitude, may share nothing at all.\n\n**Close points usually share a prefix. Not always, so never search just one cell.**',
    },
    { kind: 'heading', text: 'Querying "nearby" with geohash' },
    {
      kind: 'text',
      text: 'So how do we search safely? Think of the city map with grid squares again. The standard recipe has two phases. First, find **candidates** cheaply: everyone in Priya’s cell and the eight cells around it. Then work out each candidate’s exact distance and keep those within the radius.\n\nThe cell size matters. Pick a geohash length whose cells are at least as large as the search radius. Then the circle around Priya is guaranteed to fit inside the 3 × 3 block of cells.',
    },
    {
      kind: 'table',
      caption: 'Approximate cell sizes by geohash length. Height is the same everywhere; width shrinks away from the equator.',
      columns: ['Length', 'Height', 'Width at the equator', 'Width at 13° N (Bengaluru)', 'Width at 60° N'],
      rows: [
        ['4', '19.5 km', '39.1 km', '38.1 km', '19.5 km'],
        ['5', '4.9 km', '4.9 km', '4.8 km', '2.4 km'],
        ['6', '610 m', '1.2 km', '1.2 km', '610 m'],
        ['7', '150 m', '150 m', '150 m', '76 m'],
      ],
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Finding drivers within 2 km using geohash cells',
        width: 800,
        height: 380,
        nodes: [riderApp, locService, geoIndex],
        edges: queryEdges,
        steps: [
          {
            title: 'Priya asks for drivers within 2 km',
            caption: 'The request carries Priya’s position and the radius.',
            focus: ['rider', 'svc'],
            activeEdges: ['r-svc'],
            packets: [{ path: ['rider', 'svc'], label: 'nearby, 2 km' }],
            inspect: [{ label: 'HTTP request', content: 'GET /drivers/nearby?lat=12.9716&lng=77.5946&radius_km=2' }],
          },
          {
            title: 'Pick a cell size and encode',
            caption: 'A 2 km radius needs cells at least 2 km across. Five characters give cells about 4.9 km by 4.8 km here, so the service encodes Priya’s position to five characters: `tdr1v`.',
            focus: ['svc'],
            nodeState: { svc: { tone: 'busy', badge: 'cell tdr1v' } },
            inspect: [{ label: 'Encoding', content: 'geohash(12.9716, 77.5946, length 5) = tdr1v\ncell: lat 12.9639 .. 13.0078\n      lng 77.5635 .. 77.6074' }],
          },
          {
            title: 'Add the eight neighbors',
            caption: 'Priya is only about 0.9 km from her cell’s south edge and 1.4 km from its east edge, so her circle spills into other cells. The service works out the eight cells around hers. The ones to the north start with `tdr4`, another reminder that neighbors need not share a prefix.',
            focus: ['svc'],
            nodeState: { svc: { tone: 'busy', badge: '9 cells' } },
            inspect: [{ label: 'The 3 × 3 block (north at top)', content: 'tdr4h   tdr4j   tdr4n\ntdr1u   tdr1v   tdr1y\ntdr1s   tdr1t   tdr1w' }],
          },
          {
            title: 'Fetch everyone in the nine cells',
            caption: 'One indexed query fetches every driver whose stored cell is one of the nine. Each driver row stores the five-character cell next to the full position.',
            focus: ['svc', 'idx'],
            activeEdges: ['svc-idx'],
            packets: [{ path: ['svc', 'idx'], label: '9 cells' }],
            inspect: [{ label: 'SQL', content: 'SELECT id, lat, lng FROM drivers\nWHERE cell5 IN (\n  \'tdr4h\', \'tdr4j\', \'tdr4n\',\n  \'tdr1u\', \'tdr1v\', \'tdr1y\',\n  \'tdr1s\', \'tdr1t\', \'tdr1w\');' }],
          },
          {
            title: 'Six candidates come back',
            caption: 'The index returns six drivers from three of the cells. A driver 14 km away in Yelahanka, in cell `tdr4t`, is never read at all.',
            focus: ['svc', 'idx'],
            activeEdges: ['svc-idx'],
            nodeState: { idx: { tone: 'ok', badge: '6 candidates' } },
            packets: [{ path: ['idx', 'svc'], label: '6 rows', tone: 'data' }],
            inspect: [{ label: 'Candidates', content: 'id  lat      lng      cell\nd1  12.9760  77.5950  tdr1v\nd2  12.9680  77.6010  tdr1v\nd3  12.9860  77.6020  tdr1v\nd4  12.9580  77.5900  tdr1t\nd5  12.9545  77.6060  tdr1t\nd6  13.0100  77.5980  tdr4j' }],
          },
          {
            title: 'Check exact distances',
            caption: 'The service works out each candidate’s haversine distance and drops anyone beyond 2 km. Two candidates go. Driver d4 stays, and it came from a **neighbor** cell. Searching only `tdr1v` would have missed a driver 1.6 km away.',
            focus: ['svc'],
            nodeState: { svc: { tone: 'busy', badge: '4 of 6 kept' } },
            inspect: [{ label: 'Haversine distances', content: 'd1  0.49 km  keep\nd2  0.80 km  keep\nd4  1.59 km  keep   (neighbor cell tdr1t)\nd3  1.79 km  keep\nd5  2.27 km  drop\nd6  4.29 km  drop' }],
          },
          {
            title: 'Return the nearest first',
            caption: 'The service sorts by distance and sends the list back. Four cars appear around Priya’s blue dot.',
            focus: ['rider', 'svc'],
            activeEdges: ['r-svc'],
            nodeState: { rider: { tone: 'ok', badge: '4 drivers' } },
            packets: [{ path: ['svc', 'rider'], label: '4 drivers', tone: 'response' }],
            inspect: [{ label: 'Response', content: '{ "drivers": [\n  { "id": "d1", "km": 0.49 },\n  { "id": "d2", "km": 0.80 },\n  { "id": "d4", "km": 1.59 },\n  { "id": "d3", "km": 1.79 } ] }' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'The work grew with the number of drivers in nine small cells, not with every driver in the band or in the world. **Cells find candidates cheaply. Exact distance makes the final call.**',
    },
    {
      kind: 'think',
      question: 'Why not use six-character cells for the 2 km search? They’re smaller, so each cell holds fewer drivers.',
      answer:
        'A six-character cell here is only about 610 m by 1.2 km. A circle of radius 2 km is 4 km across, so it spreads well beyond the 3 × 3 block. Searching only nine cells would miss drivers. You’d have to list every small cell that touches the circle, which means dozens of lookups. The usual rule: choose cells about as large as the radius, accept some extra candidates, and filter them by exact distance.',
    },
    { kind: 'heading', text: 'Quadtrees: cells that adapt to density' },
    {
      kind: 'text',
      text: 'Geohash cells form a fixed grid. A five-character cell is the same size over the Majestic bus stand at rush hour and over an empty field outside the city. One cell might hold 5,000 drivers and another none. A **quadtree** sizes its cells to the data instead. Start with one cell. When it holds more than a set number of points, split it into four equal quarters and move its points down into them. Repeat wherever it gets crowded.\n\nTo keep the numbers small, the example uses a flat 100 × 100 map and a limit of 4 points per cell. Real quadtrees use a larger limit.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Building and searching a quadtree',
        width: 800,
        height: 440,
        nodes: [qRoot, qNW, qNE, qSW, qSE, qNENW, qNENE, qNESW, qNESE],
        edges: quadEdges,
        steps: [
          {
            title: 'One cell, room for four',
            caption: 'The tree starts as a single cell covering the whole map. Four points arrive, P1 to P4, and fill it to its limit.',
            focus: ['root'],
            nodeState: { root: { tone: 'busy', badge: '4 of 4 points' } },
            inspect: [{ label: 'Points in the root', content: 'P1 (70, 80)\nP2 (80, 70)\nP3 (20, 30)\nP4 (75, 85)' }],
          },
          {
            title: 'A fifth point: split into four',
            caption: 'P5 arrives at (85, 90). The cell would hold five, so it splits into four quarters at the middle, x = 50 and y = 50.',
            show: [...level1, ...level1Edges],
            focus: ['root', ...level1],
            activeEdges: level1Edges,
            nodeState: { root: { tone: 'warn', badge: 'split' } },
            inspect: [{ label: 'New point', content: 'P5 (85, 90)  → root would hold 5 > 4\n→ split at x = 50, y = 50' }],
          },
          {
            title: 'Points move into the quarters',
            caption: 'Each point moves to the quarter that contains it. Four land in the top-right quarter, NE, which is our busy downtown. P3 lands in SW. The root now only points to its children.',
            focus: level1,
            nodeState: { ne: { tone: 'busy', badge: 'P1 P2 P4 P5' }, sw: { badge: 'P3' }, nw: { badge: 'empty' }, se: { badge: 'empty' } },
            packets: [
              { path: ['root', 'ne'], label: '4 points', tone: 'data' },
              { path: ['root', 'sw'], label: 'P3', tone: 'data' },
            ],
          },
          {
            title: 'Downtown fills up again',
            caption: 'P6 arrives at (60, 95), also in NE. NE now has five points, so NE alone splits into four smaller quarters. The empty and quiet quarters stay large.',
            show: [...level2, ...level2Edges],
            focus: ['ne', ...level2],
            activeEdges: level2Edges,
            nodeState: { ne: { tone: 'warn', badge: 'split' } },
            inspect: [{ label: 'New point', content: 'P6 (60, 95)  → NE would hold 5 > 4\n→ split NE at x = 75, y = 75' }],
          },
          {
            title: 'Small cells where the points are',
            caption: 'NE’s points spread into its quarters. The tree is now deep where points are dense and shallow where they’re sparse. No cell holds more than four points.',
            focus: ['root', ...level1, ...level2],
            activeEdges: ['ne-nenw', 'ne-nene', 'ne-nese'],
            packets: [
              { path: ['ne', 'ne-nw'], label: 'P1 P6', tone: 'data' },
              { path: ['ne', 'ne-ne'], label: 'P4 P5', tone: 'data' },
              { path: ['ne', 'ne-se'], label: 'P2', tone: 'data' },
            ],
            nodeState: {
              'ne-nw': { badge: 'P1 P6' },
              'ne-ne': { badge: 'P4 P5' },
              'ne-se': { badge: 'P2' },
              'ne-sw': { badge: 'empty' },
              sw: { badge: 'P3' },
            },
            inspect: [{ label: 'Points placed', content: 'P1 (70, 80) → NE › NW\nP6 (60, 95) → NE › NW\nP4 (75, 85) → NE › NE   (x = 75 goes right)\nP5 (85, 90) → NE › NE\nP2 (80, 70) → NE › SE' }],
          },
          {
            title: 'Search: walk down to the rider',
            caption: 'A rider at (72, 78) wants points within 10 units. Starting at the root, the search goes into NE, then into NE › NW, the cell that contains the rider. Each step looks at one cell’s bounds.',
            focus: ['root', 'ne', 'ne-nw'],
            activeEdges: ['root-ne', 'ne-nenw'],
            packets: [{ path: ['root', 'ne', 'ne-nw'], label: 'find (72, 78)', tone: 'data' }],
            inspect: [{ label: 'Query', content: 'rider (72, 78), radius 10\ncircle spans x 62–82, y 68–88' }],
          },
          {
            title: 'Check every cell the circle touches',
            caption: 'The circle reaches past x = 75 and below y = 75, so it overlaps all four small cells in NE. The search collects their points as candidates. NW, SW and SE are skipped without looking inside.',
            focus: ['ne', ...level2],
            activeEdges: level2Edges,
            nodeState: { sw: { badge: 'skipped' }, nw: { badge: 'skipped' }, se: { badge: 'skipped' } },
            inspect: [{ label: 'Candidates', content: 'NE › NW: P1, P6\nNE › NE: P4, P5\nNE › SE: P2\nNE › SW: (none)' }],
          },
          {
            title: 'Exact distances decide',
            caption: 'Just as with geohash, the cells only find candidates. The exact distance keeps P1 and P4. P3, far away in SW, was never examined.',
            focus: ['ne-nw', 'ne-ne'],
            nodeState: { 'ne-nw': { tone: 'ok', badge: 'P1 kept' }, 'ne-ne': { tone: 'ok', badge: 'P4 kept' } },
            inspect: [{ label: 'Distances from (72, 78)', content: 'P1 (70, 80)   2.8   keep\nP4 (75, 85)   7.6   keep\nP2 (80, 70)  11.3   drop\nP5 (85, 90)  17.7   drop\nP6 (60, 95)  20.8   drop' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Quadtrees shine when density varies a lot, as it does between a city center and the countryside. The cost: the tree is a structure you build and maintain yourself, usually in memory. When a point moves, it must leave one leaf and join another, and cells may split or merge. A geohash, by contrast, is a plain string you can recompute anywhere and store in any database.\n\n**A fixed grid treats a busy junction and an empty field the same. A quadtree gives the junction smaller cells.**',
    },
    { kind: 'heading', text: 'Other cell systems: S2 and H3' },
    {
      kind: 'text',
      text: 'Geohash cells are rectangles in latitude and longitude, so they get narrower toward the poles. At 60° north they’re half as wide as at the equator. Two widely used libraries take different routes.\n\n**S2**, an open-source geometry library, starts from a cube. Picture a cube inside a ball, with each face pushed outward onto the ball’s surface. Each of the six faces is one cell at level 0. Every cell splits into four children, again and again, down to level 30, where a cell is about 1 cm across. Cells are numbered along a **space-filling curve**: a line that winds through every cell once without jumping. So cells with nearby numbers are usually close on the map, much like geohash prefixes. S2 can also cover any shape, such as a circle or a city boundary, with a set of cells.\n\n**H3**, open-sourced by Uber in 2018, uses hexagons, like a honeycomb. It has 16 resolutions, and each finer one has cells one seventh the area. A hexagon’s six neighbors are all the same distance from its center. With squares, the diagonal neighbors are farther away than the side neighbors.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Uber’s H3',
      text: 'Uber wrote in 2018 that it uses H3 for optimizing ride pricing and dispatch. The post gives surge pricing as an example: it’s calculated by measuring supply and demand in hexagons ([source](https://www.uber.com/blog/h3/)). The same post notes a trade-off: a hexagon can’t be divided exactly into seven smaller hexagons, so finer cells only roughly fit inside their parent. At resolution 9 an average hexagon covers about 0.1 km², according to the [H3 documentation](https://h3geo.org/docs/core-library/restable).',
    },
    { kind: 'heading', text: 'Keeping moving drivers up to date' },
    {
      kind: 'text',
      text: 'Restaurants stay put. Drivers don’t. Say one lakh drivers are online, and each reports every 4 seconds. That’s 25,000 location writes per second. Each position matters only until the next one arrives, a few seconds later. So teams usually keep live positions in an **in-memory store** rather than on disk in the main database.\n\n[Redis](lesson:stateless-services-and-sessions) has geo commands built for this. It stores a geo index as a **sorted set**: a collection of members, each with a number called its score, kept in score order. For geo, the score is a 52-bit geohash of the position. Redis builds it by taking turns between longitude and latitude bits, the same game of halves you saw above.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Live driver locations with Redis geo commands',
        width: 800,
        height: 400,
        nodes: [driverApp, liveRider, liveService, redisGeo],
        edges: liveEdges,
        steps: [
          {
            title: 'Drivers report their position',
            caption: 'Every online driver’s app sends its position every few seconds. Most updates are small moves from the last one.',
            focus: ['driver', 'svc'],
            activeEdges: ['d-svc'],
            packets: [
              { path: ['driver', 'svc'], label: 'd4 position', tone: 'event' },
              { path: ['driver', 'svc'], label: 'd4 position', tone: 'event', delay: 1.5 },
            ],
            inspect: [{ label: 'Location update', content: 'POST /drivers/d4/location\n{ "lat": 12.9580, "lng": 77.5900,\n  "at": "2026-11-30T09:15:42Z" }' }],
            loop: true,
          },
          {
            title: 'Overwrite the old position',
            caption: '`GEOADD` takes longitude first, then latitude. If driver d4 is already in the set, its position is simply replaced. A second sorted set records when each driver was last heard from.',
            focus: ['svc', 'redis'],
            activeEdges: ['svc-redis'],
            packets: [{ path: ['svc', 'redis'], label: 'GEOADD …', tone: 'data' }],
            inspect: [{ label: 'Redis commands', content: 'GEOADD drivers:blr 77.5900 12.9580 d4\nZADD drivers:blr:seen 1796030142 d4' }],
          },
          {
            title: 'Priya asks for nearby drivers',
            caption: 'Meanwhile, Priya opens the app. Her request goes to any instance of the location service.',
            focus: ['rider', 'svc'],
            activeEdges: ['r-svc'],
            packets: [{ path: ['rider', 'svc'], label: 'nearby, 2 km' }],
          },
          {
            title: 'One command finds them',
            caption: '`GEOSEARCH` does both phases inside Redis. It finds candidates in the cells around the point, then checks exact distances with the haversine formula. `ASC` sorts nearest first.',
            focus: ['svc', 'redis'],
            activeEdges: ['svc-redis'],
            packets: [{ path: ['svc', 'redis'], label: 'GEOSEARCH …' }],
            inspect: [{ label: 'Redis command', content: 'GEOSEARCH drivers:blr\n  FROMLONLAT 77.5946 12.9716\n  BYRADIUS 2 km ASC COUNT 10 WITHDIST' }],
          },
          {
            title: 'Nearest drivers come back',
            caption: 'Redis returns each driver with its distance, nearest first. The service passes the list to Priya’s app.',
            focus: ['svc', 'redis', 'rider'],
            activeEdges: ['svc-redis', 'r-svc'],
            nodeState: { rider: { tone: 'ok', badge: '4 drivers' } },
            packets: [
              { path: ['redis', 'svc'], label: '4 drivers', tone: 'data' },
              { path: ['svc', 'rider'], label: '4 drivers', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Reply (distances rounded)', content: '1) "d1"  0.49\n2) "d2"  0.80\n3) "d4"  1.59\n4) "d3"  1.79' }],
          },
          {
            title: 'Remove drivers who went quiet',
            caption: 'A driver whose phone loses signal stops sending updates but stays in the set. Members of a sorted set can’t expire on their own. A cleanup job finds drivers not heard from in 30 seconds and removes them, so Priya’s next search shows no ghost cars.',
            focus: ['svc', 'redis'],
            activeEdges: ['svc-redis'],
            nodeState: { redis: { tone: 'warn', badge: 'd9 is stale' } },
            packets: [{ path: ['svc', 'redis'], label: 'ZREM d9', tone: 'data' }],
            inspect: [{ label: 'Cleanup (every few seconds)', content: 'ZRANGE drivers:blr:seen -inf 1796030112 BYSCORE\n→ 1) "d9"\nZREM drivers:blr d9\nZREM drivers:blr:seen d9' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'A few design choices come up again and again:',
    },
    {
      kind: 'list',
      items: [
        '**Split by area.** One key per city, like `drivers:blr`, keeps each sorted set small, and different cities can live on different Redis servers. This is [sharding](lesson:sharding) with the city as the shard key. Riders near a city boundary may need two lookups.',
        '**Accept slightly stale data.** A position a few seconds old is fine for showing cars on a map. The final match between rider and driver can confirm the latest position.',
        '**Don’t treat the in-memory copy as the record.** If Redis restarts, drivers simply report again within seconds. Trips, payments and history still go to a durable database.',
        '**Throttle updates.** A phone can skip an update when the driver has barely moved, which saves battery, data and writes.',
      ],
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'Redis details worth knowing',
      text: 'The geo commands appeared in Redis 3.2. `GEOSEARCH`, added in 6.2, replaces the older `GEORADIUS` commands, which are now deprecated. Redis can index latitudes only between about −85.05° and 85.05°, so points very close to the poles are rejected. Its documentation says the spherical model can be off by up to 0.5%, which is fine for maps and matching.\n\n**Live positions are throwaway data: keep them in memory, and keep trips and payments on disk.**',
    },
    { kind: 'heading', text: 'Comparing the approaches' },
    {
      kind: 'table',
      columns: ['Approach', 'Cell shape', 'Adapts to density?', 'Good at', 'Watch out for'],
      rows: [
        ['Index on lat and lng', 'None', 'No', 'Simplicity, small tables', 'Scans a band around the whole planet'],
        ['Geohash', 'Rectangles in a fixed grid', 'No', 'A plain string in any database; Redis uses it', 'Edges between cells, narrower cells near the poles'],
        ['Quadtree', 'Squares that split when full', 'Yes', 'Very uneven density, in-memory services', 'You build, update and rebalance the tree yourself'],
        ['S2', 'Cube-face squares projected on the sphere', 'No, but shapes can mix cell sizes', 'Whole-Earth accuracy, covering any shape with cells', 'Needs the library; ids are harder to read'],
        ['H3', 'Hexagons', 'No', 'Equal-distance neighbors; grouping data by area', 'Child cells only roughly fit inside parents'],
        ['R-tree (PostGIS)', 'Nested bounding boxes', 'Yes', 'Points and shapes inside SQL, with joins', 'Each position update is a database write plus an index update'],
      ],
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'PostGIS: the same two phases in SQL',
      text: 'PostGIS adds geographic types and functions to PostgreSQL. Its spatial index is an **R-tree**, which groups nearby shapes into nested rectangles. It’s built with GiST, PostgreSQL’s framework for custom index types. The PostGIS docs describe the same two phases. The index finds features whose bounding boxes overlap the search area, then an exact test runs only on those. `ST_DWithin(a, b, 2000)` on the geography type means "within 2,000 meters", and it uses the index automatically.',
    },
    {
      kind: 'code',
      language: 'sql',
      caption: 'Nearby drivers in PostGIS. The pos column has the geography type, which measures in meters on the Earth’s surface. Points are written longitude first.',
      code: `CREATE TABLE drivers (
  id  TEXT PRIMARY KEY,
  pos GEOGRAPHY(Point, 4326) NOT NULL
);
CREATE INDEX drivers_pos_idx ON drivers USING GIST (pos);

SELECT id,
       ST_Distance(pos, ST_SetSRID(ST_MakePoint(77.5946, 12.9716), 4326)::geography) AS meters
FROM drivers
WHERE ST_DWithin(pos, ST_SetSRID(ST_MakePoint(77.5946, 12.9716), 4326)::geography, 2000)
ORDER BY meters
LIMIT 10;`,
    },
    {
      kind: 'text',
      text: 'The table gets one indexed `pos` column. The query asks for drivers within 2,000 meters of Priya, works out each one’s exact distance, and returns the ten nearest. `ST_DWithin` is the part that uses the index.',
    },
    {
      kind: 'think',
      question: 'Your cleanup job removes drivers not heard from in 30 seconds. Why not make that 5 seconds, so riders never see a stale car?',
      answer:
        'Phones report every few seconds, but networks are unreliable. A driver going through an underpass or a patch with weak signal might miss one or two updates. With a 5-second cutoff, healthy drivers would flicker off and on the map, and could miss ride requests. The cutoff should be several update intervals long. Freshness is then handled where it matters, by confirming the driver’s latest position when a match is made.',
    },
  ],
  takeaways: [
    'A normal B-tree sorts by one value, so a latitude and longitude box query scans a whole band of the planet.',
    'Geospatial indexes map 2D positions to **cells** whose ids sort well. Nearby points usually share a cell or sit in neighboring cells.',
    'A **geohash** works like a PIN code for a grid square: it halves longitude and latitude in turn, writes the bits in base32, and each extra character zooms in 32 times.',
    'Always search the cell **and its neighbors**, with cells about as big as the radius, then filter candidates by exact distance.',
    'A **quadtree** splits crowded cells into four, adapting to density. S2 and H3 are cell systems for the whole sphere; H3 uses hexagons.',
    'Fast-moving positions belong in memory, for example Redis `GEOADD` and `GEOSEARCH`, with a cleanup for drivers who go quiet.',
  ],
  explainIt:
    'A normal index sorts by one value, so "drivers within 2 km" on latitude and longitude scans a whole band of the planet. Instead, I map positions to cells. A geohash halves the world by longitude and latitude in turn and writes the bits in base32, so, like PIN codes, nearby points usually share a prefix. To search, I pick a cell size about as big as the radius and look in the rider’s cell plus its eight neighbors, which covers the edge cases. Then I filter the candidates by exact haversine distance. Quadtrees adapt cell size to density, and S2 and H3 are sphere-wide alternatives. For moving drivers, I’d keep live positions in Redis with `GEOADD` and `GEOSEARCH`, sharded by city, and remove drivers who stop reporting.',
  references: [
    {
      title: 'GEOSEARCH',
      url: 'https://redis.io/docs/latest/commands/geosearch/',
      source: 'Redis documentation',
      note: 'The radius and box search command, with options and a worked example.',
    },
    {
      title: 'H3: Uber’s Hexagonal Hierarchical Spatial Index',
      url: 'https://www.uber.com/blog/h3/',
      source: 'Uber engineering blog',
      note: 'Why Uber chose hexagons, how the hierarchy works and what it is used for.',
    },
    {
      title: 'S2 Cells',
      url: 'https://s2geometry.io/devguide/s2cell_hierarchy',
      source: 'S2 Geometry documentation',
      note: 'How S2 builds its cell hierarchy from a cube and numbers cells along a space-filling curve. Intermediate to advanced.',
    },
    {
      title: '15. Spatial Indexing',
      url: 'https://postgis.net/workshops/postgis-intro/indexing.html',
      source: 'PostGIS workshop',
      note: 'A hands-on introduction to R-tree indexes and the two-phase spatial query.',
    },
  ],
});
