import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Shared member lines ---------- */

const ADD = '+ addDish(name: String, pricePaise: long): void';
const REMOVE = '+ removeDish(name: String): void';
const ACCEPT = '+ acceptOrder(orderId: String): void';
const READY = '+ markReady(orderId: String): void';
const PAYOUT = '+ getPayoutAccount(): String';
const SALES = '+ getWeeklySalesPaise(): long';
const COUNT = '+ getOrdersThisWeek(): int';

/** A class box with only its name: these diagrams are about which interface each class touches. */
const nameOnly = (id: string, label: string, x: number, y: number, info: string): DiagramNode => ({
  id,
  label,
  kind: 'class',
  x,
  y,
  members: [],
  hidden: true,
  info,
});

/* ---------- Diagram 1: one fat interface ---------- */

const fFat: DiagramNode = {
  id: 'fat',
  label: 'RestaurantPartner',
  kind: 'class',
  stereotype: 'interface',
  x: 400,
  y: 190,
  members: [ADD, REMOVE, ACCEPT, READY, PAYOUT, SALES, COUNT],
  info: '**RestaurantPartner**: one interface for everything the app does with a restaurant. Menu, orders, payouts and analytics all live here, whatever kind of partner it is.',
};

const fCafe = nameOnly('cafe', 'GrandCafe', 690, 110, '**GrandCafe** is a big restaurant on the analytics plan. It really does all seven jobs, so the interface fits it well.');
const fKitchen = nameOnly('kitchen', 'HomeKitchen', 690, 280, '**HomeKitchen** is Asha, cooking lunch boxes at home. She has no analytics plan, but the interface still makes her class provide both analytics methods.');
const fDispatcher = nameOnly('dispatcher', 'OrderDispatcher', 110, 110, '**OrderDispatcher** sends each new order to its restaurant and hears when the food is ready. It calls `acceptOrder` and `markReady`, nothing else.');
const fReport = nameOnly('report', 'ReportJob', 110, 280, '**ReportJob** runs every Monday at 9 am and adds up last week’s sales. It calls the analytics methods and nothing else.');

/* ---------- Diagram 2: the fake method fails at run time ---------- */

const rCode: DiagramNode = {
  id: 'code',
  label: 'Your code',
  kind: 'generic',
  x: 100,
  y: 185,
  w: 150,
  info: 'The code that starts the Monday report. It hands the job a list of every partner on the app.',
};

const rJob: DiagramNode = {
  id: 'job',
  label: 'job: ReportJob',
  kind: 'object',
  x: 365,
  y: 185,
  w: 170,
  info: 'A `ReportJob` object. It goes down the list and asks each partner for its weekly sales.',
};

const rCafe: DiagramNode = {
  id: 'cafe',
  label: 'cafe: GrandCafe',
  kind: 'object',
  x: 655,
  y: 90,
  w: 190,
  info: 'Grand Cafe has two sales this week: a ₹540 family biryani order and a ₹360 lunch order.',
};

const rAsha: DiagramNode = {
  id: 'asha',
  label: 'asha: HomeKitchen',
  kind: 'object',
  x: 655,
  y: 280,
  w: 200,
  info: 'Asha’s home kitchen. Its `getWeeklySalesPaise` exists only because the interface demanded it, and all it does is throw.',
};

/* ---------- Diagram 3: role interfaces ---------- */

const sMenu: DiagramNode = {
  id: 'menu',
  label: 'MenuManager',
  kind: 'class',
  stereotype: 'interface',
  x: 400,
  y: 70,
  members: [ADD, REMOVE],
  hidden: true,
  info: '**MenuManager**: the role of a partner whose menu can be edited.',
};

const sOrders: DiagramNode = {
  id: 'orders',
  label: 'OrderHandler',
  kind: 'class',
  stereotype: 'interface',
  x: 400,
  y: 186,
  members: [ACCEPT, READY],
  hidden: true,
  info: '**OrderHandler**: the role of a partner that receives and prepares orders. The two methods stay together because the same client always uses both.',
};

const sPayout: DiagramNode = {
  id: 'payout',
  label: 'PayoutReceiver',
  kind: 'class',
  stereotype: 'interface',
  x: 400,
  y: 292,
  members: [PAYOUT],
  hidden: true,
  info: '**PayoutReceiver**: the role of a partner the app sends money to.',
};

const sSales: DiagramNode = {
  id: 'sales',
  label: 'SalesAnalytics',
  kind: 'class',
  stereotype: 'interface',
  x: 400,
  y: 396,
  members: [SALES, COUNT],
  hidden: true,
  info: '**SalesAnalytics**: the role of a partner that can report its sales. Only partners on the analytics plan take this role.',
};

