import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 0: two copies drift apart ---------- */

const bCsv: DiagramNode = {
  id: 'csv',
  label: 'CsvMenuImporter',
  sublabel: 'name + price check',
  kind: 'generic',
  x: 360,
  y: 100,
  w: 200,
  info: 'The first CSV importer. It does all four steps itself, and its validation checks the name and the price.',
};

const bUpload: DiagramNode = {
  id: 'upload',
  label: 'Friday’s upload',
  sublabel: 'the biryani chain',
  kind: 'file',
  x: 100,
  y: 300,
  w: 170,
  info: 'The biryani chain’s menu file, sent on Friday evening. One line has Chicken Biryani typed as -25000.',
};

const bJson: DiagramNode = {
  id: 'json',
  label: 'JsonMenuImporter',
  sublabel: 'name check only',
  kind: 'generic',
  x: 360,
  y: 300,
  w: 200,
  info: 'The JSON importer, written in a hurry. It copied reading and saving, but its validation checks only the name.',
};

const bMenu: DiagramNode = {
  id: 'menu',
  label: 'menu: List<MenuItem>',
  sublabel: 'live in the app',
  kind: 'object',
  x: 650,
  y: 300,
  w: 210,
  info: 'The biryani chain’s live menu. Whatever is saved here appears in customers’ carts.',
};

/* ---------- Diagram 1: the structure ---------- */

const cImporter: DiagramNode = {
  id: 'base',
  label: 'MenuImporter',
  kind: 'class',
  stereotype: 'abstract',
  x: 330,
  y: 120,
  members: [
    '- menu: List<MenuItem>',
    '---',
    '+ importFile(file: Path): int',
    '# abstract parse(text: String): List<MenuItem>',
    '# stopOnInvalidRow(): boolean',
    '# afterSave(saved: List<MenuItem>): void',
    '- read(file: Path): String',
    '- validate(item: MenuItem): Optional<String>',
    '- save(items: List<MenuItem>): void',
  ],
  info: '**MenuImporter** owns the list of steps. `importFile` is the template method: it calls the steps in a fixed order. Some steps are private and shared, one is abstract, and two are hooks.',
};

const cItem: DiagramNode = {
  id: 'item',
  label: 'MenuItem',
  kind: 'class',
  x: 665,
  y: 120,
  members: ['- code: String', '- name: String', '- pricePaise: long'],
  hidden: true,
  info: '**MenuItem**: one dish on a restaurant’s menu, with a short code, a name and a price in paise.',
};

const cCsv: DiagramNode = {
  id: 'csv',
  label: 'CsvImporter',
  kind: 'class',
  x: 190,
  y: 385,
  members: ['# parse(text: String): List<MenuItem>', '# afterSave(saved: List<MenuItem>): void'],
  hidden: true,
  info: '**CsvImporter** knows Lakshmi’s spreadsheet format. It supplies `parse` and fills in the `afterSave` hook. Everything else it inherits.',
};

const cJson: DiagramNode = {
  id: 'json',
  label: 'JsonImporter',
  kind: 'class',
  x: 545,
  y: 385,
  members: ['# parse(text: String): List<MenuItem>', '# stopOnInvalidRow(): boolean'],
  hidden: true,
  info: '**JsonImporter** knows the biryani chain’s JSON Lines format. It supplies `parse` and switches on strict mode through the `stopOnInvalidRow` hook.',
};

/* ---------- Diagram 2: one upload at run time ---------- */

const fCode: DiagramNode = {
  id: 'code',
  label: 'Your code',
  kind: 'generic',
  x: 90,
  y: 230,
  w: 130,
  info: 'The code that creates a `CsvImporter` for Lakshmi’s file and calls `importFile`. It never calls the steps itself.',
};

const fTemplate: DiagramNode = {
  id: 'tmpl',
  label: 'importFile(file)',
  sublabel: 'final, MenuImporter',
  kind: 'generic',
  x: 400,
  y: 230,
  w: 200,
  info: 'The template method. Its code lives in `MenuImporter`, and it calls every step in order. Subclasses cannot change it.',
};

const fRead: DiagramNode = {
  id: 'read',
  label: 'read',
  sublabel: 'MenuImporter, private',
  kind: 'generic',
  x: 170,
  y: 90,
  w: 180,
  info: 'Shared step: read the whole file as text. The same for every format.',
};

const fParse: DiagramNode = {
  id: 'parse',
  label: 'parse',
  sublabel: 'CsvImporter',
  kind: 'generic',
  x: 400,
  y: 90,
  w: 180,
  info: 'The abstract step. `MenuImporter` declares it, and the subclass supplies it. For this object, that is `CsvImporter.parse`.',
};

const fValidate: DiagramNode = {
  id: 'validate',
  label: 'validate',
  sublabel: 'MenuImporter, private',
  kind: 'generic',
  x: 630,
  y: 90,
  w: 180,
  info: 'Shared step: check one dish against the same rules, whatever the format. The template calls it once per dish.',
};

const fHook: DiagramNode = {
  id: 'hook',
  label: 'stopOnInvalidRow',
  sublabel: 'hook, default false',
  kind: 'generic',
  x: 170,
  y: 370,
  w: 180,
  info: 'A hook: a step with a default that subclasses may override. `CsvImporter` keeps the default, so a bad dish is skipped.',
};

const fSave: DiagramNode = {
  id: 'save',
  label: 'save',
  sublabel: 'MenuImporter, private',
  kind: 'generic',
  x: 400,
  y: 370,
  w: 180,
  info: 'Shared step: add the valid dishes to the restaurant’s menu.',
};

const fAfter: DiagramNode = {
  id: 'after',
  label: 'afterSave',
  sublabel: 'hook, CsvImporter',
  kind: 'generic',
  x: 630,
  y: 370,
  w: 180,
  info: 'A hook with an empty default. `CsvImporter` overrides it to send the restaurant a report after the upload.',
};

/* ---------- Diagram 3: the JSON upload, where the hook says stop ---------- */

const jCode: DiagramNode = {
  ...fCode,
  info: 'The code that creates a `JsonImporter` for the biryani chain’s file and calls `importFile`.',
};

