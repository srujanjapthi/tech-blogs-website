import { defineLesson } from '@/content/types';
import type { DiagramEdge, DiagramNode } from '@/engine/diagram/types';

const lines = (...l: string[]) => l.join('\n');

// ---------------------------------------------------------------------------
// Architecture nodes (800 x 480)
// ---------------------------------------------------------------------------

const customer: DiagramNode = {
  id: 'customer',
  label: 'Customer',
  sublabel: 'orders food',
  kind: 'mobile',
  x: 75,
  y: 90,
  w: 126,
  info: 'Ravi’s phone. It places the order, then keeps one live connection open to show the status and the rider moving on the map.',
};

const restaurant: DiagramNode = {
  id: 'restaurant',
  label: 'Restaurant',
  sublabel: 'tablet',
  kind: 'mobile',
  x: 75,
  y: 250,
  w: 126,
  info: 'A tablet on the counter at Imran’s Biryani House. It rings when an order arrives, and the staff tap Accept or Reject.',
};

const rider: DiagramNode = {
  id: 'rider',
  label: 'Rider',
  sublabel: 'phone, GPS',
  kind: 'mobile',
  x: 75,
  y: 410,
  w: 126,
  info: 'A delivery rider’s phone. While the rider is on shift, it sends its position every few seconds and receives delivery offers.',
};

const gateway: DiagramNode = {
  id: 'gateway',
  label: 'Gateways',
  sublabel: 'connections',
  kind: 'gateway',
  x: 245,
  y: 250,
  w: 124,
  info: 'The front door for all three apps. Gateways end HTTPS requests and hold the long-lived connections ([WebSockets or SSE](lesson:real-time-communication)) used to push offers, status changes and rider positions.',
};

const orders: DiagramNode = {
  id: 'orders',
  label: 'Order service',
  sublabel: 'state machine',
  kind: 'service',
  x: 410,
  y: 80,
  w: 150,
  info: 'Owns every order and the rules for moving it from one status to the next. It’s the only service allowed to change an order’s status.',
};

const ordersDb: DiagramNode = {
  id: 'ordersdb',
  label: 'Orders DB',
  sublabel: 'source of truth',
  kind: 'database',
  x: 615,
  y: 80,
  w: 146,
  info: 'A relational database holding orders, their status history and delivery offers. Status changes run in [transactions](lesson:transactions-and-acid), so two services can never move one order in two directions.',
};

const payments: DiagramNode = {
  id: 'payments',
  label: 'Payments',
  sublabel: 'card, UPI',
  kind: 'service',
  x: 730,
  y: 170,
  w: 116,
  info: 'Authorizes the amount when the order is placed and captures it after delivery. With UPI, the hold is a one-time mandate that blocks the amount in the customer’s account. The whole story of moving money safely is in [Project: Payment System](lesson:design-payment-system).',
};

const events: DiagramNode = {
  id: 'events',
  label: 'Order events',
  sublabel: 'stream',
  kind: 'queue',
  x: 420,
  y: 250,
  w: 140,
  info: 'A durable [event stream](lesson:pub-sub-and-event-streaming). Every status change becomes an event here, and dispatch, notifications and analytics each read it at their own pace.',
};

const dispatch: DiagramNode = {
  id: 'dispatch',
  label: 'Dispatch',
  sublabel: 'matches riders',
  kind: 'service',
  x: 600,
  y: 250,
  w: 140,
  info: 'Finds riders near the restaurant, scores them, and offers the delivery to one rider at a time until someone accepts.',
};

const eta: DiagramNode = {
  id: 'eta',
  label: 'ETA',
  sublabel: 'travel times',
  kind: 'service',
  x: 735,
  y: 345,
  w: 124,
  info: 'Estimates how long things will take: a rider’s ride to the restaurant, the cooking time, and the ride to the customer.',
};

const location: DiagramNode = {
  id: 'location',
  label: 'Location service',
  sublabel: 'rider positions',
  kind: 'service',
  x: 410,
  y: 420,
  w: 168,
  info: 'Receives every rider’s position updates. It keeps the geo index current and passes positions on to customers who are tracking an order.',
};

const geo: DiagramNode = {
  id: 'geo',
  label: 'Geo index',
  sublabel: 'Redis, in memory',
  kind: 'cache',
  x: 625,
  y: 420,
  w: 150,
  info: 'Where every rider on shift is right now, in a Redis geo set per city ([geospatial indexing](lesson:geospatial-indexing)). Dispatch checks each rider’s state before offering a job. Positions are overwritten every few seconds, so losing them costs nothing: riders report again.',
};

const archEdges: DiagramEdge[] = [
  { id: 'c-gw', from: 'customer', to: 'gateway', both: true },
  { id: 'r-gw', from: 'restaurant', to: 'gateway', both: true },
  { id: 'd-gw', from: 'rider', to: 'gateway', both: true },
  { id: 'gw-orders', from: 'gateway', to: 'orders' },
  { id: 'orders-db', from: 'orders', to: 'ordersdb' },
  { id: 'orders-pay', from: 'orders', to: 'payments' },
  { id: 'orders-events', from: 'orders', to: 'events' },
  { id: 'events-dispatch', from: 'events', to: 'dispatch' },
  { id: 'dispatch-orders', from: 'dispatch', to: 'orders' },
  { id: 'gw-loc', from: 'gateway', to: 'location', both: true },
  { id: 'loc-geo', from: 'location', to: 'geo' },
  { id: 'dispatch-geo', from: 'dispatch', to: 'geo' },
  { id: 'dispatch-eta', from: 'dispatch', to: 'eta' },
  { id: 'loc-eta', from: 'location', to: 'eta' },
  { id: 'dispatch-gw', from: 'dispatch', to: 'gateway', curve: 60 },
];

// ---------------------------------------------------------------------------
// Order state machine (800 x 420)
// ---------------------------------------------------------------------------

const state = (id: string, label: string, x: number, y: number, w: number, info: string): DiagramNode => ({
  id,
  label,
  kind: 'generic',
  x,
  y,
  w,
  info,
});

const sPlaced = state('placed', 'Placed', 90, 80, 112, 'The order is saved and the money is on hold. The restaurant hasn’t answered yet.');
const sAccepted = state('accepted', 'Accepted', 340, 80, 116, 'The restaurant said yes and gave a cooking time. Dispatch will find a rider in time for the food.');
const sAssigned = state('assigned', 'Rider assigned', 620, 80, 160, 'A rider accepted the offer and is riding to the restaurant.');
const sPicked = state('picked', 'Picked up', 620, 230, 120, 'The rider has the food and is riding to the customer.');
const sDelivered = state('delivered', 'Delivered', 620, 380, 120, 'The food reached the customer. The payment is captured. This is a final state: nothing moves the order after this.');
const sRejected = state('rejected', 'Rejected', 90, 230, 116, 'The restaurant said no, or didn’t answer in time. The hold on the money is released. A final state.');
const sCancelled = state('cancelled', 'Cancelled', 340, 230, 120, 'The customer cancelled before the restaurant accepted. The hold is released. A final state.');

const stateEdges: DiagramEdge[] = [
  { id: 'p-a', from: 'placed', to: 'accepted', label: 'accepts' },
  { id: 'a-s', from: 'accepted', to: 'assigned', label: 'rider accepts', curve: -24 },
  { id: 's-a', from: 'assigned', to: 'accepted', label: 'rider cancels', curve: -24 },
  { id: 's-k', from: 'assigned', to: 'picked', label: 'picked up' },
  { id: 'k-d', from: 'picked', to: 'delivered', label: 'delivered' },
  { id: 'p-r', from: 'placed', to: 'rejected', label: 'rejects' },
  { id: 'p-c', from: 'placed', to: 'cancelled', label: 'cancels' },
];

// ---------------------------------------------------------------------------
// Placing an order (800 x 380)
// ---------------------------------------------------------------------------