const sEditor = nameOnly('editor', 'MenuEditor', 110, 70, '**MenuEditor** is the screen where a partner edits dishes and prices. It needs only `MenuManager`.');
const sDispatcher = nameOnly('dispatcher', 'OrderDispatcher', 110, 186, '**OrderDispatcher** needs only `OrderHandler`.');
const sPayoutJob = nameOnly('payjob', 'PayoutJob', 110, 292, '**PayoutJob** sends each partner its money every week. It needs only `PayoutReceiver`.');
const sReport = nameOnly('report', 'ReportJob', 110, 396, '**ReportJob** needs only `SalesAnalytics`, so its list can hold only partners that really have sales data.');
const sCafe = nameOnly('cafe', 'GrandCafe', 690, 130, '**GrandCafe** takes all four roles, so it implements all four interfaces.');
const sKitchen = nameOnly('kitchen', 'HomeKitchen', 690, 330, '**HomeKitchen** takes three roles. It never mentions analytics, so it has nothing to fake.');

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Asha cooks lunch boxes in her Pune kitchen: dal, rice, sabzi and two chapatis, ₹120 a box. On Friday she joins the food delivery app as a partner. She sells twenty boxes a day, so she skips the paid analytics plan.\n\nOn Monday at 9 am, the weekly sales report runs for every partner, and it crashes. Grand Cafe, the big restaurant down the road, gets no report either. The cause is a method in Asha’s code that she never wanted to write.',
    },
    { kind: 'heading', text: 'One interface for every partner' },
    {
      kind: 'text',
      text: 'A partner’s menu can be edited, it receives orders, it gets paid every week, and on the analytics plan it can see its sales. The first design puts all of that into one interface, `RestaurantPartner`. Money is in paise, so ₹120 is `12000`.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'RestaurantPartner.java',
      caption: 'The fat interface. Every partner must provide all seven methods.',
      code: `public interface RestaurantPartner {
    // Menu
    void addDish(String name, long pricePaise);
    void removeDish(String name);

    // Orders
    void acceptOrder(String orderId);
    void markReady(String orderId);

    // Payouts
    String getPayoutAccount();

    // Analytics
    long getWeeklySalesPaise();
    int getOrdersThisWeek();
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'restaurantPartner.ts',
          code: `interface RestaurantPartner {
  // Menu
  addDish(name: string, pricePaise: number): void;
  removeDish(name: string): void;

  // Orders
  acceptOrder(orderId: string): void;
  markReady(orderId: string): void;

  // Payouts
  getPayoutAccount(): string;

  // Analytics
  getWeeklySalesPaise(): number;
  getOrdersThisWeek(): number;
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Notice the four groups in the comments. Every partner class must write all seven methods. `GrandCafe` is on the analytics plan, so it uses every one honestly. Its sales figures come from `recordSale`, its own method, which the billing counter calls after each sale.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'GrandCafe.java',
      caption: 'A partner that really does all four jobs.',
      code: `import java.util.LinkedHashMap;
import java.util.Map;

public class GrandCafe implements RestaurantPartner {
    private final String payoutAccount;
    private final Map<String, Long> menu = new LinkedHashMap<>();
    private long weeklySalesPaise;
    private int ordersThisWeek;

    public GrandCafe(String payoutAccount) {
        this.payoutAccount = payoutAccount;
    }

    @Override
    public void addDish(String name, long pricePaise) {
        menu.put(name, pricePaise);
    }

    @Override
    public void removeDish(String name) {
        menu.remove(name);
    }

    @Override
    public void acceptOrder(String orderId) {
        System.out.println("Grand Cafe accepted " + orderId);
    }

    @Override
    public void markReady(String orderId) {
        System.out.println(orderId + " is ready at Grand Cafe");
    }

    @Override
    public String getPayoutAccount() {
        return payoutAccount;
    }

    @Override
    public long getWeeklySalesPaise() {
        return weeklySalesPaise;
    }

    @Override
    public int getOrdersThisWeek() {
        return ordersThisWeek;
    }

    public void recordSale(long amountPaise) {
        weeklySalesPaise += amountPaise;
        ordersThisWeek++;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'grandCafe.ts',
          code: `class GrandCafe implements RestaurantPartner {
  private readonly payoutAccount: string;
  private readonly menu = new Map<string, number>();
  private weeklySalesPaise = 0;
  private ordersThisWeek = 0;

  constructor(payoutAccount: string) {
    this.payoutAccount = payoutAccount;
  }

  addDish(name: string, pricePaise: number): void {
    this.menu.set(name, pricePaise);
  }

  removeDish(name: string): void {
    this.menu.delete(name);
  }

  acceptOrder(orderId: string): void {
    console.log(\`Grand Cafe accepted \${orderId}\`);
  }

  markReady(orderId: string): void {
    console.log(\`\${orderId} is ready at Grand Cafe\`);
  }

  getPayoutAccount(): string {
    return this.payoutAccount;
  }

  getWeeklySalesPaise(): number {
    return this.weeklySalesPaise;
  }

  getOrdersThisWeek(): number {
    return this.ordersThisWeek;
  }

  recordSale(amountPaise: number): void {
    this.weeklySalesPaise += amountPaise;
    this.ordersThisWeek++;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Nothing is faked here: the analytics methods return numbers the cafe really recorded. Now Asha. Her `HomeKitchen` has no sales data, but the compiler wants all seven methods. So she does what most of us would do under a deadline: she fakes the last two.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'HomeKitchen.java',
      caption: 'A small partner forced to fake two methods.',
      code: `public class HomeKitchen implements RestaurantPartner {
    private final String payoutAccount;
    private final Map<String, Long> menu = new LinkedHashMap<>();

    public HomeKitchen(String payoutAccount) {
        this.payoutAccount = payoutAccount;
    }

    @Override
    public void addDish(String name, long pricePaise) {
        menu.put(name, pricePaise);
    }

    @Override
    public void removeDish(String name) {
        menu.remove(name);
    }

    @Override
    public void acceptOrder(String orderId) {
        System.out.println("Asha accepted " + orderId);
    }

    @Override
    public void markReady(String orderId) {
        System.out.println(orderId + " is ready at Asha's kitchen");
    }

    @Override
    public String getPayoutAccount() {
        return payoutAccount;
    }

    // Fake 1: forced by the interface, so it throws.
    @Override
    public long getWeeklySalesPaise() {
        throw new UnsupportedOperationException("Home kitchens have no sales reports");
    }

    // Fake 2: forced too. Returning 0 compiles, but it is not true.
    @Override
    public int getOrdersThisWeek() {
        return 0;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'homeKitchen.ts',
          code: `class HomeKitchen implements RestaurantPartner {
  private readonly payoutAccount: string;
  private readonly menu = new Map<string, number>();

  constructor(payoutAccount: string) {
    this.payoutAccount = payoutAccount;
  }

  addDish(name: string, pricePaise: number): void {
    this.menu.set(name, pricePaise);
  }

  removeDish(name: string): void {
    this.menu.delete(name);
  }

  acceptOrder(orderId: string): void {
    console.log(\`Asha accepted \${orderId}\`);
  }

  markReady(orderId: string): void {
    console.log(\`\${orderId} is ready at Asha's kitchen\`);
  }

  getPayoutAccount(): string {
    return this.payoutAccount;
  }

  // Fake 1: forced by the interface, so it throws.
  getWeeklySalesPaise(): number {
    throw new Error('Home kitchens have no sales reports');
  }

  // Fake 2: forced too. Returning 0 compiles, but it is not true.
  getOrdersThisWeek(): number {
    return 0;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'You will meet both fakes at work. The first throws `UnsupportedOperationException`, Java’s standard way to say "this object does not support this method" (TypeScript throws a plain `Error`). The second returns 0. It never crashes, but it is a quiet lie: Asha has been taking orders since Friday.\n\n**A method that exists only to throw is a promise the class cannot keep.**',
    },
    { kind: 'heading', text: 'Monday, 9 am' },
    {
      kind: 'text',
      text: 'Here is the weekly report job. Its parameter asks for a list of partners, and the interface promises that every partner can report its sales. The job believes both.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'ReportJob.java',
      caption: 'A client that trusts the interface.',
      code: `import java.util.List;

public class ReportJob {
    public long totalWeeklySalesPaise(List<RestaurantPartner> partners) {
        long total = 0;
        for (RestaurantPartner partner : partners) {
            total += partner.getWeeklySalesPaise();
        }
        return total;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'reportJob.ts',
          code: `class ReportJob {
  totalWeeklySalesPaise(partners: readonly RestaurantPartner[]): number {
    let total = 0;
    for (const partner of partners) {
      total += partner.getWeeklySalesPaise();
    }
    return total;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Now the Monday run. Grand Cafe sold a ₹540 order and a ₹360 order this week. Asha’s kitchen goes into the same list: to the compiler, she is a `RestaurantPartner` like any other.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'Monday morning: the report runs over every partner.',
      code: `GrandCafe cafe = new GrandCafe("grandcafe@examplebank");
cafe.recordSale(54000);
cafe.recordSale(36000);
HomeKitchen asha = new HomeKitchen("asha@examplebank");
ReportJob job = new ReportJob();

try {
    System.out.println(job.totalWeeklySalesPaise(List.of(cafe, asha)));
} catch (UnsupportedOperationException e) {
    System.out.println("Report failed: " + e.getMessage());
}
System.out.println("Asha's orders this week: " + asha.getOrdersThisWeek());
// Report failed: Home kitchens have no sales reports
// Asha's orders this week: 0`,
      alternatives: [
        {
          language: 'ts',
          code: `const cafe = new GrandCafe('grandcafe@examplebank');
cafe.recordSale(54000);
cafe.recordSale(36000);
const asha = new HomeKitchen('asha@examplebank');
const job = new ReportJob();

try {
  console.log(job.totalWeeklySalesPaise([cafe, asha]));
} catch (e) {
  console.log(\`Report failed: \${(e as Error).message}\`);
}
console.log(\`Asha's orders this week: \${asha.getOrdersThisWeek()}\`);
// Report failed: Home kitchens have no sales reports
// Asha's orders this week: 0`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** The job added Grand Cafe’s ₹900, then asked Asha’s kitchen and got an exception. The loop stopped halfway, so Grand Cafe’s figure was lost too. The last line is the other fake: 0 orders for a busy kitchen, and nobody notices. Here is the same run, one call at a time.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Two fake methods: a crash and a quiet lie',
        width: 800,
        height: 360,
        nodes: [rCode, rJob, rCafe, rAsha],
        edges: [
          { id: 'c-j', from: 'code', to: 'job' },
          { id: 'j-cafe', from: 'job', to: 'cafe' },
          { id: 'j-asha', from: 'job', to: 'asha' },
          { id: 'c-asha', from: 'code', to: 'asha', curve: 60 },
        ],
        steps: [
          {
            title: 'Two partners, one list',
            caption: 'Monday, 9 am. Grand Cafe has recorded two sales. Asha’s kitchen has no sales data at all. Both are `RestaurantPartner` objects, so both fit in the report’s list.',
            focus: ['cafe', 'asha'],
            inspect: [
              { label: 'cafe', content: 'weeklySalesPaise = 90000\nordersThisWeek   = 2', language: 'text' },
              { label: 'asha', content: 'no sales fields at all', language: 'text' },
            ],
          },
          {
            title: 'The report starts',
            caption: 'At 9 am your code calls `job.totalWeeklySalesPaise(...)` with both partners. The compiler is happy: the list holds `RestaurantPartner` objects, exactly as the parameter asks.',
            focus: ['code', 'job'],
            activeEdges: ['c-j'],
            packets: [{ path: ['code', 'job'], label: 'total(partners)' }],
          },
          {
            title: 'Ask the first partner',
            caption: 'The job calls `getWeeklySalesPaise()` on Grand Cafe.',
            focus: ['job', 'cafe'],
            activeEdges: ['j-cafe'],
            packets: [{ path: ['job', 'cafe'], label: 'getWeeklySales…()' }],
          },
          {
            title: 'A real answer',
            caption: 'Grand Cafe returns 90000 paise, which is ₹900. The job adds it to its running total.',
            focus: ['job', 'cafe'],
            activeEdges: ['j-cafe'],
            packets: [{ path: ['cafe', 'job'], label: '90000', tone: 'response' }],
            inspect: [{ label: 'job', content: 'total = 90000', language: 'text' }],
          },
          {
            title: 'Ask the second partner',
            caption: 'The job makes the same call on Asha’s kitchen. It has no way to know that this partner only pretends to support the method.',
            focus: ['job', 'asha'],
            activeEdges: ['j-asha'],
            packets: [{ path: ['job', 'asha'], label: 'getWeeklySales…()' }],
          },
          {
            title: 'The fake method throws',
            caption: 'The fake throws `UnsupportedOperationException`. The loop stops in the middle.',
            focus: ['job', 'asha'],
            activeEdges: ['j-asha'],
            nodeState: { asha: { tone: 'error', badge: 'throws' } },
            packets: [{ path: ['asha', 'job'], label: 'exception', tone: 'error' }],
          },
          {
            title: 'The whole report fails',
            caption: 'The exception reaches your code. Grand Cafe’s ₹900 is lost too, because the job never returns. Nothing warned anyone before the program ran.',
            focus: ['code', 'job'],
            activeEdges: ['c-j'],
            nodeState: { job: { tone: 'error', badge: 'no result' } },
            packets: [{ path: ['job', 'code'], label: 'exception', tone: 'error' }],
            inspect: [{ label: 'Console', content: 'Report failed: Home kitchens have no sales reports', language: 'text' }],
          },
          {
            title: 'Ask Asha for her order count',
            caption: 'Your code then asks Asha’s kitchen directly how many orders it took this week. She has been cooking twenty boxes a day since Friday.',
            focus: ['code', 'asha'],
            activeEdges: ['c-asha'],
            packets: [{ path: ['code', 'asha'], label: 'getOrdersThis…()' }],
          },
          {
            title: 'A quiet lie',
            caption: 'The second fake returns 0, and nothing crashes. One fake broke the whole report. The other slips a wrong number into it, and nobody notices. Neither was caught before the program ran.',
            focus: ['code', 'asha'],
            activeEdges: ['c-asha'],
            nodeState: { asha: { tone: 'warn', badge: 'returns 0' } },
            packets: [{ path: ['asha', 'code'], label: '0', tone: 'response' }],
            inspect: [{ label: 'Console', content: "Report failed: Home kitchens have no sales reports\nAsha's orders this week: 0", language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'A method that throws "not supported" also breaks the [Liskov Substitution Principle](lesson:liskov-substitution): `HomeKitchen` cannot keep the interface’s promise. The method that returns 0 is worse in one way: nothing fails, so a wrong number goes straight into a report.\n\n**One fake method, and the whole report is gone.**',
    },
    { kind: 'heading', text: 'Who uses what' },
    {
      kind: 'text',
      text: 'The crash is the loud problem. There is a quiet one too. Code that calls an interface’s methods is a **client** of that interface. Count how much of the interface each client really uses.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'One fat interface couples everyone to everything',
        width: 800,
        height: 380,
        nodes: [fFat, fCafe, fKitchen, fDispatcher, fReport],
        edges: [
          { id: 'cafe-fat', from: 'cafe', to: 'fat', relation: 'implements', hidden: true },
          { id: 'kitchen-fat', from: 'kitchen', to: 'fat', relation: 'implements', hidden: true },
          { id: 'dispatcher-fat', from: 'dispatcher', to: 'fat', relation: 'dependency', hidden: true },
          { id: 'report-fat', from: 'report', to: 'fat', relation: 'dependency', hidden: true },
        ],
        steps: [
          {
            title: 'One interface for every partner',
            caption: '`RestaurantPartner` has seven methods in four groups. Each group serves a different part of the app.',
            focus: ['fat'],
            inspect: [
              {
                label: 'Who calls what',
                content: 'addDish, removeDish        menu editor screen\nacceptOrder, markReady     order dispatcher\ngetPayoutAccount           weekly payout job\ngetWeeklySalesPaise,\ngetOrdersThisWeek          sales report job',
                language: 'text',
              },
            ],
          },
          {
            title: 'GrandCafe implements all seven',
            caption: 'A big restaurant on the analytics plan really does all four jobs. For `GrandCafe`, the interface fits.',
            show: ['cafe', 'cafe-fat'],
            focus: ['cafe', 'fat'],
            activeEdges: ['cafe-fat'],
            nodeState: { cafe: { tone: 'ok', badge: '7 real methods' } },
          },
          {
            title: 'HomeKitchen must implement all seven too',
            caption: 'Asha has no analytics plan, so she has no sales data. The interface still demands both analytics methods. One throws, and one returns a made-up 0.',
            show: ['kitchen', 'kitchen-fat'],
            focus: ['kitchen', 'fat'],
            activeEdges: ['kitchen-fat'],
            nodeState: { kitchen: { tone: 'warn', badge: '2 fake methods' } },
          },
          {
            title: 'OrderDispatcher depends on all of it',
            caption: '`OrderDispatcher` receives a `RestaurantPartner` and calls two methods. Yet it depends on the whole interface, so it can see and call payouts and analytics too.',
            show: ['dispatcher', 'dispatcher-fat'],
            focus: ['dispatcher', 'fat'],
            activeEdges: ['dispatcher-fat'],
            nodeState: { dispatcher: { badge: 'uses 2 of 7' } },
          },
          {
            title: 'So does ReportJob',
            caption: '`ReportJob` calls only the two analytics methods. Its parameter type cannot tell partners with sales data from partners without, which is exactly how Monday’s crash got in.',
            show: ['report', 'report-fat'],
            focus: ['report', 'fat'],
            activeEdges: ['report-fat'],
            nodeState: { report: { badge: 'uses 2 of 7' } },
          },
          {
            title: 'Analytics asks for one change',
            caption: 'The analytics team wants sales for any date range, not just this week. One method signature changes. Every partner class must change, and every client is rebuilt and retested.',
            focus: ['fat', 'cafe', 'kitchen', 'dispatcher', 'report'],
            activeEdges: ['cafe-fat', 'kitchen-fat', 'dispatcher-fat', 'report-fat'],
            nodeState: {
              fat: { tone: 'warn', badge: 'changed' },
              cafe: { tone: 'warn', badge: 'must edit' },
              kitchen: { tone: 'warn', badge: 'edits its fake' },
              dispatcher: { tone: 'warn', badge: 'retested' },
              report: { tone: 'warn', badge: 'must edit' },
            },
            inspect: [
              {
                label: 'The change',
                content: 'before: long getWeeklySalesPaise()\nafter:  long getSalesPaise(LocalDate from, LocalDate to)',
                language: 'text',
              },
            ],
          },
          {
            title: 'The hidden coupling',
            caption: '`OrderDispatcher` has nothing to do with analytics, but it was pulled into the change. Two clients that share no methods are tied together, only because they share one interface.',
            focus: ['dispatcher', 'fat', 'report'],
            activeEdges: ['dispatcher-fat', 'report-fat'],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'The dispatcher never asked for sales figures, yet it pays for every change to them. **Clients that share an interface share every change made to it.**',
    },
    { kind: 'heading', text: 'The principle' },
    {
      kind: 'text',
      text: 'So what is the fix? Start from the callers, not from the biggest partner. The dispatcher needs two methods, so give it an interface with those two. The report job gets the analytics methods. Each partner then signs up only for the jobs it really does.\n\nRobert C. Martin named this problem in a 1996 column for *The C++ Report*. He stated the rule this way: "Clients should not be forced to depend upon interfaces that they do not use." He wrote it in capitals, and one of his section headings sums up the fix: "Separate Clients mean Separate Interfaces." Today it is the **Interface Segregation Principle**, the I in SOLID.',
    },
    {
      kind: 'text',
      text: 'His reasoning matches the diagram: when a client depends on methods that other clients use, their changes reach it too. ([Coupling and cohesion](lesson:coupling-and-cohesion) explains why that hidden link is costly.)',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'One form for every joiner',
      text: 'A new office hands every joiner one long form: bank account for salary, vehicle number for parking, passport number for work trips abroad. Kabir takes the metro and has no passport, so he writes "NA" in one box and a made-up number in the other. The parking desk gets stuck at "NA". The travel desk books a ticket against a passport that does not exist.\n\nThe fix is not a cleverer form. It is a short form for each desk: payroll for everyone, parking only for people who drive.',
    },
    {
      kind: 'table',
      caption: 'Every part of the joining form has a partner in the design.',
      columns: ['At the office', 'In the food app'],
      rows: [
        ['The one long form', 'A **fat interface**: `RestaurantPartner`'],
        ['Kabir’s "NA" and his made-up number', 'Faked methods: one throws, one returns 0'],
        ['The payroll, parking and travel desks', '**Clients**: the dispatcher, the report job and the rest'],
        ['The parking desk stuck at "NA"', '`ReportJob` crashing on Monday'],
        ['A short form for each desk', '**Role interfaces**'],
      ],
    },
    {
      kind: 'text',
      text: '**Shape each interface around the code that calls it, not around the biggest class that implements it.**',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Client', meaning: 'Code that calls an interface’s methods, like `ReportJob`.' },
        { term: 'Fat interface', meaning: 'An interface with methods for several unrelated jobs, like the long form. Some classes can only fake part of it.' },
        { term: 'Role interface', meaning: 'A small interface with exactly what one kind of client needs, like one desk’s short form. One class can play several roles.' },
        { term: 'Interface Segregation Principle (ISP)', meaning: 'Clients should not be forced to depend on methods they do not use. Split fat interfaces into role interfaces.' },
      ],
    },
    { kind: 'heading', text: 'Splitting into role interfaces' },
    {
      kind: 'text',
      text: 'The trick is to group methods by **who calls them**. Martin Fowler describes a role interface as one defined by looking at a specific interaction between suppliers and consumers. Its opposite, which he calls a header interface, simply copies every public method of a class.\n\nSo the four groups become four interfaces, starting with the menu role.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'MenuManager.java',
      caption: 'Role 1: a partner whose menu can be edited.',
      code: `public interface MenuManager {
    void addDish(String name, long pricePaise);
    void removeDish(String name);
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'menuManager.ts',
          code: `interface MenuManager {
  addDish(name: string, pricePaise: number): void;
  removeDish(name: string): void;
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The order role keeps its two methods together. The dispatcher always uses both, so splitting them further would gain nothing.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'OrderHandler.java',
      caption: 'Role 2: a partner that receives and prepares orders.',
      code: `public interface OrderHandler {
    void acceptOrder(String orderId);
    void markReady(String orderId);
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'orderHandler.ts',
          code: `interface OrderHandler {
  acceptOrder(orderId: string): void;
  markReady(orderId: string): void;
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The payout role has a single method. One method is fine when one method is all that client needs.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'PayoutReceiver.java',
      caption: 'Role 3: a partner the app sends money to.',
      code: `public interface PayoutReceiver {
    String getPayoutAccount();
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'payoutReceiver.ts',
          code: `interface PayoutReceiver {
  getPayoutAccount(): string;
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The analytics role is the one Asha does not have.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'SalesAnalytics.java',
      caption: 'Role 4: a partner that can report its sales.',
      code: `public interface SalesAnalytics {
    long getWeeklySalesPaise();
    int getOrdersThisWeek();
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'salesAnalytics.ts',
          code: `interface SalesAnalytics {
  getWeeklySalesPaise(): number;
  getOrdersThisWeek(): number;
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'What about Grand Cafe, which really does take every role? An interface can **extend** other interfaces, the way a class can extend a class. So `RestaurantPartner` can stay, rebuilt as the sum of the four roles with no methods of its own.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'RestaurantPartner.java',
      caption: 'The old name, now built from the four roles.',
      code: `public interface RestaurantPartner extends MenuManager, OrderHandler, PayoutReceiver, SalesAnalytics {
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'restaurantPartner.ts',
          code: `interface RestaurantPartner extends MenuManager, OrderHandler, PayoutReceiver, SalesAnalytics {}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'That means `GrandCafe` does not change at all. It still says `implements RestaurantPartner`, and it now counts as a `MenuManager`, an `OrderHandler`, a `PayoutReceiver` and a `SalesAnalytics` too.\n\nAsha’s kitchen lists only the three roles it really plays.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'HomeKitchen.java',
      caption: 'HomeKitchen after the split: nothing to fake.',
      code: `public class HomeKitchen implements MenuManager, OrderHandler, PayoutReceiver {
    private final String payoutAccount;
    private final Map<String, Long> menu = new LinkedHashMap<>();

    public HomeKitchen(String payoutAccount) {
        this.payoutAccount = payoutAccount;
    }

    @Override
    public void addDish(String name, long pricePaise) {
        menu.put(name, pricePaise);
    }

    @Override
    public void removeDish(String name) {
        menu.remove(name);
    }

    @Override
    public void acceptOrder(String orderId) {
        System.out.println("Asha accepted " + orderId);
    }

    @Override
    public void markReady(String orderId) {
        System.out.println(orderId + " is ready at Asha's kitchen");
    }

    @Override
    public String getPayoutAccount() {
        return payoutAccount;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'homeKitchen.ts',
          code: `class HomeKitchen implements MenuManager, OrderHandler, PayoutReceiver {
  private readonly payoutAccount: string;
  private readonly menu = new Map<string, number>();

  constructor(payoutAccount: string) {
    this.payoutAccount = payoutAccount;
  }

  addDish(name: string, pricePaise: number): void {
    this.menu.set(name, pricePaise);
  }

  removeDish(name: string): void {
    this.menu.delete(name);
  }

  acceptOrder(orderId: string): void {
    console.log(\`Asha accepted \${orderId}\`);
  }

  markReady(orderId: string): void {
    console.log(\`\${orderId} is ready at Asha's kitchen\`);
  }

  getPayoutAccount(): string {
    return this.payoutAccount;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Both fake methods are gone, because nothing asks for them any more. Each client now asks for exactly the role it uses. `ReportJob` changes one word: its list holds `SalesAnalytics`, not `RestaurantPartner`.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'ReportJob.java',
      caption: 'The client names the one role it needs.',
      code: `public class ReportJob {
    public long totalWeeklySalesPaise(List<SalesAnalytics> partners) {
        long total = 0;
        for (SalesAnalytics partner : partners) {
            total += partner.getWeeklySalesPaise();
        }
        return total;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'reportJob.ts',
          code: `class ReportJob {
  totalWeeklySalesPaise(partners: readonly SalesAnalytics[]): number {
    let total = 0;
    for (const partner of partners) {
      total += partner.getWeeklySalesPaise();
    }
    return total;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Here is the new design, one role at a time. Watch how far the analytics change reaches this time.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Four role interfaces, one per kind of client',
        width: 800,
        height: 460,
        nodes: [sMenu, sOrders, sPayout, sSales, sEditor, sDispatcher, sPayoutJob, sReport, sCafe, sKitchen],
        edges: [
          { id: 'editor-menu', from: 'editor', to: 'menu', relation: 'dependency', hidden: true },
          { id: 'dispatcher-orders', from: 'dispatcher', to: 'orders', relation: 'dependency', hidden: true },
          { id: 'payjob-payout', from: 'payjob', to: 'payout', relation: 'dependency', hidden: true },
          { id: 'report-sales', from: 'report', to: 'sales', relation: 'dependency', hidden: true },
          { id: 'kitchen-menu', from: 'kitchen', to: 'menu', relation: 'implements', curve: 75, hidden: true },
          { id: 'kitchen-orders', from: 'kitchen', to: 'orders', relation: 'implements', hidden: true },
          { id: 'kitchen-payout', from: 'kitchen', to: 'payout', relation: 'implements', hidden: true },
          { id: 'cafe-menu', from: 'cafe', to: 'menu', relation: 'implements', hidden: true },
          { id: 'cafe-orders', from: 'cafe', to: 'orders', relation: 'implements', hidden: true },
          { id: 'cafe-payout', from: 'cafe', to: 'payout', relation: 'implements', curve: -50, hidden: true },
          { id: 'cafe-sales', from: 'cafe', to: 'sales', relation: 'implements', curve: -70, hidden: true },
        ],
        steps: [
          {
            title: 'The menu role',
            caption: 'The menu editor screen gets its own interface, `MenuManager`, with the two menu methods. The editor depends on nothing else.',
            show: ['menu', 'editor', 'editor-menu'],
            focus: ['menu', 'editor'],
            activeEdges: ['editor-menu'],
          },
          {
            title: 'The order role',
            caption: '`OrderHandler` holds the two methods the dispatcher calls. They stay together because they are always used together.',
            show: ['orders', 'dispatcher', 'dispatcher-orders'],
            focus: ['orders', 'dispatcher'],
            activeEdges: ['dispatcher-orders'],
          },
          {
            title: 'The payout role',
            caption: '`PayoutReceiver` has one method. A one-method interface is fine when one method is all its client needs.',
            show: ['payout', 'payjob', 'payjob-payout'],
            focus: ['payout', 'payjob'],
            activeEdges: ['payjob-payout'],
          },
          {
            title: 'The analytics role',
            caption: '`SalesAnalytics` holds the two analytics methods. `ReportJob` now depends on this role only.',
            show: ['sales', 'report', 'report-sales'],
            focus: ['sales', 'report'],
            activeEdges: ['report-sales'],
          },
          {
            title: 'HomeKitchen takes three roles',
            caption: 'Asha’s kitchen implements the menu, order and payout roles. It never mentions analytics, so there is nothing to fake.',
            show: ['kitchen', 'kitchen-menu', 'kitchen-orders', 'kitchen-payout'],
            focus: ['kitchen', 'menu', 'orders', 'payout'],
            activeEdges: ['kitchen-menu', 'kitchen-orders', 'kitchen-payout'],
            nodeState: { kitchen: { tone: 'ok', badge: '0 fake methods' } },
          },
          {
            title: 'GrandCafe takes all four',
            caption: 'Grand Cafe implements every role. In the code it does this through the combined `RestaurantPartner` interface, which extends all four.',
            show: ['cafe', 'cafe-menu', 'cafe-orders', 'cafe-payout', 'cafe-sales'],
            focus: ['cafe', 'menu', 'orders', 'payout', 'sales'],
            activeEdges: ['cafe-menu', 'cafe-orders', 'cafe-payout', 'cafe-sales'],
          },
          {
            title: 'The same change, a smaller reach',
            caption: 'The analytics team changes its method again. Only `SalesAnalytics`, the classes that implement it and the clients that call it are touched. Asha’s kitchen and the dispatcher do not even notice.',
            focus: ['sales', 'cafe', 'report'],
            activeEdges: ['cafe-sales', 'report-sales'],
            nodeState: {
              sales: { tone: 'warn', badge: 'changed' },
              cafe: { tone: 'warn', badge: 'must edit' },
              report: { tone: 'warn', badge: 'must edit' },
            },
          },
          {
            title: 'The crash becomes a compile error',
            caption: '`ReportJob` takes a list of `SalesAnalytics`. Passing Asha’s kitchen no longer fails at 9 am on a Monday. The compiler rejects it while the code is being written.',
            focus: ['report', 'sales', 'kitchen'],
            activeEdges: ['report-sales'],
            nodeState: { kitchen: { tone: 'error', badge: 'not accepted' } },
            inspect: [
              {
                label: 'Compiler (simplified)',
                content: 'job.totalWeeklySalesPaise(List.of(asha));\n  rejected: HomeKitchen is not a SalesAnalytics',
                language: 'text',
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Now run next Monday’s report on the new design.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'The report covers the partners that have sales data. Asha still handles orders.',
      code: `GrandCafe cafe = new GrandCafe("grandcafe@examplebank");
cafe.recordSale(54000);
cafe.recordSale(36000);
HomeKitchen asha = new HomeKitchen("asha@examplebank");

ReportJob job = new ReportJob();
System.out.println(job.totalWeeklySalesPaise(List.of(cafe)));
// job.totalWeeklySalesPaise(List.of(asha));  does not compile

OrderHandler handler = asha;
handler.acceptOrder("A-1001");
handler.markReady("A-1001");
// 90000
// Asha accepted A-1001
// A-1001 is ready at Asha's kitchen`,
      alternatives: [
        {
          language: 'ts',
          code: `const cafe = new GrandCafe('grandcafe@examplebank');
cafe.recordSale(54000);
cafe.recordSale(36000);
const asha = new HomeKitchen('asha@examplebank');

const job = new ReportJob();
console.log(job.totalWeeklySalesPaise([cafe]));
// job.totalWeeklySalesPaise([asha]);  does not compile

const handler: OrderHandler = asha;
handler.acceptOrder('A-1001');
handler.markReady('A-1001');
// 90000
// Asha accepted A-1001
// A-1001 is ready at Asha's kitchen`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** The report printed 90000 paise, Grand Cafe’s ₹900, and finished. Asha’s kitchen cannot even enter its list: the compiler refuses a `HomeKitchen` where a `SalesAnalytics` is expected. Seen through its `OrderHandler` role, the same `asha` object still takes and finishes orders.\n\nTests get easier too: a fake for testing `OrderDispatcher` now needs two methods, not seven.\n\n**Ask for the role you need, not the whole object.**',
    },
    {
      kind: 'table',
      caption: 'Signs that an interface is too fat, and what each one tells you.',
      columns: ['Sign', 'What it tells you'],
      rows: [
        ['Methods that throw "not supported"', 'Some implementers cannot keep the contract. The interface asks for too much.'],
        ['Methods that return a dummy value or do nothing', 'The same problem, hidden. Callers get wrong answers instead of errors.'],
        ['A client that calls 2 of 10 methods', 'The client depends on 8 methods it never uses, and on every change made to them.'],
        ['A change for one feature touches unrelated classes', 'Clients that share nothing are coupled through one interface.'],
      ],
    },
    {
      kind: 'think',
      question: 'If small interfaces are good, should every interface have exactly one method?',
      answer: 'No. Split by client, not by method. The dispatcher always uses `acceptOrder` and `markReady` together, so splitting them would only give every class two interfaces instead of one. A long list of tiny interfaces is hard to learn and hard to name. Ask: "does any client need only part of this interface?" If not, it is already the right size.',
    },
    { kind: 'heading', text: 'In the real world: Java’s collections' },
    {
      kind: 'text',
      text: 'Java’s own collections make the opposite trade-off, on purpose. The documentation for `Collection` marks some methods, such as `add`, `remove` and `clear`, as **optional operations**. A collection that cannot support one throws `UnsupportedOperationException`, just like Asha’s fake. The `List` documentation says any method that changes an unmodifiable list, such as one made by `List.of(...)`, always throws it.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'Java’s List has an add method that some lists do not support.',
      code: `List<String> dishes = List.of("Dal Rice", "Curd Rice");
System.out.println(dishes.size());   // 2
try {
    dishes.add("Lemon Rice");
} catch (UnsupportedOperationException e) {
    System.out.println("add failed: " + e);
}
// add failed: java.lang.UnsupportedOperationException`,
      alternatives: [
        {
          language: 'ts',
          code: `const dishes: readonly string[] = ['Dal Rice', 'Curd Rice'];
console.log(dishes.length); // 2

function addLemonRice(list: readonly string[]): void {
  // @ts-expect-error Property 'push' does not exist on type 'readonly string[]'.
  list.push('Lemon Rice');
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** The Java list printed its size, then threw when asked to add a dish. It still has an `add` method, so the mistake shows up only at run time. TypeScript has a separate read-only type, `readonly string[]` (also written `ReadonlyArray<string>`), with no `push` method at all. So its tab has no failure to print: the compiler refuses the call first. That is interface segregation built into the language.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Why Java chose optional operations',
      text: 'The Java Collections API Design FAQ calls this "the most controversial design decision in the whole API". Its authors explain that separate interfaces for modifiable, fixed-size, append-only and immutable collections would cause "an explosion in the size of the interface hierarchy". They counted about twenty interfaces, and some real collections still would not fit. So they kept a few core interfaces that may throw at run time ([Java Collections API Design FAQ](https://docs.oracle.com/javase/8/docs/technotes/guides/collections/designfaq.html)).\n\nISP is a trade-off, not a law. Splitting interfaces moves errors from run time to compile time, and it costs more types to learn.',
    },
  ],
  takeaways: [
    'The **Interface Segregation Principle**: clients should not be forced to depend on methods they do not use.',
    'A **fat interface** forces some classes to fake methods, by throwing "not supported" or returning made-up values.',
    'Group methods by **who calls them**. Each group becomes a **role interface**, and one class can implement several.',
    'An interface can extend several role interfaces, so a class that plays every role keeps one combined type.',
    'Smaller interfaces limit how far a change spreads, and turn some run-time crashes into compile errors.',
    'Split by client, not by method: methods that are always used together belong together.',
  ],
  explainIt:
    'The Interface Segregation Principle says clients should not be forced to depend on methods they do not use. It is like a joining form that asks everyone for a passport number: people without one write "NA". In a food delivery app, one `RestaurantPartner` interface forces a small home kitchen to fake the analytics methods, and the weekly report crashes when it reaches the fake. I would split the interface by client into role interfaces such as `MenuManager`, `OrderHandler`, `PayoutReceiver` and `SalesAnalytics`. The report job then takes a list of `SalesAnalytics`, so passing the home kitchen becomes a compile error, and analytics changes reach only analytics code. I would not split further than the clients need.',
  references: [
    {
      title: 'The Interface Segregation Principle',
      url: 'https://cs.utexas.edu/~downing/papers/ISP-1996.pdf',
      source: 'Robert C. Martin, The C++ Report (1996), copy hosted at UT Austin',
      note: 'The original article. The examples are in C++, but the reasoning about fat interfaces applies to any language.',
    },
    {
      title: 'Role Interface',
      url: 'https://martinfowler.com/bliki/RoleInterface.html',
      source: 'Martin Fowler',
      note: 'A short explanation of role interfaces versus header interfaces.',
    },
    {
      title: 'Interface Collection<E>',
      url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collection.html',
      source: 'Java SE 21 API documentation',
      note: 'The official description of optional operations and when they throw.',
    },
    {
      title: 'Java Collections API Design FAQ',
      url: 'https://docs.oracle.com/javase/8/docs/technotes/guides/collections/designfaq.html',
      source: 'Oracle',
      note: 'The designers explain why they chose fewer interfaces with optional operations.',
    },
    {
      title: 'Object Types',
      url: 'https://www.typescriptlang.org/docs/handbook/2/objects.html',
      source: 'TypeScript Handbook',
      note: 'See the ReadonlyArray section for TypeScript’s read-only view of an array.',
    },
  ],
});
