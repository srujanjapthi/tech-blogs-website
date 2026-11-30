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
  info: 'The rider’s phone. It knows its own position from GPS and asks the backend which drivers are close by.',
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
  info: 'A relational database with a `drivers` table holding each driver’s latitude and longitude. It has an ordinary [B-tree index](lesson:database-indexes) on the `lat` column.',
};

const scanEdges: DiagramEdge[] = [
  { id: 'r-app', from: 'rider', to: 'app' },
  { id: 'app-db', from: 'app', to: 'db' },
];

/* ---------- Geohash encoding ---------- */

const point: DiagramNode = {
  id: 'pt',
  label: 'Rider location',
  sublabel: '37.7749, −122.4194',
  kind: 'user',
  x: 120,
  y: 200,
  w: 170,
  info: 'The point we want to encode: latitude 37.7749, longitude −122.4194, in downtown San Francisco.',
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
  info: 'Collects one bit for every halving: 0 for the lower half (west or south), 1 for the upper half (east or north). Longitude and latitude bits alternate.',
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
  info: 'Answers "who is near this point?". It computes geohash cells, asks the index for drivers in those cells, then checks exact distances.',
};

const geoIndex: DiagramNode = {
  id: 'idx',
  label: 'Geo index',
  sublabel: 'drivers by cell',
  kind: 'database',
  x: 670,
  y: 200,
  w: 160,
  info: 'Stores each driver with the geohash of their position, indexed so all drivers in one cell can be fetched quickly. It could be a SQL table with an ordinary index on the cell column, or Redis.',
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
const qSE = quad('se', 'SE quadrant', 'x 50–100, y 0–50', 340, 380, 'The bottom-right quarter. It is empty.');

const qNENW = quad('ne-nw', 'NE › NW', 'x 50–75, y 75–100', 620, 50, 'A small cell inside downtown. It ends up holding P1 and P6.');
const qNENE = quad('ne-ne', 'NE › NE', 'x 75–100, y 75–100', 620, 140, 'A small cell inside downtown. It holds P4 and P5.');
const qNESW = quad('ne-sw', 'NE › SW', 'x 50–75, y 50–75', 620, 230, 'A small cell inside downtown. It is empty.');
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
  info: 'Receives location updates from drivers and nearby queries from riders. It keeps no state of its own; all positions live in Redis, so any instance can serve any request.',
};