const jParse: DiagramNode = {
  ...fParse,
  sublabel: 'JsonImporter',
  info: 'The abstract step, supplied this time by `JsonImporter.parse`.',
};

const jHook: DiagramNode = {
  ...fHook,
  sublabel: 'JsonImporter: true',
  info: 'The same hook. `JsonImporter` overrides it to return true, so the first bad dish cancels the whole upload.',
};

const jSave: DiagramNode = {
  ...fSave,
  info: 'Shared step: add the valid dishes to the menu. In this upload it is never reached.',
};

const jAfter: DiagramNode = {
  ...fAfter,
  sublabel: 'hook, empty default',
  info: '`JsonImporter` keeps the empty default. In this upload it is never reached anyway.',
};

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'It is Monday morning, and two new restaurants are joining the food app. Lakshmi runs a small dosa place in Bengaluru. She uploads her menu from a spreadsheet as a CSV file: one dish per line, commas between the cells. A biryani chain sends JSON from its billing software.\n\nEvery upload does the same four things, in order: **read** the file, **parse** it into dishes, **validate** each dish, and **save** the good ones. Only parsing cares about the format. The first version forgets that.',
    },
    {
      kind: 'text',
      text: 'A dish has a short code such as D-101, a name and a price. Money is stored as whole paise, so ₹90 is 9000. `MenuItem` has no checks of its own: the upload checks each dish, so it can report a bad line instead of crashing.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'MenuItem.java',
      caption: 'One dish on a menu.',
      code: `public class MenuItem {
    private final String code;
    private final String name;
    private final long pricePaise;

    public MenuItem(String code, String name, long pricePaise) {
        this.code = code;
        this.name = name;
        this.pricePaise = pricePaise;
    }

    public String getCode() {
        return code;
    }

    public String getName() {
        return name;
    }

    public long getPricePaise() {
        return pricePaise;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'menuItem.ts',
          code: `class MenuItem {
  private readonly code: string;
  private readonly name: string;
  private readonly pricePaise: number;

  constructor(code: string, name: string, pricePaise: number) {
    this.code = code;
    this.name = name;
    this.pricePaise = pricePaise;
  }

  getCode(): string {
    return this.code;
  }

  getName(): string {
    return this.name;
  }

  getPricePaise(): number {
    return this.pricePaise;
  }
}`,
        },
      ],
    },
    { kind: 'heading', text: 'The first version: one class per format' },
    {
      kind: 'text',
      text: 'Here is the CSV importer for Lakshmi’s spreadsheet. The upload format asks for prices in paise, and its first line is a header naming the columns.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'CsvMenuImporter.java',
      caption: 'The problem, part 1: a CSV importer that does all four steps itself.',
      code: `import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;

public class CsvMenuImporter {
    private final List<MenuItem> menu;

    public CsvMenuImporter(List<MenuItem> menu) {
        this.menu = menu;
    }

    public int importFile(Path file) throws IOException {
        String text = Files.readString(file);
        List<String> lines = text.strip().lines().toList();
        List<MenuItem> valid = new ArrayList<>();
        for (String line : lines.subList(1, lines.size())) {
            String[] cells = line.split(",");
            MenuItem item = new MenuItem(cells[0].strip(), cells[1].strip(), Long.parseLong(cells[2].strip()));
            if (item.getName().isBlank() || item.getPricePaise() < 0) {
                System.out.println("Skipped " + item.getCode());
            } else {
                valid.add(item);
            }
        }
        menu.addAll(valid);
        return valid.size();
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'csvMenuImporter.ts',
          code: `import * as fs from 'node:fs';

class CsvMenuImporter {
  private readonly menu: MenuItem[];

  constructor(menu: MenuItem[]) {
    this.menu = menu;
  }

  importFile(file: string): number {
    const text = fs.readFileSync(file, 'utf8');
    const lines = text.trim().split('\\n');
    const valid: MenuItem[] = [];
    for (const line of lines.slice(1)) {
      const cells = line.split(',');
      const item = new MenuItem(cells[0].trim(), cells[1].trim(), Number(cells[2].trim()));
      if (item.getName().trim() === '' || item.getPricePaise() < 0) {
        console.log(\`Skipped \${item.getCode()}\`);
      } else {
        valid.push(item);
      }
    }
    this.menu.push(...valid);
    return valid.length;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`importFile` does all four steps itself, top to bottom. The `if` is the validation: a dish needs a name and a price that is not negative.\n\nThe same week, a teammate writes the JSON importer for the biryani chain, in a hurry. Look for what is the same.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'JsonMenuImporter.java',
      caption: 'The problem, part 2: a JSON importer that copies most of it.',
      code: `import java.util.HashMap;
import java.util.Map;

public class JsonMenuImporter {
    private final List<MenuItem> menu;

    public JsonMenuImporter(List<MenuItem> menu) {
        this.menu = menu;
    }

    public int importFile(Path file) throws IOException {
        String text = Files.readString(file);                // same as CsvMenuImporter
        List<MenuItem> valid = new ArrayList<>();
        for (String line : text.strip().lines().toList()) {  // different: one JSON object per line
            Map<String, String> fields = new HashMap<>();
            String body = line.strip().replace("{", "").replace("}", "").replace("\\"", "");
            for (String pair : body.split(",")) {
                String[] keyValue = pair.split(":", 2);
                fields.put(keyValue[0].strip(), keyValue[1].strip());
            }
            MenuItem item = new MenuItem(fields.get("code"), fields.get("name"), Long.parseLong(fields.get("pricePaise")));
            if (item.getName().isBlank()) {                  // the price check was forgotten here
                System.out.println("Skipped " + item.getCode());
            } else {
                valid.add(item);
            }
        }
        menu.addAll(valid);                                  // same as CsvMenuImporter
        return valid.size();
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'jsonMenuImporter.ts',
          code: `import * as fs from 'node:fs';

class JsonMenuImporter {
  private readonly menu: MenuItem[];

  constructor(menu: MenuItem[]) {
    this.menu = menu;
  }

  importFile(file: string): number {
    const text = fs.readFileSync(file, 'utf8'); // same as CsvMenuImporter
    const valid: MenuItem[] = [];
    for (const line of text.trim().split('\\n')) { // different: one JSON object per line
      const data = JSON.parse(line) as { code: string; name: string; pricePaise: number };
      const item = new MenuItem(data.code, data.name, data.pricePaise);
      if (item.getName().trim() === '') { // the price check was forgotten here
        console.log(\`Skipped \${item.getCode()}\`);
      } else {
        valid.push(item);
      }
    }
    this.menu.push(...valid); // same as CsvMenuImporter
    return valid.length;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Reading and saving are copied line for line. Only the middle differs, because each line is a small JSON object. And the price check is missing.\n\nNobody notices until Friday evening, when the biryani chain uploads a menu with Chicken Biryani typed as -25000. The JSON importer only checks the name, so the dish goes live at minus ₹250. By 8 pm, every cart that holds it is ₹250 cheaper.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Two copies of the steps drift apart',
        width: 800,
        height: 400,
        nodes: [bCsv, bUpload, bJson, bMenu],
        edges: [
          { id: 'b-upload-json', from: 'upload', to: 'json' },
          { id: 'b-json-menu', from: 'json', to: 'menu' },
        ],
        steps: [
          {
            title: 'Two importers, two copies',
            caption: 'Each importer has its own copy of read, parse, validate and save. The validation lines differ by one condition.',
            focus: ['csv', 'json'],
            inspect: [
              { label: 'CsvMenuImporter', content: 'if (item.getName().isBlank()\n        || item.getPricePaise() < 0) { skip }', language: 'java' },
              { label: 'JsonMenuImporter', content: 'if (item.getName().isBlank()) { skip }\n// the price check was forgotten here', language: 'java' },
            ],
          },
          {
            title: 'Friday evening',
            caption: 'The biryani chain uploads its menu. One line has Chicken Biryani at -25000 paise, a typo for 25000.',
            focus: ['upload', 'json'],
            activeEdges: ['b-upload-json'],
            packets: [{ path: ['upload', 'json'], label: 'pricePaise: -25000', tone: 'data' }],
          },
          {
            title: 'Only the name is checked',
            caption: 'The JSON copy checks that the dish has a name. It does, so the dish counts as valid. Nothing looks at the price.',
            focus: ['json'],
            nodeState: { json: { tone: 'warn', badge: 'no price check' } },
          },
          {
            title: 'Minus ₹250 goes live',
            caption: 'The importer saves the dish to the live menu. By 8 pm, every cart that holds Chicken Biryani is ₹250 cheaper.',
            focus: ['json', 'menu'],
            activeEdges: ['b-json-menu'],
            nodeState: { menu: { tone: 'error', badge: 'price -₹250' } },
            packets: [{ path: ['json', 'menu'], label: 'save(dishes)', tone: 'data' }],
          },
          {
            title: 'The copies drifted',
            caption: 'The CSV copy would have refused that line. The fix reached one copy and not the other, and nothing warned anyone.',
            focus: ['csv', 'json', 'menu'],
            nodeState: { csv: { tone: 'ok', badge: 'checks price' }, json: { tone: 'error', badge: 'no price check' } },
          },
        ],
      },
    },
    {
      kind: 'list',
      items: [
        '**The steps are copied.** A third format would mean a third copy of reading, validating and saving.',
        '**The copies drift apart.** The price check reached one importer and not the other, and nothing warned anyone.',
        '**The order is not protected.** Nothing stops the next importer from saving dishes before it checks them.',
      ],
    },
    {
      kind: 'text',
      text: 'One root cause: every format writes its own copy of the steps. **Write the steps once, and let only the part that differs vary.**',
    },
    { kind: 'heading', text: 'Write the steps once' },
    {
      kind: 'text',
      text: 'What if the steps lived in one place? A base class has one method that runs read, parse, validate and save, always in that order. The shared steps live there too. Parsing is left blank, and each subclass fills it in: one for CSV, one for JSON.\n\nThis idea has a name: the **Template Method** pattern. The *Design Patterns* book (1994) describes its intent as defining the skeleton of an algorithm in a method and deferring some steps to subclasses. Subclasses can redefine those steps without changing the algorithm’s structure. The *skeleton* is the list of steps and their order.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'Every monthly bill',
      text: 'Look at two bills on your phone: electricity and mobile. Different companies sent them, but both were made with the same steps. Find the account, work out the amount, check the bill, send it by SMS. Nobody sends a bill before the amount is known.\n\nOnly one step differs: working out the amount. The electricity board reads the meter, 240 units this month, and prices them in slabs. The phone company starts from the ₹299 plan and adds any extra data. A few bills also carry an extra line, such as an autopay reminder. Most do without it.',
    },
    {
      kind: 'table',
      caption: 'Every part of a monthly bill has a partner in the design.',
      columns: ['On a monthly bill', 'In the pattern', 'In the menu upload'],
      rows: [
        ['The steps every bill goes through', 'The **template method**', '`importFile`'],
        ['Working out the amount: meter units or a ₹299 plan', 'An **abstract step**', '`parse`: CSV or JSON'],
        ['Finding the account, checking, sending', 'Shared steps', '`read`, `validate`, `save`'],
        ['An autopay reminder on some bills', 'A **hook**: optional, with a default', '`afterSave`, `stopOnInvalidRow`'],
        ['No bill goes out before the amount is known', 'The order is fixed (`final`)', 'No importer saves before it validates'],
      ],
    },
    {
      kind: 'text',
      text: '**Same steps, same order, one blank to fill in.**',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Template method', meaning: 'A base class method that runs an algorithm as a fixed list of steps. Here, `importFile`.' },
        { term: 'Abstract step', meaning: 'A step the base class declares but does not write. Every subclass must supply it. Here, `parse`.' },
        { term: 'Hook', meaning: 'An optional step with a default in the base class: often an empty method, or one that returns a default value. Subclasses override it only if they need to.' },
      ],
    },
    { kind: 'heading', text: 'The structure' },
    {
      kind: 'text',
      text: 'Here is the shape before the code. Watch the visibility signs: `+` marks the one public method, `#` the steps a subclass may fill in, and `-` the steps it cannot touch.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The base class owns the steps; subclasses fill in the blanks',
        width: 800,
        height: 460,
        nodes: [cImporter, cItem, cCsv, cJson],
        edges: [
          { id: 'base-item', from: 'base', to: 'item', relation: 'association', toLabel: '*', hidden: true },
          { id: 'csv-base', from: 'csv', to: 'base', relation: 'inherits', hidden: true },
          { id: 'json-base', from: 'json', to: 'base', relation: 'inherits', hidden: true },
        ],
        steps: [
          {
            title: 'The template method',
            caption: '`MenuImporter` is abstract: its name is in italics. Its one public method, `importFile`, is the template method, the fixed list of steps. In Java it is `final`, so no subclass can change their order.',
            focus: ['base'],
          },
          {
            title: 'Three kinds of step',
            caption: '`parse` is abstract (italic): subclasses must write it. `stopOnInvalidRow` and `afterSave` are hooks with defaults. `read`, `validate` and `save` are private: every importer runs exactly the same code.',
            focus: ['base'],
            inspect: [
              {
                label: 'Steps of importFile, in order',
                content: '1. read(file)            private, shared\n2. parse(text)           abstract: subclass writes it\n3. validate(item)        private, shared, once per dish\n   stopOnInvalidRow()    hook, default false\n4. save(valid)           private, shared\n   afterSave(valid)      hook, empty by default',
                language: 'text',
              },
            ],
          },
          {
            title: 'What it fills',
            caption: 'The importer adds dishes to a restaurant’s menu list, which it is given when it is created. The `*` means any number of dishes.',
            show: ['item', 'base-item'],
            focus: ['base', 'item'],
            activeEdges: ['base-item'],
          },
          {
            title: 'Lakshmi’s format',
            caption: '`CsvImporter` inherits everything and writes two methods: `parse` for CSV, and an override of the `afterSave` hook. The whole class is about CSV, and nothing else.',
            show: ['csv', 'csv-base'],
            focus: ['csv', 'base'],
            activeEdges: ['csv-base'],
          },
          {
            title: 'The biryani chain’s format',
            caption: '`JsonImporter` writes its own `parse` and overrides a different hook: `stopOnInvalidRow` returns true, so one bad dish cancels the whole upload.',
            show: ['json', 'json-base'],
            focus: ['json', 'base'],
            activeEdges: ['json-base'],
          },
          {
            title: 'A third format',
            caption: 'An XML importer would be one more subclass with one `parse` method. It would get reading, validation and saving for free, price check included, and it could not change their order.',
            focus: ['base', 'csv', 'json'],
            activeEdges: ['csv-base', 'json-base'],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**The base class owns the order. Subclasses only fill in the blanks.**',
    },
    { kind: 'heading', text: 'Building it, one piece at a time' },
    {
      kind: 'text',
      text: 'The base class comes first. Read `importFile` first: it is the list of steps.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'MenuImporter.java',
      caption: 'The steps, written once.',
      code: `import java.util.Optional;

public abstract class MenuImporter {
    private final List<MenuItem> menu;

    protected MenuImporter(List<MenuItem> menu) {
        this.menu = menu;
    }

    // The template method: the steps and their order are fixed here.
    public final int importFile(Path file) throws IOException {
        String text = read(file);
        List<MenuItem> items = parse(text);
        List<MenuItem> valid = new ArrayList<>();
        for (MenuItem item : items) {
            Optional<String> problem = validate(item);
            if (problem.isEmpty()) {
                valid.add(item);
            } else if (stopOnInvalidRow()) {
                System.out.println("Stopped at " + item.getCode() + ": " + problem.get() + ". Nothing saved.");
                return 0;
            } else {
                System.out.println("Skipped " + item.getCode() + ": " + problem.get());
            }
        }
        save(valid);
        afterSave(valid);
        return valid.size();
    }

    // Abstract step: every subclass must supply it.
    protected abstract List<MenuItem> parse(String text);

    // Hook: subclasses may override it. By default, invalid rows are skipped.
    protected boolean stopOnInvalidRow() {
        return false;
    }

    // Hook: does nothing unless a subclass overrides it.
    protected void afterSave(List<MenuItem> saved) {
    }

    private String read(Path file) throws IOException {
        return Files.readString(file);
    }

    private Optional<String> validate(MenuItem item) {
        if (item.getCode().isBlank()) {
            return Optional.of("code is blank");
        }
        if (item.getName().isBlank()) {
            return Optional.of("name is blank");
        }
        if (item.getPricePaise() < 0) {
            return Optional.of("price is negative");
        }
        return Optional.empty();
    }

    private void save(List<MenuItem> items) {
        menu.addAll(items);
        System.out.println("Saved " + items.size() + " dishes");
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'menuImporter.ts',
          code: `import * as fs from 'node:fs';

abstract class MenuImporter {
  private readonly menu: MenuItem[];

  protected constructor(menu: MenuItem[]) {
    this.menu = menu;
  }

  // The template method. TypeScript has no 'final': subclasses must not override it.
  importFile(file: string): number {
    const text = this.read(file);
    const items = this.parse(text);
    const valid: MenuItem[] = [];
    for (const item of items) {
      const problem = this.validate(item);
      if (problem === null) {
        valid.push(item);
      } else if (this.stopOnInvalidRow()) {
        console.log(\`Stopped at \${item.getCode()}: \${problem}. Nothing saved.\`);
        return 0;
      } else {
        console.log(\`Skipped \${item.getCode()}: \${problem}\`);
      }
    }
    this.save(valid);
    this.afterSave(valid);
    return valid.length;
  }

  // Abstract step: every subclass must supply it.
  protected abstract parse(text: string): MenuItem[];

  // Hook: subclasses may override it. By default, invalid rows are skipped.
  protected stopOnInvalidRow(): boolean {
    return false;
  }

  // Hook: does nothing unless a subclass overrides it.
  protected afterSave(saved: readonly MenuItem[]): void {
  }

  private read(file: string): string {
    return fs.readFileSync(file, 'utf8');
  }

  private validate(item: MenuItem): string | null {
    if (item.getCode().trim() === '') {
      return 'code is blank';
    }
    if (item.getName().trim() === '') {
      return 'name is blank';
    }
    if (item.getPricePaise() < 0) {
      return 'price is negative';
    }
    return null;
  }

  private save(items: readonly MenuItem[]): void {
    this.menu.push(...items);
    console.log(\`Saved \${items.length} dishes\`);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Each method’s visibility says what it is for. `importFile` is `public final`: your code calls it, and no subclass can override it. `parse` is `protected abstract`: subclasses must write it, and other code cannot call it (in Java, classes in the same package still can). The hooks are `protected` with a default body, so overriding them is optional. The shared steps are `private`, so no subclass can replace them.\n\n`validate` returns an `Optional<String>`: a box that holds a description of the problem, or is empty when the dish is fine. TypeScript uses `string | null`. TypeScript has no `final` for methods, so the comment states the rule and code review enforces it.',
    },
    {
      kind: 'text',
      text: 'Now Lakshmi’s format. `CsvImporter.parse` skips the header line and splits each line at the commas. Simplified: real CSV allows commas inside quoted cells, which a CSV library handles. It also fills in the empty `afterSave` hook to send the restaurant a report, here just a printed line.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'CsvImporter.java',
      caption: 'The CSV importer: only what is special about CSV.',
      code: `public class CsvImporter extends MenuImporter {
    public CsvImporter(List<MenuItem> menu) {
        super(menu);
    }

    @Override
    protected List<MenuItem> parse(String text) {
        List<String> lines = text.strip().lines().toList();
        List<MenuItem> items = new ArrayList<>();
        for (String line : lines.subList(1, lines.size())) { // skip the header line
            String[] cells = line.split(",");
            items.add(new MenuItem(cells[0].strip(), cells[1].strip(), Long.parseLong(cells[2].strip())));
        }
        return items;
    }

    @Override
    protected void afterSave(List<MenuItem> saved) {
        System.out.println("Sent the upload report to the restaurant");
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'csvImporter.ts',
          code: `class CsvImporter extends MenuImporter {
  constructor(menu: MenuItem[]) {
    super(menu);
  }

  protected parse(text: string): MenuItem[] {
    const lines = text.trim().split('\\n');
    const items: MenuItem[] = [];
    for (const line of lines.slice(1)) { // skip the header line
      const cells = line.split(',');
      items.push(new MenuItem(cells[0].trim(), cells[1].trim(), Number(cells[2].trim())));
    }
    return items;
  }

  protected afterSave(saved: readonly MenuItem[]): void {
    console.log('Sent the upload report to the restaurant');
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'That is the whole class. It never reads a file, checks a price or touches the menu list, so it cannot forget the price check.\n\nThe biryani chain sends **JSON Lines**: a common export format with one JSON object on each line. TypeScript parses each line with `JSON.parse`. Java’s standard library has no JSON parser, so the Java version reads only simple flat objects; real code would use a JSON library.\n\nThis importer also makes the `stopOnInvalidRow` hook return `true`. The chain wants all or nothing: it would rather keep yesterday’s menu than show half of today’s.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'JsonImporter.java',
      caption: 'The JSON importer: its own parse, and strict mode switched on.',
      code: `public class JsonImporter extends MenuImporter {
    public JsonImporter(List<MenuItem> menu) {
        super(menu);
    }

    @Override
    protected List<MenuItem> parse(String text) {
        // Simplified: reads only flat objects such as
        // {"code": "B-201", "name": "Veg Biryani", "pricePaise": 22000}
        List<MenuItem> items = new ArrayList<>();
        for (String line : text.strip().lines().toList()) {
            Map<String, String> fields = new HashMap<>();
            String body = line.strip().replace("{", "").replace("}", "").replace("\\"", "");
            for (String pair : body.split(",")) {
                String[] keyValue = pair.split(":", 2);
                fields.put(keyValue[0].strip(), keyValue[1].strip());
            }
            items.add(new MenuItem(fields.get("code"), fields.get("name"), Long.parseLong(fields.get("pricePaise"))));
        }
        return items;
    }

    @Override
    protected boolean stopOnInvalidRow() {
        return true;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'jsonImporter.ts',
          code: `class JsonImporter extends MenuImporter {
  constructor(menu: MenuItem[]) {
    super(menu);
  }

  protected parse(text: string): MenuItem[] {
    return text
      .trim()
      .split('\\n')
      .map((line) => JSON.parse(line) as { code: string; name: string; pricePaise: number })
      .map((data) => new MenuItem(data.code, data.name, data.pricePaise));
  }

  protected stopOnInvalidRow(): boolean {
    return true;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The same shape again: its own `parse`, one hook switched on, and the price check inherited.\n\nNow both uploads. The demo writes two small temporary files. Lakshmi’s file has a negative price for filter coffee. The chain’s file has a dish with no name.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'Uploading a CSV menu and a JSON Lines menu.',
      code: `Path csv = Files.createTempFile("menu", ".csv");
Files.writeString(csv, """
        code,name,pricePaise
        D-101,Masala Dosa,9000
        D-102,Filter Coffee,-4000
        D-103,Idli Vada,6000
        """);
List<MenuItem> dosaMenu = new ArrayList<>();
int fromCsv = new CsvImporter(dosaMenu).importFile(csv);

Path jsonl = Files.createTempFile("menu", ".jsonl");
Files.writeString(jsonl, """
        {"code": "B-201", "name": "Veg Biryani", "pricePaise": 22000}
        {"code": "B-202", "name": "", "pricePaise": 25000}
        """);
List<MenuItem> biryaniMenu = new ArrayList<>();
int fromJson = new JsonImporter(biryaniMenu).importFile(jsonl);

System.out.println(fromCsv + " dishes from CSV, " + fromJson + " from JSON");

// Skipped D-102: price is negative
// Saved 2 dishes
// Sent the upload report to the restaurant
// Stopped at B-202: name is blank. Nothing saved.
// 2 dishes from CSV, 0 from JSON`,
      alternatives: [
        {
          language: 'ts',
          code: `import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';

const csv = path.join(os.tmpdir(), 'menu.csv');
fs.writeFileSync(csv, \`code,name,pricePaise
D-101,Masala Dosa,9000
D-102,Filter Coffee,-4000
D-103,Idli Vada,6000
\`);
const dosaMenu: MenuItem[] = [];
const fromCsv = new CsvImporter(dosaMenu).importFile(csv);

const jsonl = path.join(os.tmpdir(), 'menu.jsonl');
fs.writeFileSync(jsonl, \`{"code": "B-201", "name": "Veg Biryani", "pricePaise": 22000}
{"code": "B-202", "name": "", "pricePaise": 25000}
\`);
const biryaniMenu: MenuItem[] = [];
const fromJson = new JsonImporter(biryaniMenu).importFile(jsonl);

console.log(\`\${fromCsv} dishes from CSV, \${fromJson} from JSON\`);

// Skipped D-102: price is negative
// Saved 2 dishes
// Sent the upload report to the restaurant
// Stopped at B-202: name is blank. Nothing saved.
// 2 dishes from CSV, 0 from JSON`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** The same `importFile` ran twice and behaved differently exactly where the subclasses asked it to. Lakshmi’s upload skipped the bad line, saved two dishes and sent a report through `afterSave`. The chain’s upload stopped at the nameless dish and saved nothing, because its hook said so. Friday’s bug cannot come back: every format runs the one price check.\n\nHere is Lakshmi’s upload again, call by call, then the chain’s.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Inside importFile: the base class calls the steps',
        width: 800,
        height: 430,
        nodes: [fCode, fTemplate, fRead, fParse, fValidate, fHook, fSave, fAfter],
        edges: [
          { id: 'c-t', from: 'code', to: 'tmpl' },
          { id: 't-read', from: 'tmpl', to: 'read' },
          { id: 't-parse', from: 'tmpl', to: 'parse' },
          { id: 't-validate', from: 'tmpl', to: 'validate' },
          { id: 't-hook', from: 'tmpl', to: 'hook' },
          { id: 't-save', from: 'tmpl', to: 'save' },
          { id: 't-after', from: 'tmpl', to: 'after' },
        ],
        steps: [
          {
            title: 'One call from outside',
            caption: 'Your code calls `importFile(csv)` on a `CsvImporter`. `CsvImporter` has no `importFile` of its own, so the one it inherits from `MenuImporter` runs.',
            focus: ['code', 'tmpl'],
            activeEdges: ['c-t'],
            packets: [{ path: ['code', 'tmpl'], label: 'importFile(csv)' }],
          },
          {
            title: 'Step 1: read',
            caption: 'The template calls its private `read` step, which returns Lakshmi’s whole file as one string.',
            focus: ['tmpl', 'read'],
            activeEdges: ['t-read'],
            packets: [
              { path: ['tmpl', 'read'], label: 'read(file)' },
              { path: ['read', 'tmpl'], label: '4 lines of text', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'text', content: 'code,name,pricePaise\nD-101,Masala Dosa,9000\nD-102,Filter Coffee,-4000\nD-103,Idli Vada,6000', language: 'text' }],
          },
          {
            title: 'Step 2: parse, written by the subclass',
            caption: 'The template calls `parse`, which `MenuImporter` declared abstract. The object is a `CsvImporter`, so `CsvImporter.parse` runs. The base class is calling code that a subclass wrote.',
            focus: ['tmpl', 'parse'],
            activeEdges: ['t-parse'],
            nodeState: { parse: { tone: 'busy', badge: 'subclass code' } },
            packets: [
              { path: ['tmpl', 'parse'], label: 'parse(text)' },
              { path: ['parse', 'tmpl'], label: '3 dishes', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'items (price in paise)', content: 'D-101  Masala Dosa     9000\nD-102  Filter Coffee  -4000\nD-103  Idli Vada      6000', language: 'text' }],
          },
          {
            title: 'Step 3: validate the first dish',
            caption: 'The loop starts. The shared `validate` step checks Masala Dosa with the same rules every format gets. It passes, so it goes on the list of valid dishes.',
            focus: ['tmpl', 'validate'],
            activeEdges: ['t-validate'],
            packets: [
              { path: ['tmpl', 'validate'], label: 'validate(D-101)' },
              { path: ['validate', 'tmpl'], label: 'ok', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'valid', content: '[D-101]', language: 'text' }],
          },
          {
            title: 'The second dish fails',
            caption: 'Next, Filter Coffee. Its price is negative, so `validate` returns a problem instead of an empty result.',
            focus: ['tmpl', 'validate'],
            activeEdges: ['t-validate'],
            packets: [
              { path: ['tmpl', 'validate'], label: 'validate(D-102)' },
              { path: ['validate', 'tmpl'], label: 'price is negative', tone: 'error', delay: 1 },
            ],
          },
          {
            title: 'The hook decides',
            caption: 'Right away, still inside the loop, the template asks the `stopOnInvalidRow` hook what to do. `CsvImporter` does not override it, so the default answers `false`: skip this dish and carry on.',
            focus: ['tmpl', 'hook'],
            activeEdges: ['t-hook'],
            packets: [
              { path: ['tmpl', 'hook'], label: 'stopOnInvalidRow()' },
              { path: ['hook', 'tmpl'], label: 'false', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Console', content: 'Skipped D-102: price is negative', language: 'text' }],
          },
          {
            title: 'The third dish passes',
            caption: 'Idli Vada passes the same checks. The loop is done, with two valid dishes.',
            focus: ['tmpl', 'validate'],
            activeEdges: ['t-validate'],
            packets: [
              { path: ['tmpl', 'validate'], label: 'validate(D-103)' },
              { path: ['validate', 'tmpl'], label: 'ok', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'valid', content: '[D-101, D-103]', language: 'text' }],
          },
          {
            title: 'Step 4: save',
            caption: 'The shared `save` step adds the two valid dishes to the dosa place’s menu.',
            focus: ['tmpl', 'save'],
            activeEdges: ['t-save'],
            packets: [{ path: ['tmpl', 'save'], label: 'save(2 dishes)', tone: 'data' }],
            inspect: [{ label: 'Console', content: 'Saved 2 dishes', language: 'text' }],
          },
          {
            title: 'The afterSave hook',
            caption: 'Last, the template calls the `afterSave` hook. Its default does nothing, but `CsvImporter` overrides it, so the report goes out.',
            focus: ['tmpl', 'after'],
            activeEdges: ['t-after'],
            nodeState: { after: { tone: 'busy', badge: 'subclass code' } },
            packets: [{ path: ['tmpl', 'after'], label: 'afterSave(…)' }],
            inspect: [{ label: 'Console', content: 'Sent the upload report to the restaurant', language: 'text' }],
          },
          {
            title: 'Back to your code',
            caption: '`importFile` returns 2. Your code made one call. The base class decided the order of every step and called the subclass only where it allowed.',
            focus: ['code', 'tmpl'],
            activeEdges: ['c-t'],
            packets: [{ path: ['tmpl', 'code'], label: '2', tone: 'response' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Now the biryani chain’s upload. The same template runs, and this time the hook gives a different answer.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The JSON upload: the hook says stop',
        width: 800,
        height: 430,
        nodes: [jCode, fTemplate, fRead, jParse, fValidate, jHook, jSave, jAfter],
        edges: [
          { id: 'c-t', from: 'code', to: 'tmpl' },
          { id: 't-read', from: 'tmpl', to: 'read' },
          { id: 't-parse', from: 'tmpl', to: 'parse' },
          { id: 't-validate', from: 'tmpl', to: 'validate' },
          { id: 't-hook', from: 'tmpl', to: 'hook' },
          { id: 't-save', from: 'tmpl', to: 'save', dashed: true },
          { id: 't-after', from: 'tmpl', to: 'after', dashed: true },
        ],
        steps: [
          {
            title: 'The same template, another subclass',
            caption: 'Your code calls `importFile(jsonl)` on a `JsonImporter`. It runs the very same inherited method that just handled Lakshmi’s file.',
            focus: ['code', 'tmpl'],
            activeEdges: ['c-t'],
            packets: [{ path: ['code', 'tmpl'], label: 'importFile(jsonl)' }],
          },
          {
            title: 'Step 1: read, as before',
            caption: 'The private `read` step returns the file as text: two JSON objects, one per line.',
            focus: ['tmpl', 'read'],
            activeEdges: ['t-read'],
            packets: [
              { path: ['tmpl', 'read'], label: 'read(file)' },
              { path: ['read', 'tmpl'], label: '2 lines of text', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'text', content: '{"code": "B-201", "name": "Veg Biryani", "pricePaise": 22000}\n{"code": "B-202", "name": "", "pricePaise": 25000}', language: 'text' }],
          },
          {
            title: 'Step 2: JsonImporter.parse',
            caption: 'This object is a `JsonImporter`, so its own `parse` runs and turns each line into a dish.',
            focus: ['tmpl', 'parse'],
            activeEdges: ['t-parse'],
            nodeState: { parse: { tone: 'busy', badge: 'subclass code' } },
            packets: [
              { path: ['tmpl', 'parse'], label: 'parse(text)' },
              { path: ['parse', 'tmpl'], label: '2 dishes', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'items (price in paise)', content: 'B-201  Veg Biryani  22000\nB-202  (no name)     25000', language: 'text' }],
          },
          {
            title: 'Veg Biryani passes',
            caption: 'The shared `validate` step checks the first dish with the same rules as before. It passes.',
            focus: ['tmpl', 'validate'],
            activeEdges: ['t-validate'],
            packets: [
              { path: ['tmpl', 'validate'], label: 'validate(B-201)' },
              { path: ['validate', 'tmpl'], label: 'ok', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'valid', content: '[B-201]', language: 'text' }],
          },
          {
            title: 'The second dish has no name',
            caption: 'B-202 has an empty name, so `validate` returns a problem.',
            focus: ['tmpl', 'validate'],
            activeEdges: ['t-validate'],
            packets: [
              { path: ['tmpl', 'validate'], label: 'validate(B-202)' },
              { path: ['validate', 'tmpl'], label: 'name is blank', tone: 'error', delay: 1 },
            ],
          },
          {
            title: 'This hook says stop',
            caption: 'The template asks `stopOnInvalidRow`, exactly as it did for Lakshmi. `JsonImporter` overrides it, and the answer is `true`.',
            focus: ['tmpl', 'hook'],
            activeEdges: ['t-hook'],
            nodeState: { hook: { tone: 'busy', badge: 'subclass code' } },
            packets: [
              { path: ['tmpl', 'hook'], label: 'stopOnInvalidRow()' },
              { path: ['hook', 'tmpl'], label: 'true', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Nothing saved',
            caption: 'The template prints why it stopped and returns 0. It never reaches `save` or `afterSave`, so even Veg Biryani, which passed, is not saved. Same steps, one different answer from a hook, and the upload is all or nothing.',
            focus: ['code', 'tmpl', 'save', 'after'],
            activeEdges: ['c-t'],
            nodeState: { save: { badge: 'not reached' }, after: { badge: 'not reached' } },
            packets: [{ path: ['tmpl', 'code'], label: '0', tone: 'response' }],
            inspect: [{ label: 'Console', content: 'Stopped at B-202: name is blank. Nothing saved.', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Look at the direction of the calls. Usually a subclass calls its parent through `super`. Here the parent calls the subclass, only at the points it chose. This is often called the **Hollywood principle**: "Don’t call us, we’ll call you."\n\n**The base class runs the show. Subclasses wait to be called.**',
    },
    {
      kind: 'think',
      question: 'Why is `importFile` final, and why are `read`, `validate` and `save` private rather than protected?',
      answer: 'Both choices protect the steps. If `importFile` could be overridden, a subclass could skip validation or save before validating. If `validate` were protected, a subclass could replace it with weaker rules, and the price check could quietly disappear again, as it did on Friday. Make protected only the steps that are meant to vary. Keep everything else private, and the template method final.',
    },
    { kind: 'heading', text: 'Hooks, used well' },
    {
      kind: 'text',
      text: 'Hooks let a subclass join in without seeing the whole algorithm. An **empty hook**, such as `afterSave`, adds work at a fixed point, like the autopay reminder. A **default-value hook**, such as `stopOnInvalidRow`, changes a decision inside the algorithm.\n\nKeep hooks few and well named. Each one is a promise to call it at that point, in that order, for as long as the class exists. Move or remove one, and every subclass that relied on it breaks.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'The costs of inheritance apply',
      text: 'Template Method is built on inheritance, so it brings the problems [Inheritance](lesson:inheritance) describes. Subclasses depend on base class details, such as when each hook is called, so a change to the base class can break subclasses it has never seen. A step that breaks its contract, such as a `parse` that writes to the database, breaks the [Liskov Substitution Principle](lesson:liskov-substitution).',
    },
    { kind: 'heading', text: 'Template Method or Strategy?' },
    {
      kind: 'text',
      text: 'There is another way to vary the parse step. A non-abstract `MenuImporter` could take the parser as an object: `new MenuImporter(menu, new CsvParser())`, where `CsvParser` implements a `MenuParser` interface. That is the [Strategy](lesson:strategy) pattern, which uses composition instead of inheritance.',
    },
    {
      kind: 'table',
      columns: ['', 'Template Method', 'Strategy'],
      rows: [
        ['How a step varies', 'A subclass overrides it', 'An object is passed in that implements it'],
        ['Built on', 'Inheritance', 'Composition'],
        ['When the choice is made', 'When you write the class: a `CsvImporter` is always CSV', 'When the program runs: the parser can be swapped'],
        ['Good fit', 'A fixed algorithm with one or two varying steps and shared state', 'Steps that vary independently, or must change at run time'],
        ['Risk', 'Deep class trees, and subclasses tied to base class details', 'More small objects to wire together'],
      ],
    },
    {
      kind: 'text',
      text: 'Suppose uploads needed two independent choices: the format, and where the dishes go (the live menu, or a draft the restaurant reviews first). Template Method would need a subclass per pair: CSV to live, CSV to draft, and so on. Strategy uses two separate objects. That is the class explosion from [Composition Over Inheritance](lesson:composition-over-inheritance).\n\n**Template Method fixes the choice when you write the class. Strategy lets you choose while the program runs.**',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Template Method in the JDK and Jakarta EE',
      text: '`java.io.InputStream` declares one abstract method, `read()`, which returns the next byte. Its documentation says the bulk method `read(b, off, len)` "simply calls the method `read()` repeatedly", so a subclass gets bulk reads by writing one step.\n\n`java.util.AbstractList` does the same for lists. Its documentation says that to implement an unmodifiable list, "the programmer needs only to extend this class and provide implementations for the `get(int)` and `size()` methods." Its iterator is built on top of them.\n\nIn Jakarta EE web apps, `HttpServlet.service` is the template method. Its documentation says there is "almost no reason to override the `service` method", which dispatches each request to `doGet`, `doPost` and the other handler methods that subclasses override.',
    },
    { kind: 'heading', text: 'When to use it, and when not' },
    {
      kind: 'table',
      columns: ['Use Template Method when', 'Avoid it when'],
      rows: [
        ['Several classes run the same algorithm and differ in a few steps', 'Most of the algorithm differs between variants: there is little to share'],
        ['The order of steps must be protected', 'Steps must change while the program runs: use Strategy'],
        ['You write a framework or base class that others extend at fixed points', 'Variations combine in many ways, which would multiply subclasses'],
      ],
    },
    { kind: 'heading', text: 'Related patterns' },
    {
      kind: 'list',
      items: [
        '**[Strategy](lesson:strategy)** varies a step through composition instead of inheritance, and can change it at run time.',
        '**[Factory Method](lesson:factory-method)** is a special case of Template Method: one step of an algorithm whose job is to create an object.',
        '**[State](lesson:state)** also uses a base class with default behavior that subclasses override, but to change behavior as an object’s state changes.',
      ],
    },
  ],
  takeaways: [
    'Template Method writes the steps of an algorithm once, in a base class method, like the fixed steps behind every monthly bill.',
    'Steps that vary are abstract or hooks. Steps that must not vary are private, and the template method is final.',
    'A hook is an optional step with a default: an empty method, or one that returns a default value.',
    'The base class calls the subclass, not the other way round: "Don’t call us, we’ll call you."',
    'It is built on inheritance. When a step must change at run time, or several choices combine, use Strategy instead.',
  ],
  explainIt:
    'Template Method puts the skeleton of an algorithm in a base class method and lets subclasses fill in particular steps, the way every monthly bill follows the same steps and only the amount calculation differs. For menu uploads, `MenuImporter.importFile` always reads, parses, validates and saves, in that order. Only parsing depends on the format, so it is abstract, and `CsvImporter` and `JsonImporter` each supply it. The shared steps are private and the template method is final, so nobody can reorder the steps or skip the price check. Hooks give subclasses small choices, such as stopping at the first bad dish. Because it relies on inheritance, I switch to Strategy when a step must change at run time or several choices combine.',
  references: [
    {
      title: 'Template Method',
      url: 'https://refactoring.guru/design-patterns/template-method',
      source: 'Refactoring.Guru',
      note: 'The pattern’s structure, the kinds of steps including hooks, and a comparison with Strategy.',
    },
    {
      title: 'Class InputStream (Java SE 21)',
      url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/io/InputStream.html',
      source: 'Oracle Java SE 21 API documentation',
      note: 'One abstract step, `read()`, and bulk methods built on top of it.',
    },
    {
      title: 'Class AbstractList (Java SE 21)',
      url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/AbstractList.html',
      source: 'Oracle Java SE 21 API documentation',
      note: 'A whole list implementation built on `get` and `size`, which subclasses supply.',
    },
    {
      title: 'Class HttpServlet',
      url: 'https://tomcat.apache.org/tomcat-11.0-doc/servletapi/jakarta/servlet/http/HttpServlet.html',
      source: 'Jakarta Servlet API documentation (Apache Tomcat 11)',
      note: 'The `service` method dispatching to `doGet`, `doPost` and the other handlers subclasses write.',
    },
    {
      title: 'JSON Lines',
      url: 'https://jsonlines.org/',
      source: 'jsonlines.org',
      note: 'The one-object-per-line format the JSON importer reads.',
    },
  ],
});