const pCustomer: DiagramNode = { ...customer, x: 75, y: 100, label: 'Ravi', sublabel: 'customer', info: 'Ravi, ordering dinner to his flat in HSR Layout.' };
const pRestaurant: DiagramNode = { ...restaurant, x: 75, y: 300 };
const pGateway: DiagramNode = { ...gateway, x: 245, y: 200 };
const pOrders: DiagramNode = { ...orders, x: 430, y: 100 };
const pPayments: DiagramNode = { ...payments, x: 660, y: 100 };
const pDb: DiagramNode = { ...ordersDb, x: 660, y: 230 };
const pEvents: DiagramNode = { ...events, x: 430, y: 300 };

const placeEdges: DiagramEdge[] = [
  { id: 'c-gw', from: 'customer', to: 'gateway', both: true },
  { id: 'r-gw', from: 'restaurant', to: 'gateway', both: true },
  { id: 'gw-orders', from: 'gateway', to: 'orders' },
  { id: 'orders-pay', from: 'orders', to: 'payments' },
  { id: 'orders-db', from: 'orders', to: 'ordersdb' },
  { id: 'orders-events', from: 'orders', to: 'events' },
  { id: 'events-gw', from: 'events', to: 'gateway' },
];

// ---------------------------------------------------------------------------
// Dispatch (800 x 420)
// ---------------------------------------------------------------------------

const dEvents: DiagramNode = { ...events, x: 110, y: 90 };
const dDispatch: DiagramNode = { ...dispatch, x: 360, y: 210 };
const dGeo: DiagramNode = { ...geo, x: 110, y: 230 };
const dEta: DiagramNode = { ...eta, x: 110, y: 360 };
const dOrders: DiagramNode = { ...orders, x: 610, y: 80 };
const arjun: DiagramNode = {
  id: 'arjun',
  label: 'Arjun',
  sublabel: 'rider, 2.3 km',
  kind: 'mobile',
  x: 640,
  y: 230,
  w: 134,
  info: 'An available rider 2.3 km from the restaurant. Right now he’s riding with his phone in his pocket.',
};
const kabir: DiagramNode = {
  id: 'kabir',
  label: 'Kabir',
  sublabel: 'rider, 1.1 km',
  kind: 'mobile',
  x: 640,
  y: 360,
  w: 134,
  info: 'An available rider 1.1 km from the restaurant, waiting near a busy junction.',
};

const dispatchEdges: DiagramEdge[] = [
  { id: 'events-dispatch', from: 'events', to: 'dispatch' },
  { id: 'dispatch-geo', from: 'dispatch', to: 'geo' },
  { id: 'dispatch-eta', from: 'dispatch', to: 'eta' },
  { id: 'dispatch-orders', from: 'dispatch', to: 'orders' },
  { id: 'dispatch-arjun', from: 'dispatch', to: 'arjun', both: true },
  { id: 'dispatch-kabir', from: 'dispatch', to: 'kabir', both: true },
];

// ---------------------------------------------------------------------------
// Live tracking (800 x 400)
// ---------------------------------------------------------------------------

const tKabir: DiagramNode = { ...kabir, x: 75, y: 90, w: 130, sublabel: 'on the trip', info: 'Kabir has picked up Ravi’s biryani and is riding to HSR Layout. His phone sends its position every 4 seconds.' };
const gwA: DiagramNode = {
  id: 'gwa',
  label: 'Gateway A',
  sublabel: 'holds Kabir',
  kind: 'gateway',
  x: 250,
  y: 90,
  w: 130,
  info: 'The gateway server holding Kabir’s WebSocket. It passes his position updates to the location service.',
};
const gwB: DiagramNode = {
  id: 'gwb',
  label: 'Gateway B',
  sublabel: 'holds Ravi',
  kind: 'gateway',
  x: 250,
  y: 300,
  w: 130,
  info: 'The gateway server holding Ravi’s tracking stream. It subscribed to the channel for order 9041 when Ravi opened the tracking screen.',
};
const tLocation: DiagramNode = { ...location, x: 455, y: 90 };
const tGeo: DiagramNode = { ...geo, x: 680, y: 90 };
const tEta: DiagramNode = { ...eta, x: 680, y: 200 };
const tPubsub: DiagramNode = {
  id: 'pubsub',
  label: 'Pub/sub',
  sublabel: 'one channel per order',
  kind: 'queue',
  x: 455,
  y: 300,
  w: 186,
  info: 'Fire-and-forget [pub/sub](lesson:pub-sub-and-event-streaming): a message reaches only the servers subscribed at that moment. Fine here, because a missed position is replaced 4 seconds later.',
};
const tRavi: DiagramNode = { ...customer, x: 75, y: 300, w: 130, label: 'Ravi', sublabel: 'tracking', info: 'Ravi has the tracking screen open. His app holds a Server-Sent Events stream to Gateway B.' };