const redisGeo: DiagramNode = {
  id: 'redis',
  label: 'Redis',
  sublabel: 'key drivers:sf',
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
      text: 'A rider opens a ride-hailing app. Within a second it should show the drivers within 2 km. There may be hundreds of thousands of drivers online around the world, and each one moves every few seconds.\n\nYou already know how to find a row by key with an [index](lesson:database-indexes). But "near this point" is not a key. It involves two numbers at once, latitude and longitude, and a distance. An ordinary index sorts by one value, so it cannot answer this well. **Geospatial indexes** fix this by turning areas of the map into keys that an ordinary index can handle.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      text: 'An old paper street atlas splits a city into numbered grid squares. To find cafés near you, you open your square and the eight squares around it. You do not read the whole book. Geospatial indexes do the same, with squares that can get as small as you need.',
    },
    { kind: 'heading', text: 'Latitude and longitude in one minute' },
    {
      kind: 'text',
      text: 'A position on Earth is two angles. **Latitude** says how far north or south of the equator you are, from −90° at the South Pole to 90° at the North Pole. **Longitude** says how far east or west you are, from −180° to 180°, measured from a line through Greenwich, London.\n\nOne degree of latitude is about 111 km everywhere. One degree of longitude is about 111 km at the equator but shrinks toward the poles. In San Francisco, at about 37.8° north, it is about 88 km. So a 2 km step is about 0.018° of latitude but about 0.023° of longitude there.\n\nThe distance between two points is measured along the curved surface. The usual formula is the **haversine formula**, which treats Earth as a sphere. It is a few lines of math, and every geo library includes it.',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Bounding box', meaning: 'The smallest rectangle, in latitude and longitude, that contains a shape. A circle of radius 2 km fits inside a box 4 km wide and 4 km tall.' },
        { term: 'Cell', meaning: 'A fixed area of the map with a name or number. Every point falls into exactly one cell at each level of detail.' },
        { term: 'Geohash', meaning: 'A short string that names a rectangular cell, like `9q8yyk`. Longer strings name smaller cells inside the shorter ones.' },
        { term: 'Quadtree', meaning: 'A tree that splits a square into four smaller squares whenever it holds too many points, so busy areas get small cells.' },
        { term: 'Candidate', meaning: 'A point that might match because it is in a nearby cell. Each candidate’s exact distance is then checked.' },
      ],
    },
    { kind: 'heading', text: 'Why a normal index struggles' },
    {
      kind: 'text',
      text: 'The obvious approach stores each driver’s `lat` and `lng` in a table and searches a box around the rider. Step through what the database actually does.',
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
            title: 'The rider asks for nearby drivers',
            caption: 'The app sends the rider’s position and the search radius.',
            focus: ['rider', 'app'],
            activeEdges: ['r-app'],
            packets: [{ path: ['rider', 'app'], label: 'nearby, 2 km' }],
            inspect: [{ label: 'HTTP request', content: 'GET /drivers/nearby?lat=37.7749&lng=-122.4194&radius_km=2\nHost: api.example.com' }],
          },
          {
            title: 'Turn the circle into a box',
            caption: 'SQL compares numbers, so the server turns the circle into a bounding box. It converts 2 km into degrees, using the sizes from the previous section.',
            focus: ['app'],
            nodeState: { app: { tone: 'busy', badge: 'circle → box' } },
            inspect: [{ label: 'Box around the rider', content: '2 km ≈ 0.018° of latitude\n2 km ≈ 0.0227° of longitude (at 37.8° N)\n\nlat: 37.7569 to 37.7929\nlng: -122.4421 to -122.3967' }],
          },
          {
            title: 'Query the box',
            caption: 'The server asks for every driver inside the box.',
            focus: ['app', 'db'],
            activeEdges: ['app-db'],
            packets: [{ path: ['app', 'db'], label: 'SELECT …' }],
            inspect: [{ label: 'SQL', content: 'SELECT id, lat, lng FROM drivers\nWHERE lat BETWEEN 37.7569 AND 37.7929\n  AND lng BETWEEN -122.4421 AND -122.3967;' }],
          },
          {
            title: 'The index narrows only one direction',
            caption: 'The latitude index finds every driver in a band 4 km tall. But that band wraps all the way around the Earth. It includes everyone at that latitude in the Bay Area and on other continents.',
            focus: ['db'],
            nodeState: { db: { tone: 'warn', badge: 'whole band' } },
            inspect: [{ label: 'What the index can narrow', content: 'lat 37.7569–37.7929   yes: a range in the index\nlng -122.44–-122.40   no: rows in the band are\n                      sorted by lat, not by lng' }],
          },
          {
            title: 'Read the band, keep a few',
            caption: 'The database reads every row in the band and checks its longitude. With these made-up numbers, it reads 40,000 rows to keep 9. A composite index on `(lat, lng)` does not fix this: after a range on the first column, the second cannot narrow the search.',
            focus: ['db'],
            nodeState: { db: { tone: 'warn', badge: '40,000 read', note: '9 kept (illustrative numbers)' } },
          },
          {
            title: 'A box is not a circle',
            caption: 'The 9 rows come back, but the box’s corners are about 2.8 km from the rider. The server must still compute each exact distance. Here 7 of the 9 are within 2 km.',
            focus: ['app', 'db'],
            activeEdges: ['app-db'],
            nodeState: { app: { tone: 'ok', badge: '7 within 2 km' } },
            packets: [{ path: ['db', 'app'], label: '9 rows', tone: 'data' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'The problem is that a B-tree sorts by one value, and nearness needs two. The fix is to combine latitude and longitude into **one** value that keeps nearby points close together. Then an ordinary sorted index works again. The rest of this lesson shows several ways to build that value.',
    },
    { kind: 'heading', text: 'Geohash, step by step' },
    {
      kind: 'text',
      text: 'A **geohash** names a rectangle on the map. You build it by halving the world again and again. First split by longitude: is the point in the west half or the east half? Then by latitude: south half or north half? Keep alternating. Each answer is one bit: 0 for west or south, 1 for east or north.\n\nThe bits are then written in **base32**, five bits per character. The 32 characters are the digits 0–9 and the lowercase letters, leaving out a, i, l and o.',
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
            inspect: [{ label: 'Point', content: 'lat =   37.7749\nlng = -122.4194' }],
          },
          {
            title: 'Bit 1: west or east?',
            caption: 'The middle of −180 to 180 is 0. The point’s longitude, −122.4194, is below the middle, so it is in the west half. The first bit is 0, and the range shrinks to −180 to 0.',
            focus: ['pt', 'lon', 'bits'],
            activeEdges: ['pt-lon', 'lon-bits'],
            nodeState: { lon: { tone: 'busy', badge: '−180 to 0' }, bits: { badge: '0' } },
            packets: [{ path: ['lon', 'bits'], label: '0', tone: 'data' }],
            inspect: [{ label: 'Bit 1 (longitude)', content: 'range  -180 .. 180   middle 0\n-122.4194 < 0  → lower half → bit 0\nnew range  -180 .. 0' }],
          },
          {
            title: 'Bit 2: south or north?',
            caption: 'Now latitude. The middle of −90 to 90 is 0. The point is at 37.7749, above the middle, so it is in the north half. The second bit is 1.',
            focus: ['pt', 'lat', 'bits'],
            activeEdges: ['pt-lat', 'lat-bits'],
            nodeState: { lat: { tone: 'busy', badge: '0 to 90' }, bits: { badge: '01' } },
            packets: [{ path: ['lat', 'bits'], label: '1', tone: 'data' }],
            inspect: [{ label: 'Bit 2 (latitude)', content: 'range  -90 .. 90   middle 0\n37.7749 ≥ 0  → upper half → bit 1\nnew range  0 .. 90' }],
          },
          {
            title: 'Bits 3 and 4: the same again',
            caption: 'The ranges keep halving, alternating longitude and latitude. The longitude middle is now −90, and the point is below it: bit 0. The latitude middle is 45, and the point is below it: bit 0.',
            focus: ['lon', 'lat', 'bits'],
            activeEdges: ['lon-bits', 'lat-bits'],
            nodeState: { lon: { tone: 'busy', badge: '−180 to −90' }, lat: { tone: 'busy', badge: '0 to 45' }, bits: { badge: '0100' } },
            packets: [
              { path: ['lon', 'bits'], label: '0', tone: 'data' },
              { path: ['lat', 'bits'], label: '0', tone: 'data', delay: 0.6 },
            ],
            inspect: [{ label: 'Bits 3 and 4', content: 'lng: middle -90   -122.4194 < -90  → 0\nlat: middle  45     37.7749 <  45  → 0' }],
          },
          {
            title: 'Bit 5 completes the first character',
            caption: 'The longitude middle is −135, and the point is above it: bit 1. Five bits, 01001, make the number 9, which is the character `9`. The cell `9` covers longitude −135 to −90 and latitude 0 to 45.',
            show: ['hash', 'bits-hash'],
            focus: ['lon', 'bits', 'hash'],
            activeEdges: ['lon-bits', 'bits-hash'],
            nodeState: { lon: { tone: 'busy', badge: '−135 to −90' }, bits: { badge: '01001' }, hash: { tone: 'ok', badge: '9' } },
            packets: [{ path: ['bits', 'hash'], label: '01001 → 9', tone: 'data' }],
            inspect: [{ label: 'Base32', content: 'index:  0123456789 ...  22 ...  30 31\nchar:   0123456789 bcdefghjkmnpqrstuvwxyz\n\n01001 = 9  → "9"' }],
          },
          {
            title: 'Five more bits: q',
            caption: 'The next five halvings give 10110, which is 22. Character 22 in the alphabet is `q`. The cell `9q` is roughly 600 km by 1,000 km. It includes San Francisco, Los Angeles and Las Vegas.',
            focus: ['bits', 'hash'],
            activeEdges: ['bits-hash'],
            nodeState: { bits: { badge: '01001 10110' }, hash: { tone: 'ok', badge: '9q' } },
            packets: [{ path: ['bits', 'hash'], label: '10110 → q', tone: 'data' }],
            inspect: [{ label: 'Bits 6 to 10', content: 'lat middle  22.5      above → 1\nlng middle -112.5     below → 0\nlat middle  33.75     above → 1\nlng middle -123.75    above → 1\nlat middle  39.375    below → 0\n\n10110 = 22 → "q"' }],
          },
          {
            title: 'Keep going: 9q8yyk',
            caption: 'After 30 halvings there are six characters, `9q8yyk`. That cell is about 610 m tall and 970 m wide at this latitude.',
            focus: ['bits', 'hash'],
            activeEdges: ['bits-hash'],
            nodeState: { bits: { badge: '30 bits' }, hash: { tone: 'ok', badge: '9q8yyk' } },
            inspect: [{ label: '30 bits in groups of 5', content: '01001 10110 01000 11110 11110 10010\n  9     q     8     y     y     k\n\ncell: lat  37.77100 .. 37.77649\n      lng -122.42065 .. -122.40967' }],
          },
          {
            title: 'Every prefix is a bigger cell',
            caption: 'Cutting characters off the end gives the larger cells that contain this one. `9q8yy` contains `9q8yyk`, and `9q8y` contains `9q8yy`. Each extra character makes the cell 32 times smaller.',
            focus: ['hash'],
            nodeState: { hash: { tone: 'ok', badge: '9q8yyk' } },
            inspect: [{ label: 'Prefixes (sizes at 37.8° N)', content: '9q8y     about 20 km × 31 km\n9q8yy    about 4.9 km × 3.9 km\n9q8yyk   about 610 m × 970 m\n9q8yyk8  about 150 m × 120 m' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Because the halvings start from the whole world, **nearby points usually share a long prefix**. That is what makes geohashes useful. Store the geohash in an ordinary text column with an ordinary index. "All points in cell `9q8yy`" becomes a simple range on a sorted column: every geohash from `9q8yy` up to, but not including, `9q8yz`.',
    },
    {
      kind: 'table',
      caption: 'Points near the rider, with their 6-character geohashes. Distances computed with the haversine formula.',
      columns: ['Point', 'Distance from rider', 'Geohash', 'Shared prefix'],
      rows: [
        ['Rider (37.7749, −122.4194)', '0', '`9q8yyk`', 'all 6'],
        ['Driver 1 (37.7793, −122.4193)', '0.49 km', '`9q8yym`', '`9q8yy`'],
        ['Driver 3 (37.7858, −122.4064)', '1.67 km', '`9q8yyw`', '`9q8yy`'],
        ['Oakland (37.8044, −122.2712)', '13.4 km', '`9q9p1d`', '`9q`'],
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'The edge problem',
      text: 'The reverse is not true: close points do not always share a prefix. Take (37.7928, −122.4100) and (37.7931, −122.4100), only 33 m apart. Their geohashes are `9q8yyr` and `9q8zn2`, which share only `9q8`. A line of latitude, 37.79296875°, runs between them and splits two big cells. Points on either side of the equator, or of the 180° line of longitude, may share nothing at all. So a search must never look in one cell only.',
    },
    { kind: 'heading', text: 'Querying "nearby" with geohash' },
    {
      kind: 'text',
      text: 'The standard recipe has two phases. First, find **candidates** cheaply by looking in the rider’s cell and the eight cells around it. Then compute the exact distance for each candidate and keep those within the radius.\n\nThe cell size matters. Pick a geohash length whose cells are at least as large as the search radius. Then the circle around the rider is guaranteed to fit inside the 3 × 3 block of cells.',
    },
    {
      kind: 'table',
      caption: 'Approximate cell sizes by geohash length. Height is the same everywhere; width shrinks away from the equator.',
      columns: ['Length', 'Height', 'Width at the equator', 'Width at 37.8° N (San Francisco)'],
      rows: [
        ['4', '19.5 km', '39.1 km', '30.9 km'],
        ['5', '4.9 km', '4.9 km', '3.9 km'],
        ['6', '610 m', '1.2 km', '970 m'],
        ['7', '150 m', '150 m', '120 m'],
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
            title: 'The rider asks for drivers within 2 km',
            caption: 'The request carries the rider’s position and the radius.',
            focus: ['rider', 'svc'],
            activeEdges: ['r-svc'],
            packets: [{ path: ['rider', 'svc'], label: 'nearby, 2 km' }],
            inspect: [{ label: 'HTTP request', content: 'GET /drivers/nearby?lat=37.7749&lng=-122.4194&radius_km=2' }],
          },
          {
            title: 'Pick a cell size and encode',
            caption: 'A 2 km radius needs cells at least 2 km across. Five characters give cells about 4.9 km by 3.9 km here, so the service encodes the rider’s position to five characters: `9q8yy`.',
            focus: ['svc'],
            nodeState: { svc: { tone: 'busy', badge: 'cell 9q8yy' } },
            inspect: [{ label: 'Encoding', content: 'geohash(37.7749, -122.4194, length 5) = 9q8yy\ncell: lat  37.7490 .. 37.7930\n      lng -122.4316 .. -122.3877' }],
          },
          {
            title: 'Add the eight neighbors',
            caption: 'The rider is only about 1 km from the cell’s west edge, so the circle spills into other cells. The service computes the eight surrounding cells. The cells to the north start with `9q8z`, another reminder that neighbors need not share a prefix.',
            focus: ['svc'],
            nodeState: { svc: { tone: 'busy', badge: '9 cells' } },
            inspect: [{ label: 'The 3 × 3 block (north at top)', content: '9q8zj   9q8zn   9q8zp\n9q8yv   9q8yy   9q8yz\n9q8yt   9q8yw   9q8yx' }],
          },
          {
            title: 'Fetch everyone in the nine cells',
            caption: 'One indexed query fetches every driver whose stored cell is one of the nine. Each driver row stores the five-character cell next to the full position.',
            focus: ['svc', 'idx'],
            activeEdges: ['svc-idx'],
            packets: [{ path: ['svc', 'idx'], label: '9 cells' }],
            inspect: [{ label: 'SQL', content: 'SELECT id, lat, lng FROM drivers\nWHERE cell5 IN (\n  \'9q8zj\', \'9q8zn\', \'9q8zp\',\n  \'9q8yv\', \'9q8yy\', \'9q8yz\',\n  \'9q8yt\', \'9q8yw\', \'9q8yx\');' }],
          },
          {
            title: 'Six candidates come back',
            caption: 'The index returns six drivers from three of the cells. A driver 13 km away in Oakland, in cell `9q9p1`, is never read at all.',
            focus: ['svc', 'idx'],
            activeEdges: ['svc-idx'],
            nodeState: { idx: { tone: 'ok', badge: '6 candidates' } },
            packets: [{ path: ['idx', 'svc'], label: '6 rows', tone: 'data' }],
            inspect: [{ label: 'Candidates', content: 'id  lat      lng        cell\nd1  37.7793  -122.4193  9q8yy\nd2  37.7694  -122.4262  9q8yy\nd3  37.7858  -122.4064  9q8yy\nd4  37.7720  -122.4370  9q8yv\nd5  37.7680  -122.4430  9q8yv\nd6  37.7955  -122.3937  9q8zn' }],
          },
          {
            title: 'Check exact distances',
            caption: 'The service computes each candidate’s haversine distance and drops anyone beyond 2 km. Two candidates go. Driver d4 stays, and it came from a **neighbor** cell. Searching only `9q8yy` would have missed a driver 1.6 km away.',
            focus: ['svc'],
            nodeState: { svc: { tone: 'busy', badge: '4 of 6 kept' } },
            inspect: [{ label: 'Haversine distances', content: 'd1  0.49 km  keep\nd2  0.86 km  keep\nd4  1.58 km  keep   (neighbor cell 9q8yv)\nd3  1.67 km  keep\nd5  2.21 km  drop\nd6  3.22 km  drop' }],
          },
          {
            title: 'Return the nearest first',
            caption: 'The service sorts by distance and returns the list. The work was proportional to the drivers in nine small cells, not to every driver in the band or the world.',
            focus: ['rider', 'svc'],
            activeEdges: ['r-svc'],
            nodeState: { rider: { tone: 'ok', badge: '4 drivers' } },
            packets: [{ path: ['svc', 'rider'], label: '4 drivers', tone: 'response' }],
            inspect: [{ label: 'Response', content: '{ "drivers": [\n  { "id": "d1", "km": 0.49 },\n  { "id": "d2", "km": 0.86 },\n  { "id": "d4", "km": 1.58 },\n  { "id": "d3", "km": 1.67 } ] }' }],
          },
        ],
      },
    },
    {
      kind: 'think',
      question: 'Why not use six-character cells for the 2 km search? They are smaller, so each cell holds fewer drivers.',
      answer:
        'A six-character cell here is only about 610 m by 970 m. A circle of radius 2 km is 4 km across, so it spreads over far more than the 3 × 3 block. Searching only nine cells would miss drivers. You would have to list every small cell that touches the circle, which is dozens of lookups. The usual rule is to choose cells about as large as the radius, accept some extra candidates, and filter them by exact distance.',
    },
    { kind: 'heading', text: 'Quadtrees: cells that adapt to density' },
    {
      kind: 'text',
      text: 'Geohash cells form a fixed grid. A five-character cell is the same size over a busy downtown and over empty desert, so one cell might hold 5,000 drivers and another none. A **quadtree** sizes its cells to the data instead. Start with one cell. When it holds more than a set number of points, split it into four equal quarters and move its points down into them. Repeat wherever it gets crowded.\n\nThe example uses a flat 100 × 100 map and a limit of 4 points per cell, to keep the numbers small. Real quadtrees use a larger limit.',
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
            caption: 'NE’s points spread into its quarters. The tree is now deep where points are dense and shallow where they are sparse. No cell holds more than four points.',
            focus: ['root', ...level1, ...level2],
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
            packets: [{ path: ['root', 'ne', 'ne-nw'], label: 'find (72, 78)' }],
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
            caption: 'As with geohash, the cells only find candidates. The exact distance keeps P1 and P4. P3, far away in SW, was never examined.',
            focus: ['ne-nw', 'ne-ne'],
            nodeState: { 'ne-nw': { tone: 'ok', badge: 'P1 kept' }, 'ne-ne': { tone: 'ok', badge: 'P4 kept' } },
            inspect: [{ label: 'Distances from (72, 78)', content: 'P1 (70, 80)   2.8   keep\nP4 (75, 85)   7.6   keep\nP2 (80, 70)  11.3   drop\nP5 (85, 90)  17.7   drop\nP6 (60, 95)  20.8   drop' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Quadtrees shine when density varies a lot, as it does between city centers and the countryside. The cost is that the tree is a structure you build and maintain yourself, usually in memory. When points move, they must be removed from one leaf and added to another, and cells may split or merge. A geohash, by contrast, is a plain string that you can recompute anywhere and store in any database.',
    },
    { kind: 'heading', text: 'Other cell systems: S2 and H3' },
    {
      kind: 'text',
      text: 'Geohash cells are rectangles in latitude and longitude, so they get narrower toward the poles. Two widely used libraries take different approaches.\n\n**S2**, an open-source geometry library, projects the six faces of a cube onto the sphere. Each face is one cell at level 0. Every cell splits into four children, again and again, down to level 30. A level 30 cell is about 1 cm across. Cells are numbered along a **space-filling curve**: a line that winds through every cell once without jumping. So cells with nearby numbers are usually close on the map, like geohash prefixes. S2 can also cover any shape, such as a circle or a city boundary, with a set of cells.\n\n**H3**, open-sourced by Uber in 2018, uses hexagons. It has 16 resolutions, and each finer one has cells one seventh the area. A hexagon’s six neighbors are all the same distance from its center. With squares, the diagonal neighbors are farther away than the side neighbors.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Uber’s H3',
      text: 'Uber wrote in 2018 that it uses H3 for optimizing ride pricing and dispatch. The post gives surge pricing as an example: it is calculated by measuring supply and demand in hexagons ([source](https://www.uber.com/blog/h3/)). The same post notes a trade-off: a hexagon cannot be divided exactly into seven smaller hexagons, so finer cells are only approximately inside their parent. At resolution 9 an average hexagon covers about 0.1 km², according to the [H3 documentation](https://h3geo.org/docs/core-library/restable).',
    },
    { kind: 'heading', text: 'Keeping moving drivers up to date' },
    {
      kind: 'text',
      text: 'Restaurants stay put. Drivers do not. Suppose 100,000 drivers are online and each reports every 4 seconds. That is 25,000 location writes per second. Each position matters only until the next one arrives, a few seconds later. So teams usually keep live positions in an **in-memory store** rather than on disk in the main database.\n\n[Redis](lesson:stateless-services-and-sessions) has geo commands built for this. It stores a geo index as a **sorted set**: a collection of members, each with a number called its score, kept in score order. For geo, the score is a 52-bit geohash of the position. Redis builds it by interleaving latitude and longitude bits, the same idea as in the diagram above.',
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
            inspect: [{ label: 'Location update', content: 'POST /drivers/d4/location\n{ "lat": 37.7720, "lng": -122.4370,\n  "at": "2026-11-30T09:15:42Z" }' }],
            loop: true,
          },
          {
            title: 'Overwrite the old position',
            caption: '`GEOADD` takes longitude first, then latitude. If driver d4 is already in the set, its position is simply replaced. A second sorted set records when each driver was last heard from.',
            focus: ['svc', 'redis'],
            activeEdges: ['svc-redis'],
            packets: [{ path: ['svc', 'redis'], label: 'GEOADD …', tone: 'data' }],
            inspect: [{ label: 'Redis commands', content: 'GEOADD drivers:sf -122.4370 37.7720 d4\nZADD drivers:sf:seen 1796030142 d4' }],
          },
          {
            title: 'A rider asks for nearby drivers',
            caption: 'Meanwhile, a rider opens the app. The request goes to any instance of the location service.',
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
            inspect: [{ label: 'Redis command', content: 'GEOSEARCH drivers:sf\n  FROMLONLAT -122.4194 37.7749\n  BYRADIUS 2 km ASC COUNT 10 WITHDIST' }],
          },
          {
            title: 'Nearest drivers come back',
            caption: 'Redis returns each driver with its distance, nearest first. The service passes the list to the rider’s app.',
            focus: ['svc', 'redis', 'rider'],
            activeEdges: ['svc-redis', 'r-svc'],
            nodeState: { rider: { tone: 'ok', badge: '4 drivers' } },
            packets: [
              { path: ['redis', 'svc'], label: '4 drivers', tone: 'data' },
              { path: ['svc', 'rider'], label: '4 drivers', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Reply (distances rounded)', content: '1) "d1"  0.49\n2) "d2"  0.86\n3) "d4"  1.58\n4) "d3"  1.67' }],
          },
          {
            title: 'Remove drivers who went quiet',
            caption: 'A driver whose phone loses signal stops sending updates but stays in the set. Members of a sorted set cannot expire on their own. A cleanup job finds drivers not heard from in 30 seconds and removes them.',
            focus: ['svc', 'redis'],
            activeEdges: ['svc-redis'],
            nodeState: { redis: { tone: 'warn', badge: 'd9 is stale' } },
            packets: [{ path: ['svc', 'redis'], label: 'ZREM d9', tone: 'data' }],
            inspect: [{ label: 'Cleanup (every few seconds)', content: 'ZRANGE drivers:sf:seen -inf 1796030112 BYSCORE\n→ 1) "d9"\nZREM drivers:sf d9\nZREM drivers:sf:seen d9' }],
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
        '**Split by area.** One key per city keeps each sorted set small, and different cities can live on different Redis servers. This is [sharding](lesson:sharding) with the city as the shard key. Riders near a city boundary may need two lookups.',
        '**Accept slightly stale data.** A position a few seconds old is fine for showing cars on a map. The final match between rider and driver can confirm the latest position.',
        '**Do not treat the in-memory copy as the record.** If Redis restarts, drivers simply report again within seconds. Trips, payments and history still go to a durable database.',
        '**Throttle updates.** Phones can skip an update when the driver has barely moved, which saves battery, bandwidth and writes.',
      ],
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'Redis details worth knowing',
      text: 'The geo commands appeared in Redis 3.2. `GEOSEARCH`, added in 6.2, replaces the older `GEORADIUS` commands, which are now deprecated. Redis can index latitudes only between about −85.05° and 85.05°, so points very close to the poles are rejected. Its documentation says the spherical model can be off by up to 0.5%, which is fine for maps and matching.',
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
        ['H3', 'Hexagons', 'No', 'Equal-distance neighbors; grouping data by area', 'Child cells only approximately fit inside parents'],
        ['R-tree (PostGIS)', 'Nested bounding boxes', 'Yes', 'Points and shapes inside SQL, with joins', 'Each position update is a database write plus an index update'],
      ],
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'PostGIS: the same two phases in SQL',
      text: 'PostGIS adds geographic types and functions to PostgreSQL. Its spatial index is an **R-tree**, which groups nearby shapes into nested rectangles. It is built with GiST, PostgreSQL’s framework for custom index types. The PostGIS docs describe the familiar two phases. The index finds features whose bounding boxes intersect the search area, then an exact test runs only on those. `ST_DWithin(a, b, 2000)` on the geography type means "within 2,000 meters", and it uses the index automatically.',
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
       ST_Distance(pos, ST_SetSRID(ST_MakePoint(-122.4194, 37.7749), 4326)::geography) AS meters
FROM drivers
WHERE ST_DWithin(pos, ST_SetSRID(ST_MakePoint(-122.4194, 37.7749), 4326)::geography, 2000)
ORDER BY meters
LIMIT 10;`,
    },
    {
      kind: 'think',
      question: 'Your cleanup job removes drivers not heard from in 30 seconds. Why not make that 5 seconds, so riders never see a stale car?',
      answer:
        'Phones report every few seconds, but networks are unreliable. A driver in a tunnel or a weak-signal area might miss one or two updates. With a 5-second cutoff, healthy drivers would flicker off and on the map, and could miss ride requests. The cutoff should be several update intervals long. Freshness is then handled where it matters, by confirming the driver’s latest position when a match is made.',
    },
  ],
  takeaways: [
    'A normal B-tree sorts by one value, so a latitude and longitude box query scans a whole band of the planet.',
    'Geospatial indexes map 2D positions to **cells** whose ids sort well. Nearby points usually share a cell or sit in neighboring cells.',
    'A **geohash** alternately halves longitude and latitude, interleaves the bits and writes them in base32. Longer hashes name smaller cells.',
    'Always search the cell **and its neighbors** with cells about as big as the radius, then filter candidates by exact distance.',
    'A **quadtree** splits crowded cells into four, adapting to density. S2 and H3 are cell systems for the whole sphere; H3 uses hexagons.',
    'Fast-moving positions belong in memory, for example Redis `GEOADD` and `GEOSEARCH`, with a cleanup for drivers who go quiet.',
  ],
  explainIt:
    'A normal index sorts by one value, so "drivers within 2 km" on latitude and longitude scans a whole band of the planet. Instead, I map positions to cells. A geohash halves the world by longitude and latitude in turn, interleaves the bits and writes them in base32, so nearby points share prefixes. To search, I pick a cell size about as big as the radius and look in the rider’s cell plus its eight neighbors. That covers the edge cases. Then I filter the candidates by exact haversine distance. Quadtrees adapt cell size to density, and S2 and H3 are sphere-wide alternatives. For moving drivers, I would keep live positions in Redis with `GEOADD` and `GEOSEARCH`, sharded by city, and remove drivers who stop reporting.',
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