const trackEdges: DiagramEdge[] = [
  { id: 'k-gwa', from: 'kabir', to: 'gwa' },
  { id: 'gwa-loc', from: 'gwa', to: 'location' },
  { id: 'loc-geo', from: 'location', to: 'geo' },
  { id: 'loc-eta', from: 'location', to: 'eta' },
  { id: 'loc-ps', from: 'location', to: 'pubsub' },
  { id: 'ps-gwb', from: 'pubsub', to: 'gwb' },
  { id: 'gwb-ravi', from: 'gwb', to: 'customer', both: true },
  { id: 'gwb-loc', from: 'gwb', to: 'location' },
];

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'It’s 8:10 on a Friday night, and Ravi has just got home to HSR Layout. He opens a food app, picks a paneer biryani and a raita from Imran’s Biryani House, pays ₹324 with UPI and taps Place order. Then he watches the screen. "Restaurant accepted." "Arjun is on the way." A little bike starts moving across his map. At 8:44 the doorbell rings.\n\nThree different people made that happen, and none of them talked to each other. The kitchen had to say yes. A rider had to be found who would reach the restaurant just as the biryani came off the stove, not ten minutes before and not ten minutes after. Ravi’s map had to move every few seconds while thousands of other bikes moved on thousands of other maps.\n\nAnd things go wrong all evening. Kitchens run out of paneer, riders don’t answer, phones lose signal in basements. Let’s design the system with the [nine-step framework](lesson:system-design-framework).',
    },
    {
      kind: 'callout',
      tone: 'note',
      text: 'This is a design *in the style of* popular food delivery apps, built from the concepts in this course. It doesn’t describe how any particular company does it.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'The supervisor at a prepaid auto stand',
      text: 'Think of the prepaid auto booth outside a busy railway station. You pay at the counter and get a slip with your destination. The supervisor looks along the stand, picks a free driver who’s close and well placed for your trip, and calls him. If the driver waves no, or doesn’t look up, the supervisor doesn’t wait forever. After a few seconds he calls the next one. The slip records each stage: paid, driver given, trip done.\n\nA food delivery backend is that supervisor, running thousands of stands at once. The difference: here the "stand" is a whole city, and the drivers never stop moving.',
    },
    {
      kind: 'table',
      caption: 'Each part of the auto stand has a partner in the design.',
      columns: ['At the auto stand', 'In food delivery'],
      rows: [
        ['Paying at the counter before the trip', 'Authorizing the payment when the order is placed'],
        ['The slip, stamped at each stage', 'The order and its status: placed, accepted, rider assigned, picked up, delivered'],
        ['The supervisor’s view of who’s free and nearby', 'The geo index of available riders'],
        ['Choosing a driver who suits this trip, not just the closest', 'Dispatch scoring'],
        ['Calling a driver, then moving on after a few seconds', 'An offer with a timeout, then reassignment'],
      ],
    },
    {
      kind: 'text',
      text: '**The order is the slip, dispatch is the supervisor, and a timeout keeps the queue moving.**',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Order status', meaning: 'The stage an order is in, such as Placed or Picked up. The allowed moves between stages form a **state machine**.' },
        { term: 'Dispatch', meaning: 'Choosing which rider delivers an order.' },
        { term: 'Offer', meaning: 'A delivery proposed to one rider, who has a few seconds to accept before it goes to someone else.' },
        { term: 'Location update', meaning: 'A small message from a rider’s phone with its latitude, longitude and time, sent every few seconds.' },
        { term: 'ETA', meaning: 'Estimated time of arrival: how long until the rider reaches the restaurant, or the food reaches the customer.' },
      ],
    },
    { kind: 'heading', text: 'Requirements' },
    {
      kind: 'table',
      caption: 'Out of scope: restaurant search and menus, ratings, promotions, grocery delivery and rider payouts.',
      columns: ['Type', 'Requirement'],
      rows: [
        ['Functional', 'A customer **places an order** from one restaurant and **pays** online.'],
        ['Functional', 'The restaurant **accepts or rejects** it and gives a cooking time.'],
        ['Functional', 'The system **assigns a rider**, who can accept or decline the offer.'],
        ['Functional', 'The customer sees the **status** and the rider’s **live position** with an ETA.'],
        ['Functional', 'Orders can be **cancelled**; failed or rejected orders are **refunded**.'],
        ['Latency', 'A status change reaches the customer within a couple of seconds. The rider on the map is at most about 5 seconds behind.'],
        ['Dispatch', 'A rider reaches the restaurant about when the food is ready. Once dispatch starts looking, most orders get a rider within a minute.'],
        ['Correctness', 'An order is never given to two riders, and a payment is never captured twice.'],
        ['Availability', 'Placing and tracking orders at 99.95%. If live positions fail, status updates still work.'],
      ],
    },
    { kind: 'heading', text: 'Estimates' },
    {
      kind: 'text',
      text: 'These numbers are assumptions for this exercise, not facts about any real service. The method comes from [back-of-the-envelope estimation](lesson:back-of-the-envelope).',
    },
    {
      kind: 'code',
      language: 'text',
      caption: 'Assumptions first, then the arithmetic. All results are rounded.',
      code: `Assumptions
  Orders              2 million per day
  Dinner peak         30% of orders between 7:30 and 9:30 pm
  Riders online       200,000 at the dinner peak
  Location update     every 4 seconds while on shift
  Order lifetime      ~40 minutes from placed to delivered
  Order record        ~2 KB with items and status history
  Location update     ~100 bytes

Peak orders   2M × 30% = 600,000 in 7,200 s ≈ 83 per second
              ≈ 5,000 orders per minute
Average       2M ÷ 86,400 s ≈ 23 per second
Locations     200,000 riders ÷ 4 s = 50,000 updates per second
Live orders   83/s × 2,400 s ≈ 200,000 orders in flight at peak
Tracking      200,000 customers × 1 update every 4 s
              ≈ 50,000 pushes per second
Order data    2M × 2 KB = 4 GB per day
Locations     50,000/s × 100 B = 5 MB/s at peak`,
    },
    {
      kind: 'text',
      text: 'The "live orders" line multiplies how fast orders arrive by how long each one lasts. If 83 orders start every second and each lives for 2,400 seconds, about 200,000 are open at any moment.\n\nTwo very different workloads come out of this. **Orders** are few, about 83 a second at the busiest, but each one is money and must never be lost or double-assigned. That’s a job for a relational database with [transactions](lesson:transactions-and-acid). **Locations** are 600 times more frequent, and each one is worthless 4 seconds later. Writing them to disk in the orders database would be a waste. They belong in memory.\n\n**Orders are rare and precious. Locations are constant and throwaway. Store them differently.**',
    },
    { kind: 'heading', text: 'API' },
    {
      kind: 'text',
      text: 'Placing an order and the restaurant’s answers are ordinary REST calls ([APIs](lesson:apis-rest-graphql-grpc)). Anything the server must push (a new offer for a rider, a status change, the rider’s position) travels over a long-lived connection ([real-time communication](lesson:real-time-communication)). The rider app uses a WebSocket, because it talks both ways: positions up, offers down. Ravi’s tracking screen only listens, so a Server-Sent Events (SSE) stream is enough.',
    },
    {
      kind: 'code',
      language: 'http',
      caption: 'Placing an order. The Idempotency-Key makes a retry after a dropped connection safe.',
      code: `POST /v1/orders HTTP/1.1
Host: api.food.example
Authorization: Bearer <token>
Idempotency-Key: 3f9a2c1e-5d7b-4e08-9a61-2b4c8d0e7f13
Content-Type: application/json

{
  "restaurantId": "r_118",
  "items": [ { "itemId": "i_paneer_biryani", "qty": 1 },
             { "itemId": "i_raita", "qty": 1 } ],
  "addressId": "a_ravi_home",
  "paymentMethod": "upi"
}

HTTP/1.1 201 Created
Location: /v1/orders/9041
Content-Type: application/json

{ "orderId": "9041", "status": "PLACED", "totalPaise": 32400 }`,
    },
    {
      kind: 'text',
      text: 'If Ravi’s phone loses signal after tapping Place order, the app sends the same request again with the same `Idempotency-Key`. The server finds the order it already created for that key and returns it, so Ravi never pays for two biryanis ([idempotency](lesson:delivery-guarantees-and-idempotency)). Money is stored as paise in whole numbers: ₹324 is `32400`.',
    },
    {
      kind: 'table',
      columns: ['Endpoint or stream', 'Who uses it', 'Purpose'],
      rows: [
        ['`GET /v1/orders/{id}`', 'Customer', 'The current status, rider and ETA. Also used to catch up after reconnecting.'],
        ['`GET /v1/orders/{id}/track`', 'Customer', 'An SSE stream of status changes and rider positions.'],
        ['`POST /v1/orders/{id}/cancel`', 'Customer', 'Cancel, if the order’s status still allows it.'],
        ['`POST /v1/restaurant/orders/{id}/accept`', 'Restaurant', 'Accept, with a cooking time in minutes.'],
        ['`POST /v1/restaurant/orders/{id}/reject`', 'Restaurant', 'Reject, with a reason such as "item unavailable".'],
        ['Rider WebSocket', 'Rider', 'Position updates up; offers down; accept or decline an offer.'],
      ],
    },
    { kind: 'heading', text: 'Data model' },
    {
      kind: 'code',
      language: 'sql',
      caption: 'Orders and offers live in a relational database. Live positions don’t: they’re in Redis.',
      code: `CREATE TABLE orders (
  order_id       BIGINT PRIMARY KEY,
  customer_id    BIGINT NOT NULL,
  restaurant_id  BIGINT NOT NULL,
  rider_id       BIGINT,                  -- null until assigned
  status         TEXT   NOT NULL,         -- PLACED, ACCEPTED, ...
  total_paise    BIGINT NOT NULL,
  food_ready_at  TIMESTAMPTZ,             -- set when accepted
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE order_events (               -- the status history
  order_id    BIGINT,
  seq         INT,
  from_status TEXT,
  to_status   TEXT NOT NULL,
  at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (order_id, seq)
);

CREATE TABLE offers (
  offer_id    BIGINT PRIMARY KEY,
  order_id    BIGINT NOT NULL,
  rider_id    BIGINT NOT NULL,
  status      TEXT   NOT NULL,            -- PENDING, ACCEPTED,
                                          -- DECLINED, EXPIRED
  expires_at  TIMESTAMPTZ NOT NULL
);`,
    },
    {
      kind: 'text',
      text: 'The `orders` row says where an order is now. `order_events` says how it got there, which support staff need when Ravi asks why his food was late. `offers` records every rider who was asked and what they said.\n\nLive positions sit in a Redis geo set per city, as in [geospatial indexing](lesson:geospatial-indexing): `GEOADD riders:blr <lng> <lat> r_kabir`. A small hash per rider holds their state (`available`, `offered` or `on_trip`), so dispatch can skip riders who are busy.',
    },
    { kind: 'heading', text: 'Architecture, built up step by step' },
    {
      kind: 'text',
      text: 'We’ll start with the smallest design that works and add one box at a time. Each box answers a requirement or a number from above.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Building the food delivery backend',
        width: 800,
        height: 480,
        nodes: [
          customer,
          restaurant,
          rider,
          gateway,
          orders,
          ordersDb,
          { ...payments, hidden: true },
          { ...events, hidden: true },
          { ...dispatch, hidden: true },
          { ...eta, hidden: true },
          { ...location, hidden: true },
          { ...geo, hidden: true },
        ],
        edges: archEdges,
        steps: [
          {
            title: 'Start with an order service',
            caption: 'All three apps reach the backend through the gateways. One order service stores orders in one database. With staff assigning riders by phone, this already works for a single neighborhood.',
            focus: ['customer', 'restaurant', 'rider', 'gateway', 'orders', 'ordersdb'],
            activeEdges: ['c-gw', 'r-gw', 'd-gw', 'gw-orders', 'orders-db'],
          },
          {
            title: 'Add payments',
            caption: 'When Ravi places an order, the payment service puts a hold on ₹324. The money is only taken after delivery, so a rejected order costs him nothing.',
            show: ['payments'],
            focus: ['orders', 'payments'],
            activeEdges: ['orders-pay'],
          },
          {
            title: 'Publish every status change',
            caption: 'Each time an order changes status, the order service writes an event to a durable stream. Other services react to events instead of being called one by one, so the order service doesn’t wait on any of them.',
            show: ['events'],
            focus: ['orders', 'events'],
            activeEdges: ['orders-events'],
          },
          {
            title: 'Add a dispatch service',
            caption: 'Dispatch reads the stream. When an order becomes Accepted, it plans when to look for a rider, so one arrives as the food is ready, and it reports the chosen rider back to the order service.',
            show: ['dispatch'],
            focus: ['events', 'dispatch', 'orders'],
            activeEdges: ['events-dispatch', 'dispatch-orders'],
          },
          {
            title: 'Add a location service',
            caption: '50,000 position updates a second arrive from riders’ phones. A separate location service takes them, so this flood never touches the order service or its database.',
            show: ['location'],
            focus: ['rider', 'gateway', 'location'],
            activeEdges: ['d-gw', 'gw-loc'],
          },
          {
            title: 'Keep positions in a geo index',
            caption: 'The location service overwrites each rider’s position in a Redis geo set. Dispatch asks that index "who’s within 3 km of this restaurant?" and gets an answer in about a millisecond.',
            show: ['geo'],
            focus: ['location', 'geo', 'dispatch'],
            activeEdges: ['loc-geo', 'dispatch-geo'],
          },
          {
            title: 'Add an ETA service',
            caption: 'Dispatch needs travel times to score riders, and the tracking screen needs them for "arriving in 11 min". One ETA service answers both.',
            show: ['eta'],
            focus: ['dispatch', 'eta', 'location'],
            activeEdges: ['dispatch-eta', 'loc-eta'],
          },
          {
            title: 'Push offers to riders',
            caption: 'Dispatch sends each offer through the gateway that holds the chosen rider’s WebSocket. The rider’s answer comes back the same way.',
            focus: ['dispatch', 'gateway', 'rider'],
            activeEdges: ['dispatch-gw', 'd-gw'],
          },
          {
            title: 'Push positions to customers',
            caption: 'While Ravi’s order is on its way, the location service forwards his rider’s position to the gateway holding Ravi’s tracking stream, and his map moves.',
            focus: ['location', 'gateway', 'customer'],
            activeEdges: ['gw-loc', 'c-gw'],
          },
          {
            title: 'The complete design',
            caption: 'Two paths share the gateways. The order path is small, transactional and durable. The location path is huge, in memory and disposable. Dispatch sits between them.',
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**One path for money and promises, another for moving dots. Never let the dots slow down the money.**',
    },
    { kind: 'heading', text: 'The order state machine' },
    {
      kind: 'text',
      text: 'Picture the auto stand’s slip getting stamped. Once it says "trip done", nobody can stamp "driver given" on it again. An order works the same way. It moves through a fixed set of statuses, and only some moves are allowed. Writing those moves down as a **state machine** prevents a whole family of bugs: a cancelled order being delivered, a rejected order being charged, a rider assigned twice.\n\nThe trick is in how each move is written. Every change is a conditional update: "set the status to Accepted, **but only if** it’s still Placed." If something else moved the order first, the update changes zero rows, and the late arrival is refused.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The life of an order',
        width: 800,
        height: 420,
        nodes: [sPlaced, sAccepted, sAssigned, sPicked, sDelivered, sRejected, sCancelled],
        edges: stateEdges,
        steps: [
          {
            title: 'Seven statuses',
            caption: 'An order starts at Placed. The happy path runs along the top and down the right to Delivered. Rejected, Cancelled and Delivered are final: nothing moves an order out of them.',
            focus: ['placed', 'accepted', 'assigned', 'picked', 'delivered', 'rejected', 'cancelled'],
          },
          {
            title: 'Placed',
            caption: 'Ravi’s order is saved and ₹324 is on hold. The restaurant tablet rings.',
            focus: ['placed'],
            nodeState: { placed: { tone: 'busy', badge: 'order 9041' } },
            inspect: [{ label: 'orders row', content: 'order_id 9041  status PLACED  total_paise 32400' }],
          },
          {
            title: 'The restaurant accepts',
            caption: 'Imran taps Accept with a 15-minute cooking time. The update only succeeds if the order is still Placed.',
            focus: ['placed', 'accepted'],
            activeEdges: ['p-a'],
            nodeState: { accepted: { tone: 'busy', badge: 'ready 8:27' } },
            inspect: [
              {
                label: 'SQL',
                content: lines(
                  "UPDATE orders SET status = 'ACCEPTED',",
                  "  food_ready_at = now() + interval '15 minutes'",
                  "WHERE order_id = 9041 AND status = 'PLACED';",
                  '-- UPDATE 1',
                ),
              },
            ],
          },
          {
            title: 'A rider accepts',
            caption: 'Dispatch finds Kabir, and he accepts the offer. The update requires status Accepted and no rider yet, so the order can’t end up with two riders.',
            focus: ['accepted', 'assigned'],
            activeEdges: ['a-s'],
            nodeState: { assigned: { tone: 'busy', badge: 'Kabir' } },
            inspect: [
              {
                label: 'SQL',
                content: lines(
                  "UPDATE orders SET status = 'RIDER_ASSIGNED',",
                  '  rider_id = 77',
                  "WHERE order_id = 9041 AND status = 'ACCEPTED'",
                  '  AND rider_id IS NULL;',
                ),
              },
            ],
          },
          {
            title: 'Picked up, then delivered',
            caption: 'Kabir taps Picked up at the counter, then Delivered at Ravi’s door. At Delivered, the order service asks payments to capture the ₹324 that was on hold.',
            focus: ['assigned', 'picked', 'delivered'],
            activeEdges: ['s-k', 'k-d'],
            nodeState: { delivered: { tone: 'ok', badge: '₹324 captured' } },
          },
          {
            title: 'Branch: the restaurant rejects',
            caption: 'Another evening, the kitchen has run out of paneer and taps Reject. A tablet that doesn’t answer within 3 minutes counts as a rejection too. The hold on the money is released and Ravi is told at once.',
            focus: ['placed', 'rejected'],
            activeEdges: ['p-r'],
            nodeState: { rejected: { tone: 'error', badge: 'hold released' } },
          },
          {
            title: 'Branch: the customer cancels',
            caption: 'While the order is still Placed, Ravi may cancel for free. After the kitchen starts cooking, the app sends him to support instead, because food already being made costs the restaurant money.',
            focus: ['placed', 'cancelled'],
            activeEdges: ['p-c'],
            nodeState: { cancelled: { tone: 'warn', badge: 'hold released' } },
          },
          {
            title: 'Branch: the rider cancels',
            caption: 'Kabir’s bike gets a flat tire before he reaches the restaurant. He cancels, the order goes back to Accepted with no rider, and dispatch looks again with this order at the front.',
            focus: ['assigned', 'accepted'],
            activeEdges: ['s-a'],
            nodeState: { accepted: { tone: 'warn', badge: 'find new rider' } },
          },
          {
            title: 'A late tap is refused',
            caption: 'Ravi cancels at 8:11:05. At 8:11:06, the restaurant taps Accept on a screen that hadn’t refreshed. The conditional update finds status Cancelled, not Placed, so it changes nothing, and the tablet shows "order cancelled".',
            focus: ['cancelled', 'accepted'],
            nodeState: { cancelled: { tone: 'warn', badge: 'stays cancelled' }, accepted: { tone: 'error', badge: 'UPDATE 0' } },
            inspect: [
              {
                label: 'SQL',
                content: lines(
                  "UPDATE orders SET status = 'ACCEPTED'",
                  "WHERE order_id = 9041 AND status = 'PLACED';",
                  '-- UPDATE 0   (status is CANCELLED)',
                ),
              },
            ],
          },
          {
            title: 'Every move is checked',
            caption: 'Each arrow is one conditional update plus one row in `order_events`, written in the same transaction. Whatever arrives late or twice simply changes nothing.',
            focus: ['placed', 'accepted', 'assigned', 'picked', 'delivered', 'rejected', 'cancelled'],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**An order can only move along an arrow, and every move checks where it stands first.**',
    },
    {
      kind: 'think',
      question: 'Why not just let each service set the status column to whatever it thinks is right?',
      answer:
        'Because events arrive late, twice and out of order. A rider’s "picked up" can reach the server after a support agent cancelled the order. A restaurant tablet can retry its "accept" after a timeout. With plain overwrites, the last writer wins, and a cancelled order could end up marked as picked up. With conditional updates, each move names the status it expects, so the database refuses any move that no longer makes sense.',
    },
    { kind: 'heading', text: 'Key flow: placing an order' },
    {
      kind: 'text',
      text: 'Let’s follow Ravi’s biryani order from his thumb to the restaurant’s tablet and back.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Place, hold the money, ask the kitchen',
        width: 800,
        height: 380,
        nodes: [pCustomer, pRestaurant, pGateway, pOrders, pPayments, pDb, pEvents],
        edges: placeEdges,
        steps: [
          {
            title: 'Ravi places the order',
            caption: 'Ravi taps Place order. His app sends the cart with a fresh `Idempotency-Key`, and a gateway forwards it to the order service.',
            focus: ['customer', 'gateway', 'orders'],
            activeEdges: ['c-gw', 'gw-orders'],
            packets: [{ path: ['customer', 'gateway', 'orders'], label: 'POST /v1/orders' }],
            inspect: [
              {
                label: 'Request body',
                content: lines(
                  '{ "restaurantId": "r_118",',
                  '  "items": [ { "itemId": "i_paneer_biryani", "qty": 1 },',
                  '             { "itemId": "i_raita", "qty": 1 } ],',
                  '  "paymentMethod": "upi" }',
                ),
              },
            ],
          },
          {
            title: 'Check and price the order',
            caption: 'The order service checks that the restaurant is open and delivers to HSR Layout. It prices the cart from the menu, never from numbers the app sent.',
            focus: ['orders'],
            nodeState: { orders: { tone: 'busy', badge: '₹324' } },
            inspect: [
              {
                label: 'Price',
                content: lines(
                  'Paneer biryani     ₹240',
                  'Raita              ₹40',
                  'Taxes              ₹14',
                  'Delivery fee       ₹30',
                  'Total              ₹324   (32400 paise)',
                ),
              },
            ],
          },
          {
            title: 'Hold the money',
            caption: 'The order service asks payments to authorize ₹324. The money is reserved, not taken. Ravi approves it in his UPI app, and payments answers "authorized".',
            focus: ['orders', 'payments'],
            activeEdges: ['orders-pay'],
            packets: [
              { path: ['orders', 'payments'], label: 'authorize ₹324' },
              { path: ['payments', 'orders'], label: 'authorized', tone: 'data', delay: 1 },
            ],
          },
          {
            title: 'Save the order and its event together',
            caption: 'One transaction inserts the order as Placed and an `order.placed` row in an outbox table. A relay then publishes outbox rows to the stream, so the event can’t be lost even if the service crashes right after the commit ([outbox pattern](lesson:distributed-transactions-and-sagas)).',
            focus: ['orders', 'ordersdb'],
            activeEdges: ['orders-db'],
            nodeState: { ordersdb: { tone: 'ok', badge: 'PLACED' } },
            packets: [
              { path: ['orders', 'ordersdb'], label: 'INSERT', tone: 'data' },
              { path: ['ordersdb', 'orders'], label: 'COMMIT', tone: 'data', delay: 1 },
            ],
            inspect: [
              {
                label: 'SQL (one transaction)',
                content: lines(
                  'BEGIN;',
                  'INSERT INTO orders (order_id, customer_id,',
                  '  restaurant_id, status, total_paise)',
                  "VALUES (9041, 501, 118, 'PLACED', 32400);",
                  'INSERT INTO outbox (topic, payload)',
                  "VALUES ('order.placed', '{\"orderId\":9041}');",
                  'COMMIT;',
                ),
              },
            ],
          },
          {
            title: 'Ravi sees "waiting for restaurant"',
            caption: 'The order service answers `201 Created`. Ravi’s app switches to the tracking screen and opens its live stream.',
            focus: ['orders', 'gateway', 'customer'],
            activeEdges: ['gw-orders', 'c-gw'],
            nodeState: { customer: { tone: 'ok', badge: 'Placed' } },
            packets: [{ path: ['orders', 'gateway', 'customer'], label: '201 Created', tone: 'response' }],
          },
          {
            title: 'The event reaches the kitchen',
            caption: 'The `order.placed` event lands on the stream. A notifier reads it and pushes the order to the gateway holding the restaurant tablet’s connection. The tablet rings.',
            focus: ['orders', 'events', 'gateway', 'restaurant'],
            activeEdges: ['orders-events', 'events-gw', 'r-gw'],
            nodeState: { restaurant: { tone: 'busy', badge: 'new order' } },
            packets: [{ path: ['orders', 'events', 'gateway', 'restaurant'], label: 'order.placed', tone: 'event' }],
          },
          {
            title: 'Imran accepts',
            caption: 'Imran checks that he has paneer, taps Accept and picks 15 minutes. The tablet sends it to the order service.',
            focus: ['restaurant', 'gateway', 'orders'],
            activeEdges: ['r-gw', 'gw-orders'],
            packets: [{ path: ['restaurant', 'gateway', 'orders'], label: 'accept, 15 min' }],
            inspect: [
              {
                label: 'HTTP request',
                content: lines(
                  'POST /v1/restaurant/orders/9041/accept HTTP/1.1',
                  'Content-Type: application/json',
                  '',
                  '{ "prepMinutes": 15 }',
                ),
              },
            ],
          },
          {
            title: 'Move to Accepted',
            caption: 'The conditional update moves the order from Placed to Accepted and records when the food will be ready: 8:27. An `order.accepted` event goes into the outbox in the same transaction.',
            focus: ['orders', 'ordersdb'],
            activeEdges: ['orders-db'],
            nodeState: { ordersdb: { tone: 'ok', badge: 'ACCEPTED' } },
            packets: [
              { path: ['orders', 'ordersdb'], label: 'UPDATE … PLACED', tone: 'data' },
              { path: ['ordersdb', 'orders'], label: 'UPDATE 1', tone: 'data', delay: 1 },
            ],
          },
          {
            title: 'Everyone hears about it',
            caption: 'The tablet gets its `200 OK`. The `order.accepted` event reaches Ravi’s stream, and his screen says "Preparing your food". The same event wakes up dispatch, which is the next flow.',
            focus: ['events', 'gateway', 'customer', 'restaurant'],
            activeEdges: ['events-gw', 'c-gw', 'r-gw'],
            nodeState: { customer: { tone: 'ok', badge: 'Preparing' }, restaurant: { tone: 'ok', badge: 'accepted' } },
            packets: [
              { path: ['orders', 'gateway', 'restaurant'], label: '200 OK', tone: 'response' },
              { path: ['events', 'gateway', 'customer'], label: 'order.accepted', tone: 'event', delay: 1 },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Notice that the money is held before the restaurant ever sees the order. If the kitchen rejects it, releasing a hold is clean. Charging first and refunding later is slower for Ravi and creates support calls.\n\n**Hold the money first, ask the kitchen second, take the money last.**',
    },
    { kind: 'heading', text: 'Key flow: dispatching a rider' },
    {
      kind: 'text',
      text: 'Now the supervisor’s job. Dispatch has three steps: find riders near the restaurant, score them, and offer the delivery to the best one, then the next, until someone says yes.\n\n**Finding** reuses the cell trick from [geospatial indexing](lesson:geospatial-indexing): one `GEOSEARCH` returns the riders within a few kilometers, nearest first, and dispatch keeps only the available ones. **Scoring** is where nearest stops being enough. The best rider is the one who arrives just as the food is ready. Arrive too early and the rider stands at the counter, earning nothing. Arrive too late and the biryani sits on the counter going cold.\n\nFor this lesson we’ll use a simple score that we made up, not an industry formula: minutes the rider would wait, plus twice the minutes the food would wait. Lower is better. Food waiting counts double, because we’ve decided cold food is worse than an idle rider. Real systems weigh more things, such as how long a rider has gone without an order, so work is shared fairly.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Find, score, offer, reassign',
        width: 800,
        height: 420,
        nodes: [dEvents, dDispatch, dGeo, dEta, dOrders, arjun, kabir],
        edges: dispatchEdges,
        steps: [
          {
            title: 'An accepted order needs a rider',
            caption: 'At 8:16, dispatch picks up order 9041 from the stream. The food will be ready at 8:27. With 11 minutes to go, it’s time to look, so that a rider arrives as the biryani comes off the stove.',
            focus: ['events', 'dispatch'],
            activeEdges: ['events-dispatch'],
            packets: [{ path: ['events', 'dispatch'], label: 'order.accepted', tone: 'event' }],
            inspect: [
              {
                label: 'Event',
                content: lines(
                  '{ "type": "order.accepted", "orderId": 9041,',
                  '  "restaurant": { "lat": 12.9352, "lng": 77.6245 },',
                  '  "foodReadyAt": "20:27" }',
                ),
              },
            ],
          },
          {
            title: 'Who’s nearby?',
            caption: 'Dispatch asks the geo index for riders within 3 km of the restaurant, nearest first, then drops anyone whose state isn’t `available`.',
            focus: ['dispatch', 'geo'],
            activeEdges: ['dispatch-geo'],
            packets: [
              { path: ['dispatch', 'geo'], label: 'GEOSEARCH …' },
              { path: ['geo', 'dispatch'], label: '3 available', tone: 'data', delay: 1 },
            ],
            inspect: [
              {
                label: 'Redis, then rider state',
                content: lines(
                  'GEOSEARCH riders:blr FROMLONLAT 77.6245 12.9352',
                  '  BYRADIUS 3 km ASC COUNT 20 WITHDIST',
                  '',
                  '# reply (simplified), km    state from rider hash',
                  'r_kabir    1.1               available',
                  'r_neha     1.6               on_trip  (skipped)',
                  'r_arjun    2.3               available',
                  'r_joseph   3.0               available',
                ),
              },
            ],
          },
          {
            title: 'How long would each take?',
            caption: 'Straight-line distance isn’t riding time. A one-way street or a flyover can make the closer rider slower. The ETA service returns road travel times to the restaurant.',
            focus: ['dispatch', 'eta'],
            activeEdges: ['dispatch-eta'],
            packets: [
              { path: ['dispatch', 'eta'], label: '3 routes' },
              { path: ['eta', 'dispatch'], label: '6, 9, 15 min', tone: 'data', delay: 1 },
            ],
          },
          {
            title: 'Score the candidates',
            caption: 'Kabir is closest, but he’d stand at the counter for 5 minutes. Arjun arrives at 8:25 and waits only 2. Joseph would leave the food waiting 4 minutes, which counts double. Arjun scores best.',
            focus: ['dispatch'],
            nodeState: { dispatch: { tone: 'busy', badge: 'best: Arjun' } },
            inspect: [
              {
                label: 'Scores (food ready 8:27)',
                content: lines(
                  'cost = rider wait + 2 × food wait',
                  '',
                  'rider    ride    arrives  rider wait  food wait  cost',
                  'Arjun    9 min   8:25     2           0          2',
                  'Kabir    6 min   8:22     5           0          5',
                  'Joseph  15 min   8:31     0           4          8',
                ),
              },
            ],
          },
          {
            title: 'Offer it to Arjun',
            caption: 'Dispatch reserves Arjun so no other order can offer him a job at the same moment, records the offer, and pushes it to his phone. He has 20 seconds to answer.',
            focus: ['dispatch', 'arjun'],
            activeEdges: ['dispatch-arjun'],
            nodeState: { arjun: { tone: 'busy', badge: 'offer, 20 s' } },
            packets: [{ path: ['dispatch', 'arjun'], label: 'offer, 20 s', tone: 'event' }],
            inspect: [
              {
                label: 'Reserve, then record',
                content: lines(
                  'SET rider:r_arjun:offer 9041 NX EX 20   → OK',
                  '',
                  'INSERT INTO offers (offer_id, order_id, rider_id,',
                  '  status, expires_at)',
                  "VALUES (3301, 9041, 64, 'PENDING',",
                  "        now() + interval '20 seconds');",
                ),
              },
            ],
          },
          {
            title: 'No answer',
            caption: 'Arjun is riding with his phone in his pocket. The offer screen sits there unseen. Dispatch doesn’t keep the order waiting on one person.',
            focus: ['dispatch', 'arjun'],
            nodeState: { arjun: { tone: 'warn', badge: 'no answer' }, dispatch: { tone: 'busy', badge: 'waiting 20 s' } },
          },
          {
            title: 'The offer expires',
            caption: 'After 20 seconds, dispatch marks the offer expired, only if it’s still pending, and tells Arjun’s app to remove it. His Redis reservation runs out on its own at the same moment.',
            focus: ['dispatch', 'arjun'],
            activeEdges: ['dispatch-arjun'],
            nodeState: { arjun: { tone: 'warn', badge: 'expired' } },
            packets: [{ path: ['dispatch', 'arjun'], label: 'offer withdrawn', tone: 'error' }],
            inspect: [
              {
                label: 'SQL',
                content: lines(
                  "UPDATE offers SET status = 'EXPIRED'",
                  "WHERE offer_id = 3301 AND status = 'PENDING';",
                  '-- UPDATE 1',
                ),
              },
            ],
          },
          {
            title: 'Offer it to Kabir',
            caption: 'Next on the list is Kabir. Dispatch reserves him and sends a new offer. By now the food is 10 minutes away, so his early arrival matters less.',
            focus: ['dispatch', 'kabir'],
            activeEdges: ['dispatch-kabir'],
            nodeState: { kabir: { tone: 'busy', badge: 'offer, 20 s' } },
            packets: [{ path: ['dispatch', 'kabir'], label: 'offer, 20 s', tone: 'event' }],
          },
          {
            title: 'Kabir accepts',
            caption: 'Kabir taps Accept after 4 seconds. Dispatch moves his offer from Pending to Accepted, again only if it’s still pending and hasn’t expired.',
            focus: ['kabir', 'dispatch'],
            activeEdges: ['dispatch-kabir'],
            packets: [{ path: ['kabir', 'dispatch'], label: 'accept 3302' }],
            inspect: [
              {
                label: 'SQL',
                content: lines(
                  "UPDATE offers SET status = 'ACCEPTED'",
                  "WHERE offer_id = 3302 AND status = 'PENDING'",
                  '  AND expires_at > now();',
                  '-- UPDATE 1',
                ),
              },
            ],
          },
          {
            title: 'Assign the order',
            caption: 'Dispatch asks the order service to assign Kabir. The conditional update from the state machine runs: status must be Accepted and no rider set. It succeeds, and `order.rider_assigned` goes out to Ravi’s stream.',
            focus: ['dispatch', 'orders'],
            activeEdges: ['dispatch-orders'],
            nodeState: { orders: { tone: 'ok', badge: 'RIDER_ASSIGNED' } },
            packets: [
              { path: ['dispatch', 'orders'], label: 'assign Kabir' },
              { path: ['orders', 'dispatch'], label: 'assigned', tone: 'data', delay: 1 },
            ],
          },
          {
            title: 'Kabir gets the details',
            caption: 'Kabir’s app receives the restaurant address, the order number and the route. His state changes to `on_trip`, so the next search skips him.',
            focus: ['dispatch', 'kabir'],
            activeEdges: ['dispatch-kabir'],
            nodeState: { kabir: { tone: 'ok', badge: 'on trip' } },
            packets: [{ path: ['dispatch', 'kabir'], label: 'trip details', tone: 'response' }],
          },
          {
            title: 'Arjun’s late tap',
            caption: 'Arjun pulls out his phone at a signal and taps Accept on the stale screen. His offer is already expired, so the update changes nothing and he gets `409 Conflict`: "This order went to another rider." One order, one rider.',
            focus: ['arjun', 'dispatch'],
            activeEdges: ['dispatch-arjun'],
            nodeState: { arjun: { tone: 'error', badge: '409 Conflict' } },
            packets: [
              { path: ['arjun', 'dispatch'], label: 'accept 3301' },
              { path: ['dispatch', 'arjun'], label: '409 expired', tone: 'error', delay: 1 },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Two guards keep this safe when thousands of orders are being dispatched at once. The short Redis reservation stops two orders from offering the same rider at the same moment. The conditional updates on `offers` and `orders` make sure only one accept can ever win, whatever order the taps arrive in.\n\n**Nearest isn’t best. Best is the rider who arrives when the food does.**',
    },
    {
      kind: 'think',
      question: 'Why offer the order to one rider at a time? Broadcasting it to the five best riders and taking the first "yes" would be faster.',
      answer:
        'It would be faster, and some systems do it at very busy times. The cost is that four riders tap Accept and get "sorry, taken", which feels bad and trains them to ignore offers. It also gives the order to whoever is quickest with their thumb, not to the rider who scored best. Offering one at a time with a short timeout keeps the best match, at the price of up to 20 seconds per rider who doesn’t answer.',
    },
    { kind: 'heading', text: 'Key flow: live tracking' },
    {
      kind: 'text',
      text: 'Kabir has picked up the biryani. For the next 15 minutes, his phone sends its position every 4 seconds, and Ravi’s map should follow within a few seconds. This is the path that carries 50,000 updates a second at peak, so it has no database writes in the middle of it.\n\nKabir’s phone and Ravi’s phone are connected to different gateway servers. The gateways are linked by [pub/sub](lesson:pub-sub-and-event-streaming) with one channel per order, the same pattern as in [Project: Chat App](lesson:design-chat-app).',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'From Kabir’s GPS to Ravi’s map',
        width: 800,
        height: 400,
        nodes: [tKabir, gwA, tLocation, tGeo, tEta, tPubsub, gwB, tRavi],
        edges: trackEdges,
        steps: [
          {
            title: 'Kabir’s phone reports in',
            caption: 'Every 4 seconds, Kabir’s app sends a small location update over its WebSocket. Gateway A passes it to the location service.',
            focus: ['kabir', 'gwa', 'location'],
            activeEdges: ['k-gwa', 'gwa-loc'],
            packets: [{ path: ['kabir', 'gwa', 'location'], label: 'location', tone: 'event' }],
            inspect: [
              {
                label: 'WebSocket message',
                content: lines(
                  '{ "type": "location", "riderId": "r_kabir",',
                  '  "lat": 12.9301, "lng": 77.6302,',
                  '  "at": "2026-12-04T20:31:08+05:30", "orderId": 9041 }',
                ),
              },
            ],
          },
          {
            title: 'Overwrite, don’t append',
            caption: 'The location service replaces Kabir’s position in the geo index and saves it as the latest position for order 9041, with a 2-minute expiry. Old positions aren’t kept on this path.',
            focus: ['location', 'geo'],
            activeEdges: ['loc-geo'],
            packets: [{ path: ['location', 'geo'], label: 'GEOADD, SET', tone: 'data' }],
            inspect: [
              {
                label: 'Redis',
                content: lines(
                  'GEOADD riders:blr 77.6302 12.9301 r_kabir',
                  'SET order:9041:pos',
                  '  \'{"lat":12.9301,"lng":77.6302,"at":"20:31:08"}\'',
                  '  EX 120',
                ),
              },
            ],
          },
          {
            title: 'Refresh the ETA now and then',
            caption: 'Twice a minute, or when Kabir leaves the expected route, the location service asks for a new ETA. Asking on every update would be wasted work, because the answer barely changes in 4 seconds.',
            focus: ['location', 'eta'],
            activeEdges: ['loc-eta'],
            packets: [
              { path: ['location', 'eta'], label: 'ETA to Ravi?' },
              { path: ['eta', 'location'], label: '11 min', tone: 'data', delay: 1 },
            ],
          },
          {
            title: 'Publish to the order’s channel',
            caption: 'The location service publishes the position and ETA on the channel `order:9041`. It doesn’t need to know where Ravi is connected.',
            focus: ['location', 'pubsub'],
            activeEdges: ['loc-ps'],
            packets: [{ path: ['location', 'pubsub'], label: 'order:9041', tone: 'event' }],
          },
          {
            title: 'Gateway B is listening',
            caption: 'Gateway B subscribed to `order:9041` when Ravi opened the tracking screen, so the message reaches it within milliseconds.',
            focus: ['pubsub', 'gwb'],
            activeEdges: ['ps-gwb'],
            packets: [{ path: ['pubsub', 'gwb'], label: 'position', tone: 'event' }],
          },
          {
            title: 'Ravi’s bike moves',
            caption: 'Gateway B writes one SSE event into Ravi’s open stream. The app slides the bike to the new spot and shows "Arriving in 11 min".',
            focus: ['gwb', 'customer'],
            activeEdges: ['gwb-ravi'],
            nodeState: { customer: { tone: 'ok', badge: '11 min' } },
            packets: [{ path: ['gwb', 'customer'], label: 'event: location', tone: 'event' }],
            inspect: [
              {
                label: 'SSE event',
                content: lines(
                  'event: location',
                  'data: {"lat":12.9301,"lng":77.6302,',
                  'data:  "at":"2026-12-04T20:31:08+05:30","etaMin":11}',
                ),
              },
            ],
          },
          {
            title: 'Kabir rides into a basement',
            caption: 'Ravi’s apartment has basement visitor parking with no signal. Kabir’s updates stop. Ravi’s app shows the last position with "updated 40 s ago" instead of pretending the bike is still moving. Kabir’s phone keeps recording positions.',
            focus: ['kabir', 'customer'],
            nodeState: { kabir: { tone: 'error', badge: 'no signal' }, customer: { tone: 'warn', badge: '40 s old' } },
          },
          {
            title: 'Back online: send what was saved',
            caption: 'Up at the gate, the phone reconnects and sends the saved positions in one batch. The location service uses the newest for the live map. The older ones only matter for the trip’s history, which is written to a log for support and ETA training.',
            focus: ['kabir', 'gwa', 'location'],
            activeEdges: ['k-gwa', 'gwa-loc'],
            nodeState: { kabir: { tone: 'ok', badge: 'reconnected' } },
            packets: [{ path: ['kabir', 'gwa', 'location'], label: '9 saved points', tone: 'event' }],
          },
          {
            title: 'Ravi’s stream drops',
            caption: 'Meanwhile Ravi takes the lift down to meet Kabir, and his phone loses signal too. Events published now never reach him: pub/sub doesn’t keep them. SSE clients, like the browser’s `EventSource`, reconnect by themselves when the signal returns.',
            focus: ['gwb', 'customer'],
            activeEdges: ['gwb-ravi'],
            nodeState: { customer: { tone: 'error', badge: 'reconnecting' } },
            packets: [{ path: ['customer', 'gwb'], label: 'GET …/track' }],
          },
          {
            title: 'Catch up from the latest state',
            caption: 'On reconnect, Gateway B reads the latest position for order 9041 and sends it first, then joins the live stream again. Nothing needed replaying: only the newest position matters, and the order’s status lives in the orders database.',
            focus: ['gwb', 'location', 'customer'],
            activeEdges: ['gwb-loc', 'gwb-ravi'],
            nodeState: { customer: { tone: 'ok', badge: 'at the gate' } },
            packets: [
              { path: ['gwb', 'location'], label: 'latest 9041' },
              { path: ['location', 'gwb', 'customer'], label: 'snapshot', tone: 'response', delay: 1 },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Losing a position update is fine, because another one arrives 4 seconds later. That’s why this path can use fire-and-forget pub/sub and in-memory storage, while status changes travel through the durable event stream. A client that reconnects never asks for missed positions. It asks for the latest one.\n\n**For a moving dot, the latest position is the whole truth. Don’t replay the past, just send the present.**',
    },
    {
      kind: 'think',
      question: 'Could we save money by having Ravi’s app poll `GET /v1/orders/9041` every 4 seconds instead of keeping a stream open?',
      answer:
        'It would work, and it’s a reasonable first version ([short polling](lesson:real-time-communication)). At 200,000 tracked orders, that’s 50,000 full HTTP requests a second, each with headers, authentication and a lookup, mostly to learn that the bike moved 30 meters. An SSE stream pays for authentication once and then sends a few dozen bytes per update. Polling also adds up to 4 seconds of extra delay on top of the update interval.',
    },
    { kind: 'heading', text: 'ETAs, at a high level' },
    {
      kind: 'text',
      text: 'Ravi’s "arriving in 11 min" is a sum of three estimates, and each has its own source of error.',
    },
    {
      kind: 'table',
      columns: ['Part', 'How it’s estimated', 'What makes it wrong'],
      rows: [
        ['Rider to restaurant', 'Shortest travel time on a road map, using current speeds on each road', 'Traffic changes, a rider who stops for fuel'],
        ['Cooking time', 'The restaurant’s own estimate, corrected by its history at this hour', 'A rush of orders, a busy kitchen that always says 15 minutes'],
        ['Restaurant to customer', 'Travel time again, plus time to park and climb to the flat', 'Gated societies, lifts, hard-to-find addresses'],
      ],
    },
    {
      kind: 'text',
      text: 'The riders themselves supply the traffic data. Thousands of location updates a second show how fast bikes are really moving on each road right now, which is fresher than any map. Teams usually start with these rules and later train models on past trips that learn, say, that one restaurant is always 5 minutes slower on Friday nights.\n\nTwo habits keep ETAs honest. Recompute them as the trip goes on, so a wrong early guess gets corrected. And show ranges, like "30–35 min", when the uncertainty is real.',
    },
    { kind: 'heading', text: 'When things go wrong' },
    {
      kind: 'table',
      columns: ['What happens', 'What the system does'],
      rows: [
        ['The restaurant rejects, or doesn’t answer in 3 minutes', 'Move to Rejected, release the payment hold, tell Ravi at once and suggest similar restaurants.'],
        ['No rider accepts', 'Keep offering, widen the search radius after a few rounds, and tell Ravi the order may be late. After a set time, support steps in to cancel and refund.'],
        ['The rider cancels before pickup', 'Move back to Accepted with no rider, put the order at the front of dispatch, and tell the restaurant a new rider is coming.'],
        ['The rider can’t finish after pickup (an accident, a breakdown)', 'Rare, and handled by support: send another rider to collect the food, or cancel and refund. The order history shows exactly where it stopped.'],
        ['The customer cancels', 'Free while Placed. After that, the app asks support, since the kitchen has started cooking.'],
        ['The rider’s phone goes offline', 'Ravi sees the last position with its age. The phone saves positions and sends them on reconnect. Status taps are retried with an idempotency key.'],
        ['The customer’s phone goes offline', 'The stream reconnects by itself and starts with a snapshot of the latest status and position.'],
        ['A dispatch server crashes mid-offer', 'Offers live in the database with an expiry. A sweeper finds accepted orders with no rider and no pending offer for more than 30 seconds and dispatches them again.'],
      ],
    },
    {
      kind: 'text',
      text: 'Most of these fixes rest on two choices made earlier. Every status change is a conditional update with a history row, so retries and late events can’t corrupt an order. And every offer expires, so a crashed server or a silent rider can delay an order by seconds, but never strand it.\n\n**Nothing waits forever: every offer, hold and reservation has an expiry.**',
    },
    { kind: 'heading', text: 'Bottlenecks and optimizations' },
    {
      kind: 'list',
      items: [
        '**Dinner peak.** About 5,000 orders a minute arrive in two hours. Dispatch is split by city and zone, so each dispatcher scores only its own area’s riders, and zones can be added for the biggest cities.',
        '**Hot areas.** Hundreds of riders wait around one food street, and every order there searches the same cells. Splitting big cities into zones, with one geo key per zone spread across Redis servers, keeps each set small and spreads the searches ([hot partitions](lesson:hot-keys-and-hot-partitions)).',
        '**Batching orders.** Two orders from the same restaurant going the same way can share one rider. Dispatch can wait a short time to see if a second order appears, trading a little delay for fewer rides.',
        '**Location volume.** Phones skip updates when the rider has barely moved, and send less often while the rider waits at a restaurant. The trip history is sampled down before it’s stored.',
        '**The orders database.** At 83 orders a second plus a few status changes each, one primary with replicas is enough. Shard by city later if needed ([sharding](lesson:sharding)).',
      ],
    },
    { kind: 'heading', text: 'Trade-offs' },
    {
      kind: 'table',
      columns: ['Decision', 'Chosen', 'Alternative', 'Why, and what it costs'],
      rows: [
        ['Live positions', 'In memory (Redis geo sets), overwritten', 'Stored in the orders database', 'Handles 50,000 updates a second cheaply. A restart loses positions for a few seconds until riders report again.'],
        ['Status changes', 'Conditional updates plus history, published through an outbox', 'Services overwrite the status', 'Late and repeated events can’t corrupt an order. Every move needs an expected status.'],
        ['Offers', 'One rider at a time, 20-second timeout', 'Broadcast to several riders', 'Keeps the best match and treats riders fairly. A silent rider costs up to 20 seconds.'],
        ['Scoring', 'Arrival matched to food-ready time', 'Nearest rider', 'Less idle time and hotter food. Depends on good ETAs and cooking times.'],
        ['Customer updates', 'SSE stream, latest state on reconnect', 'Polling', 'Low delay and little overhead. Gateways must hold 200,000 open streams at peak.'],
        ['Payment', 'Authorize at order, capture at delivery', 'Charge at order', 'Rejections cost the customer nothing. Holds can expire if an order runs very long.'],
      ],
    },
  ],
  takeaways: [
    'Food delivery has two workloads: about 83 orders a second that must never be lost, and about 50,000 location updates a second that are worthless 4 seconds later. Store them differently.',
    'An order is a state machine. Every move is a conditional update ("only if it’s still Placed") with a history row, so late or repeated events change nothing.',
    'Dispatch finds available riders with a geo index, scores them so the rider arrives when the food is ready, and offers one rider at a time with a timeout.',
    'Only one accept can win: a short reservation per rider, and conditional updates on the offer and the order.',
    'Live tracking overwrites positions in memory and pushes them through pub/sub to the customer’s SSE stream. Reconnecting clients get the latest state, not a replay.',
    'Every offer, hold and reservation expires, so silent riders, crashed servers and offline phones delay orders without stranding them.',
  ],
  explainIt:
    'I split the system into an order path and a location path. Orders, about 83 a second at peak, live in a relational database, and each status change is a conditional update with a history row, published through an outbox to an event stream. The payment is authorized when the order is placed and captured after delivery.\n\nWhen a restaurant accepts, dispatch searches a Redis geo index for available riders nearby, gets road ETAs, and scores riders so they arrive when the food is ready. It offers the order to one rider at a time with a 20-second timeout, and conditional updates make sure only one rider can win. Riders send positions every 4 seconds, about 50,000 a second, which the location service keeps in memory and publishes on a per-order channel to the customer’s SSE stream. Every offer and hold expires, so failures cause delays, not stuck orders.',
  references: [
    {
      title: 'GEOSEARCH',
      url: 'https://redis.io/docs/latest/commands/geosearch/',
      source: 'Redis documentation',
      note: 'The radius search behind "riders near this restaurant", with its ordering and COUNT options. Reference.',
    },
    {
      title: 'Using server-sent events',
      url: 'https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events',
      source: 'MDN Web Docs',
      note: 'How an SSE stream is formatted and how the browser reconnects on its own. Beginner.',
    },
  ],
});
