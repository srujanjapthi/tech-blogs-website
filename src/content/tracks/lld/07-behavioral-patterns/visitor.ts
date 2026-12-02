import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: the class diagram, built up ---------- */

const ACCEPT = '+ accept(v: ExportVisitor): String';

const cElement: DiagramNode = {
  id: 'element',
  label: 'DocumentElement',
  kind: 'class',
  stereotype: 'interface',
  x: 400,
  y: 250,
  members: [ACCEPT],
  info: '**DocumentElement**: anything that can appear on a page. Its one method, `accept`, takes a visitor and passes the element itself to the right visit method.',
};

const cParagraph: DiagramNode = {
  id: 'paragraph',
  label: 'Paragraph',
  kind: 'class',
  x: 130,
  y: 420,
  members: ['- text: String', '---', ACCEPT],
  hidden: true,
  info: '**Paragraph** holds a piece of text. Its `accept` calls `visitor.visitParagraph(this)`.',
};

const cImage: DiagramNode = {
  id: 'image',
  label: 'Image',
  kind: 'class',
  x: 400,
  y: 420,
  members: ['- url: String', '- altText: String', '---', ACCEPT],
  hidden: true,
  info: '**Image** holds a picture’s address and its alternative text, the words shown or read aloud when the picture cannot be seen. Its `accept` calls `visitor.visitImage(this)`.',
};

const cTable: DiagramNode = {
  id: 'table',
  label: 'Table',
  kind: 'class',
  x: 670,
  y: 420,
  members: ['- headers: List<String>', '- rows: List<List<String>>', '---', ACCEPT],
  hidden: true,
  info: '**Table** holds a header row and data rows, like the price list on a menu. Its `accept` calls `visitor.visitTable(this)`.',
};

const cVisitor: DiagramNode = {
  id: 'visitor',
  label: 'ExportVisitor',
  kind: 'class',
  stereotype: 'interface',
  x: 400,
  y: 75,
  members: ['+ visitParagraph(p: Paragraph): String', '+ visitImage(i: Image): String', '+ visitTable(t: Table): String'],
  hidden: true,
  info: '**ExportVisitor**: one operation over every kind of element, like an inspector with one checklist per kind of shop. It names every concrete element type.',
};

const cHtml: DiagramNode = {
  id: 'html',
  label: 'HtmlExportVisitor',
  kind: 'class',
  x: 120,
  y: 230,
  members: ['- escape(s: String): String'],
  hidden: true,
  info: '**HtmlExportVisitor** implements all three visit methods and turns each element into HTML for a website. All HTML details, such as escaping `&` and `<`, live here and nowhere else.',
};

const cMarkdown: DiagramNode = {
  id: 'markdown',
  label: 'MarkdownExportVisitor',
  kind: 'class',
  x: 670,
  y: 230,
  members: ['- line(cells: List<String>): String'],
  hidden: true,
  info: '**MarkdownExportVisitor** implements all three visit methods and turns each element into Markdown, the plain-text format used by README files.',
};

/* ---------- Diagram 2: double dispatch, call by call ---------- */

const rCode: DiagramNode = {
  id: 'code',
  label: 'Your code',
  sublabel: 'the export loop',
  kind: 'generic',
  x: 110,
  y: 210,
  w: 150,
  info: 'The loop that exports the page. It sees every element only as a `DocumentElement`, the way the inspector’s list shows only addresses.',
};

const rParagraph: DiagramNode = {
  id: 'p',
  label: 'p: Paragraph',
  kind: 'object',
  x: 400,
  y: 110,
  w: 170,
  info: 'The first element of Lakshmi’s menu page: a `Paragraph` with the text "Masala dosa & filter coffee, served all day."',
};

const rImage: DiagramNode = {
  id: 'img',
  label: 'img: Image',
  kind: 'object',
  x: 400,
  y: 310,
  w: 170,
  info: 'The second element: an `Image`, a photo of a masala dosa.',
};

const rHtml: DiagramNode = {
  id: 'html',
  label: 'html: HtmlExportVisitor',
  kind: 'object',
  x: 655,
  y: 210,
  w: 230,
  info: 'The visitor. Your code holds it in a variable of type `ExportVisitor`, so the loop does not know it produces HTML.',
};

/* ---------- Diagram 3: overloads are chosen at compile time ---------- */

const oCode: DiagramNode = {
  id: 'code',
  label: 'Your code',
  sublabel: 'calls describe(…)',
  kind: 'generic',
  x: 120,
  y: 195,
  w: 160,
  info: 'The demo code. It calls `describer.describe(...)` with the same paragraph through two variables, then in a loop.',
};

const oPara: DiagramNode = {
  id: 'dpara',
  label: 'describe(Paragraph)',
  sublabel: 'returns "paragraph"',
  kind: 'generic',
  x: 570,
  y: 60,
  w: 240,
  info: 'The overload for a `Paragraph` argument. It runs only when the compiler sees an argument declared as `Paragraph`.',
};

const oImg: DiagramNode = {
  id: 'dimg',
  label: 'describe(Image)',
  sublabel: 'returns "image"',
  kind: 'generic',
  x: 570,
  y: 150,
  w: 240,
  info: 'The overload for an `Image` argument.',
};

const oTable: DiagramNode = {
  id: 'dtable',
  label: 'describe(Table)',
  sublabel: 'returns "table"',
  kind: 'generic',
  x: 570,
  y: 240,
  w: 240,
  info: 'The overload for a `Table` argument.',
};

const oAny: DiagramNode = {
  id: 'dany',
  label: 'describe(DocumentElement)',
  sublabel: 'returns "some element"',
  kind: 'generic',
  x: 570,
  y: 330,
  w: 240,
  info: 'The catch-all overload. The compiler picks it for any argument declared as `DocumentElement`, whatever the object really is.',
};

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Lakshmi runs a small dosa place in Chennai. She keeps its menu page in a notes app: a line about the food, a photo and a price table. Now she wants the menu on her website, as HTML. Another user wants Markdown. Next month someone asks for plain text to paste into WhatsApp, then a PDF to print.\n\nYou work on that notes app. Each page is a list of elements: paragraphs, images and tables. The obvious place for export code is the element classes themselves: a `toHtml` method on each, then `toMarkdown`, and so on.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Paragraph.java',
      caption: 'The problem: every export format adds a method to every element class.',
      code: `public class Paragraph {
    private final String text;

    public Paragraph(String text) {
        this.text = text;
    }

    public String toHtml() {
        return "<p>" + text.replace("&", "&amp;").replace("<", "&lt;") + "</p>";
    }

    public String toMarkdown() {
        return text;
    }

    // Next: toPlainText(), toPdf(), countWords(), checkSpelling() ...
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'paragraph.ts',
          code: `class Paragraph {
  private readonly text: string;

  constructor(text: string) {
    this.text = text;
  }

  toHtml(): string {
    return \`<p>\${this.text.replaceAll('&', '&amp;').replaceAll('<', '&lt;')}</p>\`;
  }

  toMarkdown(): string {
    return this.text;
  }

  // Next: toPlainText(), toPdf(), countWords(), checkSpelling() ...
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Look at the comment at the bottom. Every new request lands here, and in `Image`, and in `Table`:',
    },
    {
      kind: 'list',
      items: [
        '**Every new format edits every element class.** Three classes today means three edits per format. With ten element types, each new format touches ten files.',
        '**Elements fill up with unrelated details.** A paragraph should know its text. It should not know HTML escaping rules or PDF fonts.',
        '**One format is spread across many files.** To fix a bug in the HTML export, you open every element class.',
      ],
    },
    {
      kind: 'text',
      text: 'A second attempt moves each format into its own class, with a chain of `if (element instanceof Paragraph p) ... else if (element instanceof Image i) ...` checks. Now the HTML code lives in one place. But nothing tells you when a new element type is added and one exporter forgets it. The mistake shows up only at run time.\n\nThe **Visitor** pattern keeps each operation in its own class, like the second attempt, and makes the compiler check that every element type is handled. Its intent, in the words of Refactoring.Guru: "Visitor is a behavioral design pattern that lets you separate algorithms from the objects on which they operate."',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'An inspector on a street of shops',
      text: 'Joseph, an inspector from the city corporation, has a list of addresses on one street. The list does not say what kind of shop each one is. At No. 4 the owner says, “This is a restaurant, here is the kitchen,” and Joseph picks his restaurant checklist. At No. 6, a medical shop, he checks expiry dates. At No. 9, a kirana store, he checks the weighing scale.\n\nNext month a fire safety officer walks the same street with her own checklists. No shop changes for her. But when a bakery opens, every inspector needs a new bakery checklist.',
    },
    {
      kind: 'table',
      caption: 'The street of shops, part by part.',
      columns: ['On the street', 'In the pattern', 'In the notes app'],
      rows: [
        ['Restaurant, medical shop, kirana store', '**Elements**: a fixed set of kinds', '`Paragraph`, `Image`, `Table`'],
        ['Joseph, one checklist per kind of shop', 'A **visitor**: one visit method per element type', '`HtmlExportVisitor`'],
        ['The list of addresses', 'Code that sees only the shared interface', '`List<DocumentElement>`'],
        ['“This is a restaurant, here is the kitchen”', '**accept**: the element names its own kind and passes itself', '`visitor.visitParagraph(this)`'],
        ['The fire safety officer', 'A new operation: a new visitor', '`MarkdownExportVisitor`'],
        ['A bakery opens', 'A new element type: every visitor changes', '`CodeBlock` needs `visitCodeBlock`'],
      ],
    },
    {
      kind: 'text',
      text: '**The shop says what it is. The inspector knows what to do with it.**',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Visitor', meaning: 'An object that carries one operation, such as “export as HTML”, with one method for each kind of element.' },
        { term: 'Element', meaning: 'One of the classes the visitor works on. Here, `Paragraph`, `Image` and `Table`.' },
        { term: 'accept', meaning: 'The method every element has. It takes a visitor and calls the visit method meant for its own class.' },
        { term: 'Single dispatch', meaning: 'Choosing which method runs from the run-time class of one object: the object the method is called on. Java and TypeScript do this.' },
        { term: 'Double dispatch', meaning: 'Choosing which code runs from the run-time classes of two objects. Visitor builds it from two single dispatches in a row.' },
      ],
    },
    { kind: 'heading', text: 'The structure' },
    {
      kind: 'text',
      text: 'The pattern has two families of classes that point at each other: elements and visitors.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Visitor: elements accept, visitors do the work',
        width: 800,
        height: 500,
        nodes: [cElement, cParagraph, cImage, cTable, cVisitor, cHtml, cMarkdown],
        edges: [
          { id: 'p-el', from: 'paragraph', to: 'element', relation: 'implements', hidden: true },
          { id: 'i-el', from: 'image', to: 'element', relation: 'implements', hidden: true },
          { id: 't-el', from: 'table', to: 'element', relation: 'implements', hidden: true },
          { id: 'el-v', from: 'element', to: 'visitor', relation: 'dependency', hidden: true },
          { id: 'h-v', from: 'html', to: 'visitor', relation: 'implements', hidden: true },
          { id: 'm-v', from: 'markdown', to: 'visitor', relation: 'implements', hidden: true },
        ],
        steps: [
          {
            title: 'The element interface',
            caption: '`DocumentElement` has a single method, `accept`. It takes a visitor and returns the visitor’s result, here a `String`.',
            focus: ['element'],
          },
          {
            title: 'Three kinds of element',
            caption: '`Paragraph`, `Image` and `Table` implement it. They are the shops on the street. They hold data and nothing else, apart from a three-line `accept` method each.',
            show: ['paragraph', 'image', 'table', 'p-el', 'i-el', 't-el'],
            focus: ['element', 'paragraph', 'image', 'table'],
            activeEdges: ['p-el', 'i-el', 't-el'],
          },
          {
            title: 'The visitor interface',
            caption: '`ExportVisitor` has one visit method per element class: `visitParagraph`, `visitImage` and `visitTable`. Each takes the concrete class, so inside it the element’s data is fully visible. The visitor interface names every element class.',
            show: ['visitor'],
            focus: ['visitor'],
          },
          {
            title: 'accept takes a visitor',
            caption: 'The dashed arrow shows that `DocumentElement` uses `ExportVisitor` as a parameter type. The elements depend only on the visitor interface, never on a concrete visitor.',
            show: ['el-v'],
            focus: ['element', 'visitor'],
            activeEdges: ['el-v'],
          },
          {
            title: 'One operation: HTML',
            caption: '`HtmlExportVisitor` implements all three visit methods. Everything about HTML lives in this one class, including its private helper for escaping special characters.',
            show: ['html', 'h-v'],
            focus: ['html', 'visitor'],
            activeEdges: ['h-v'],
          },
          {
            title: 'Another operation: Markdown',
            caption: '`MarkdownExportVisitor` is a second, independent class with the same three methods: a second inspector with her own checklists.',
            show: ['markdown', 'm-v'],
            focus: ['markdown', 'visitor'],
            activeEdges: ['m-v'],
          },
          {
            title: 'Adding an operation is cheap',
            caption: 'Plain text for WhatsApp is one new class that implements `ExportVisitor`. No element class changes.',
            focus: ['visitor', 'html', 'markdown'],
            activeEdges: ['h-v', 'm-v'],
            inspect: [
              {
                label: 'Adding PlainTextExportVisitor',
                content: 'new:      PlainTextExportVisitor\nchanged:  nothing',
                language: 'text',
              },
            ],
          },
          {
            title: 'Adding an element is expensive',
            caption: 'A new `CodeBlock` element needs a `visitCodeBlock` method on the interface, so every visitor must change. The compiler lists each one that is missing the method.',
            focus: ['visitor', 'html', 'markdown', 'element'],
            nodeState: { visitor: { tone: 'warn', badge: 'changes' } },
            inspect: [
              {
                label: 'Adding a CodeBlock element',
                content: 'new:      CodeBlock implements DocumentElement\nchanged:  ExportVisitor (+ visitCodeBlock)\n          HtmlExportVisitor\n          MarkdownExportVisitor\n          ...every other visitor',
                language: 'text',
              },
            ],
          },
        ],
      },
    },
    { kind: 'heading', text: 'The code' },
    {
      kind: 'text',
      text: 'Start with the element interface. Every element promises one thing: give it a visitor, and it returns the visitor’s result.\n\nThe two interfaces refer to each other: `accept` takes an `ExportVisitor`, and `ExportVisitor` names each element class. Java and TypeScript both allow that when the files are compiled together.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'DocumentElement.java',
      caption: 'The element side of the pattern: one method.',
      code: `public interface DocumentElement {
    String accept(ExportVisitor visitor);
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'documentElement.ts',
          code: `interface DocumentElement {
  accept(visitor: ExportVisitor): string;
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The visitor interface has one method per element class. Each takes the concrete class, not `DocumentElement`, so inside it the element’s data is fully visible.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'ExportVisitor.java',
      caption: 'The visitor side: one visit method per kind of element.',
      code: `public interface ExportVisitor {
    String visitParagraph(Paragraph paragraph);

    String visitImage(Image image);

    String visitTable(Table table);
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'exportVisitor.ts',
          code: `interface ExportVisitor {
  visitParagraph(paragraph: Paragraph): string;
  visitImage(image: Image): string;
  visitTable(table: Table): string;
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'These are the inspector’s three checklists.\n\nThe elements are Java **records**. A record is a short way to declare a class that just holds values: `record Paragraph(String text)` gets a private final field, a constructor and a read method `text()`. In TypeScript, a class with `readonly` fields plays the same role.\n\nThe paragraph comes first. Watch its `accept` method.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Paragraph.java',
      caption: 'A paragraph passes itself to visitParagraph.',
      code: `public record Paragraph(String text) implements DocumentElement {
    @Override
    public String accept(ExportVisitor visitor) {
        return visitor.visitParagraph(this);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'paragraph.ts',
          code: `class Paragraph implements DocumentElement {
  readonly text: string;

  constructor(text: string) {
    this.text = text;
  }

  accept(visitor: ExportVisitor): string {
    return visitor.visitParagraph(this);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'An image holds the picture’s address and its alternative text: the words shown or read aloud when the picture cannot be seen. Its `accept` calls a different visit method.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Image.java',
      caption: 'An image passes itself to visitImage.',
      code: `public record Image(String url, String altText) implements DocumentElement {
    @Override
    public String accept(ExportVisitor visitor) {
        return visitor.visitImage(this);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'image.ts',
          code: `class Image implements DocumentElement {
  readonly url: string;
  readonly altText: string;

  constructor(url: string, altText: string) {
    this.url = url;
    this.altText = altText;
  }

  accept(visitor: ExportVisitor): string {
    return visitor.visitImage(this);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'A table holds a header row and a list of data rows, each a list of cell texts.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Table.java',
      caption: 'A table passes itself to visitTable.',
      code: `import java.util.List;

public record Table(List<String> headers, List<List<String>> rows) implements DocumentElement {
    @Override
    public String accept(ExportVisitor visitor) {
        return visitor.visitTable(this);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'table.ts',
          code: `class Table implements DocumentElement {
  readonly headers: readonly string[];
  readonly rows: readonly (readonly string[])[];

  constructor(headers: readonly string[], rows: readonly (readonly string[])[]) {
    this.headers = headers;
    this.rows = rows;
  }

  accept(visitor: ExportVisitor): string {
    return visitor.visitTable(this);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Notice how little each `accept` does. It calls the one visit method meant for its own class and passes itself, `this`, like the shop owner saying “this is a restaurant, here is the kitchen”. That single line is the whole trick.\n\nThe first visitor exports HTML. It escapes the characters that have a special meaning in HTML, so the `&` in “Masala dosa & filter coffee” cannot break Lakshmi’s website.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'HtmlExportVisitor.java',
      caption: 'One operation, every element type, one class.',
      code: `public class HtmlExportVisitor implements ExportVisitor {
    @Override
    public String visitParagraph(Paragraph paragraph) {
        return "<p>" + escape(paragraph.text()) + "</p>";
    }

    @Override
    public String visitImage(Image image) {
        return "<img src=\\"" + escape(image.url()) + "\\" alt=\\"" + escape(image.altText()) + "\\">";
    }

    @Override
    public String visitTable(Table table) {
        StringBuilder html = new StringBuilder("<table>\\n");
        html.append(row("th", table.headers()));
        for (List<String> cells : table.rows()) {
            html.append(row("td", cells));
        }
        return html.append("</table>").toString();
    }

    private String row(String tag, List<String> cells) {
        StringBuilder html = new StringBuilder("<tr>");
        for (String cell : cells) {
            html.append("<").append(tag).append(">").append(escape(cell)).append("</").append(tag).append(">");
        }
        return html.append("</tr>\\n").toString();
    }

    private String escape(String s) {
        return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace("\\"", "&quot;");
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'htmlExportVisitor.ts',
          code: `class HtmlExportVisitor implements ExportVisitor {
  visitParagraph(paragraph: Paragraph): string {
    return \`<p>\${this.escape(paragraph.text)}</p>\`;
  }

  visitImage(image: Image): string {
    return \`<img src="\${this.escape(image.url)}" alt="\${this.escape(image.altText)}">\`;
  }

  visitTable(table: Table): string {
    let html = '<table>\\n' + this.row('th', table.headers);
    for (const cells of table.rows) {
      html += this.row('td', cells);
    }
    return html + '</table>';
  }

  private row(tag: string, cells: readonly string[]): string {
    const inner = cells.map((cell) => \`<\${tag}>\${this.escape(cell)}</\${tag}>\`).join('');
    return \`<tr>\${inner}</tr>\\n\`;
  }

  private escape(s: string): string {
    return s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Each visit method receives the concrete type, so it can call `image.altText()` directly, with no casts. The helpers `row` and `escape` are HTML details, so they live here.\n\nThe second visitor exports Markdown. It is completely independent of the first. (Simplified: a real Markdown exporter would also escape characters such as `|` inside table cells.)',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'MarkdownExportVisitor.java',
      caption: 'A second operation, written without touching any element.',
      code: `public class MarkdownExportVisitor implements ExportVisitor {
    @Override
    public String visitParagraph(Paragraph paragraph) {
        return paragraph.text();
    }

    @Override
    public String visitImage(Image image) {
        return "![" + image.altText() + "](" + image.url() + ")";
    }

    @Override
    public String visitTable(Table table) {
        StringBuilder md = new StringBuilder(line(table.headers())).append("\\n");
        md.append("|").append(" --- |".repeat(table.headers().size()));
        for (List<String> cells : table.rows()) {
            md.append("\\n").append(line(cells));
        }
        return md.toString();
    }

    private String line(List<String> cells) {
        return "| " + String.join(" | ", cells) + " |";
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'markdownExportVisitor.ts',
          code: `class MarkdownExportVisitor implements ExportVisitor {
  visitParagraph(paragraph: Paragraph): string {
    return paragraph.text;
  }

  visitImage(image: Image): string {
    return \`![\${image.altText}](\${image.url})\`;
  }

  visitTable(table: Table): string {
    let md = this.line(table.headers) + '\\n';
    md += '|' + ' --- |'.repeat(table.headers.length);
    for (const cells of table.rows) {
      md += '\\n' + this.line(cells);
    }
    return md;
  }

  private line(cells: readonly string[]): string {
    return \`| \${cells.join(' | ')} |\`;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'A small helper builds Lakshmi’s menu page: a paragraph, a photo and a price table.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'SampleDocument.java',
      caption: 'The page every example below exports.',
      code: `public final class SampleDocument {
    private SampleDocument() {
    }

    public static List<DocumentElement> create() {
        return List.of(
                new Paragraph("Masala dosa & filter coffee, served all day."),
                new Image("dosa.png", "Masala dosa"),
                new Table(List.of("Item", "Price"),
                        List.of(List.of("Masala dosa", "₹90"), List.of("Filter coffee", "₹30"))));
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'sampleDocument.ts',
          code: `class SampleDocument {
  static create(): DocumentElement[] {
    return [
      new Paragraph('Masala dosa & filter coffee, served all day.'),
      new Image('dosa.png', 'Masala dosa'),
      new Table(['Item', 'Price'], [['Masala dosa', '₹90'], ['Filter coffee', '₹30']]),
    ];
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Now export it twice. The loop is the same both times. Only the visitor changes.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'One page, two visitors.',
      code: `ExportVisitor html = new HtmlExportVisitor();
for (DocumentElement element : SampleDocument.create()) {
    System.out.println(element.accept(html));
}

ExportVisitor markdown = new MarkdownExportVisitor();
for (DocumentElement element : SampleDocument.create()) {
    System.out.println(element.accept(markdown));
}
// <p>Masala dosa &amp; filter coffee, served all day.</p>
// <img src="dosa.png" alt="Masala dosa">
// <table>
// <tr><th>Item</th><th>Price</th></tr>
// <tr><td>Masala dosa</td><td>₹90</td></tr>
// <tr><td>Filter coffee</td><td>₹30</td></tr>
// </table>
// Masala dosa & filter coffee, served all day.
// ![Masala dosa](dosa.png)
// | Item | Price |
// | --- | --- |
// | Masala dosa | ₹90 |
// | Filter coffee | ₹30 |`,
      alternatives: [
        {
          language: 'ts',
          code: `const html: ExportVisitor = new HtmlExportVisitor();
for (const element of SampleDocument.create()) {
  console.log(element.accept(html));
}

const markdown: ExportVisitor = new MarkdownExportVisitor();
for (const element of SampleDocument.create()) {
  console.log(element.accept(markdown));
}
// <p>Masala dosa &amp; filter coffee, served all day.</p>
// <img src="dosa.png" alt="Masala dosa">
// <table>
// <tr><th>Item</th><th>Price</th></tr>
// <tr><td>Masala dosa</td><td>₹90</td></tr>
// <tr><td>Filter coffee</td><td>₹30</td></tr>
// </table>
// Masala dosa & filter coffee, served all day.
// ![Masala dosa](dosa.png)
// | Item | Price |
// | --- | --- |
// | Masala dosa | ₹90 |
// | Filter coffee | ₹30 |`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** The two loops differ only in the visitor. The first printed HTML, with the `&` escaped as `&amp;`. The second printed Markdown. Neither loop asked what kind of element it held, and no element knows that HTML or Markdown exist.',
    },
    { kind: 'heading', text: 'Double dispatch, step by step' },
    {
      kind: 'text',
      text: 'This is the part that confuses almost everyone at first, so let’s go slowly.\n\nWhich code runs for `element.accept(html)`? It depends on two facts known only at run time: what kind of element this is, and what kind of visitor was passed. The loop knows neither. When a call runs, Java picks the method body from the run-time class of one object only: the object before the dot. That is single dispatch, and it answers only one of the two questions.\n\nSo Visitor asks them one at a time. The first call is made on the element, so it picks the element’s code. Inside it, the second call is made on the visitor, so it picks the visitor’s code. Here are the first two elements of the HTML export.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Two calls, two choices',
        width: 800,
        height: 380,
        nodes: [rCode, rParagraph, rImage, rHtml],
        edges: [
          { id: 'c-p', from: 'code', to: 'p' },
          { id: 'c-i', from: 'code', to: 'img' },
          { id: 'p-h', from: 'p', to: 'html' },
          { id: 'i-h', from: 'img', to: 'html' },
        ],
        steps: [
          {
            title: 'Two elements, one visitor',
            caption: 'The loop holds a list of `DocumentElement` and a variable `html` of type `ExportVisitor`. It knows the real class of none of them, like an inspector holding only addresses.',
            focus: ['code', 'p', 'img', 'html'],
            inspect: [
              {
                label: 'What the loop knows',
                content: 'element : DocumentElement   (really a Paragraph)\nhtml    : ExportVisitor     (really HtmlExportVisitor)',
                language: 'text',
              },
            ],
          },
          {
            title: 'First call: accept',
            caption: 'The loop calls `element.accept(html)`. Java looks at the real class of the element, `Paragraph`, and runs `Paragraph.accept`. That is the first dispatch: it settles which element.',
            focus: ['code', 'p'],
            activeEdges: ['c-p'],
            packets: [{ path: ['code', 'p'], label: 'accept(html)' }],
          },
          {
            title: 'Second call: visitParagraph',
            caption: 'Inside `Paragraph.accept`, the code is `visitor.visitParagraph(this)`. Java now looks at the real class of the visitor, `HtmlExportVisitor`, and runs its method. That is the second dispatch: it settles which visitor.',
            focus: ['p', 'html'],
            activeEdges: ['p-h'],
            packets: [{ path: ['p', 'html'], label: 'visitParagraph(p)' }],
          },
          {
            title: 'The visitor does the work',
            caption: 'The HTML visitor escapes the `&` and wraps the text in a `<p>` tag. It can read the paragraph’s text, because its parameter has the concrete type `Paragraph`.',
            focus: ['html'],
            nodeState: { html: { tone: 'busy', badge: 'building' } },
            inspect: [{ label: 'Result', content: '<p>Masala dosa &amp; filter coffee, served all day.</p>', language: 'text' }],
          },
          {
            title: 'The result returns to accept',
            caption: '`visitParagraph` returns the string to `Paragraph.accept`.',
            focus: ['p', 'html'],
            activeEdges: ['p-h'],
            packets: [{ path: ['html', 'p'], label: '"<p>Masala…"', tone: 'response' }],
          },
          {
            title: 'And on to the loop',
            caption: '`accept` returns the same string to the loop, which prints it. The loop never learned that the element was a paragraph.',
            focus: ['code', 'p'],
            activeEdges: ['c-p'],
            packets: [{ path: ['p', 'code'], label: '"<p>Masala…"', tone: 'response' }],
            inspect: [{ label: 'Console', content: '<p>Masala dosa &amp; filter coffee, served all day.</p>', language: 'text' }],
          },
          {
            title: 'Next element: the same call',
            caption: 'The loop runs the very same line, `element.accept(html)`. This time the real class is `Image`, so `Image.accept` runs.',
            focus: ['code', 'img'],
            activeEdges: ['c-i'],
            packets: [{ path: ['code', 'img'], label: 'accept(html)' }],
          },
          {
            title: 'A different visit method',
            caption: '`Image.accept` calls `visitor.visitImage(this)`. Same visitor object, different method, chosen by the element.',
            focus: ['img', 'html'],
            activeEdges: ['i-h'],
            packets: [{ path: ['img', 'html'], label: 'visitImage(img)' }],
          },
          {
            title: 'The image tag returns',
            caption: 'The visitor builds an `<img>` tag and returns it to `Image.accept`.',
            focus: ['img', 'html'],
            activeEdges: ['i-h'],
            packets: [{ path: ['html', 'img'], label: '"<img src=…"', tone: 'response' }],
          },
          {
            title: 'Printed',
            caption: '`accept` hands the string back to the loop, which prints it. Swap `html` for the Markdown visitor and the same two calls would reach the Markdown methods instead.',
            focus: ['code', 'img'],
            activeEdges: ['c-i'],
            packets: [{ path: ['img', 'code'], label: '"<img src=…"', tone: 'response' }],
            inspect: [{ label: 'Console', content: '<p>Masala dosa &amp; filter coffee, served all day.</p>\n<img src="dosa.png" alt="Masala dosa">', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'table',
      caption: 'Two calls, and the question each one settles.',
      columns: ['Call', 'Java looks at the run-time class of', 'So it runs'],
      rows: [
        ['`element.accept(html)`', 'The element: `Paragraph`', '`Paragraph.accept`'],
        ['`visitor.visitParagraph(this)`', 'The visitor: `HtmlExportVisitor`', '`HtmlExportVisitor.visitParagraph`'],
      ],
    },
    {
      kind: 'text',
      text: 'On the street, the first call is the shop answering “I am a restaurant”. The second is the shop handing its kitchen to whoever walked in, and that inspector opening his own restaurant checklist. **Two single dispatches in a row make one double dispatch: the code that runs depends on both the element and the visitor.**',
    },
    { kind: 'heading', text: 'Why not just overload?' },
    {
      kind: 'text',
      text: 'Java allows **overloading**: several methods with the same name and different parameter types. So why not one exporter class with a method per element type, and skip `accept`? Try it.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'ElementDescriber.java',
      caption: 'One overload per element type, plus one for any element.',
      code: `public class ElementDescriber {
    public String describe(Paragraph paragraph) {
        return "paragraph";
    }

    public String describe(Image image) {
        return "image";
    }

    public String describe(Table table) {
        return "table";
    }

    public String describe(DocumentElement element) {
        return "some element";
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'elementDescriber.ts',
          code: `class ElementDescriber {
  describe(paragraph: Paragraph): string;
  describe(image: Image): string;
  describe(table: Table): string;
  describe(element: DocumentElement): string;
  describe(element: DocumentElement): string {
    return 'some element';
  }
}`,
        },
      ],
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'The same paragraph object, seen through two variable types.',
      code: `ElementDescriber describer = new ElementDescriber();
Paragraph hours = new Paragraph("Open 7 am to 10 pm");
DocumentElement element = hours;

System.out.println(describer.describe(hours));   // paragraph
System.out.println(describer.describe(element)); // some element

for (DocumentElement e : SampleDocument.create()) {
    System.out.println(describer.describe(e));   // some element (3 times)
}`,
      alternatives: [
        {
          language: 'ts',
          code: `const describer = new ElementDescriber();
const hours = new Paragraph('Open 7 am to 10 pm');
const element: DocumentElement = hours;

console.log(describer.describe(hours)); // some element
console.log(describer.describe(element)); // some element

for (const e of SampleDocument.create()) {
  console.log(describer.describe(e)); // some element (3 times)
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** In Java, `describe(hours)` and `describe(element)` pass the very same object, yet they run different methods. The compiler chooses an overload from the *declared* type of the argument, while the program is being compiled. The Java Language Specification says so directly: "The descriptor (signature plus return type) of the most specific method is the one used at run time to perform the method dispatch." In the loop, `e` is declared as `DocumentElement`, so every call goes to the catch-all overload.\n\nTypeScript has no run-time overloads at all. Its overloads are only type signatures for one function body, so it prints "some element" every time.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Overloads are chosen from the declared type',
        width: 800,
        height: 390,
        nodes: [oCode, oPara, oImg, oTable, oAny],
        edges: [
          { id: 'o-para', from: 'code', to: 'dpara' },
          { id: 'o-img', from: 'code', to: 'dimg' },
          { id: 'o-table', from: 'code', to: 'dtable' },
          { id: 'o-any', from: 'code', to: 'dany' },
        ],
        steps: [
          {
            title: 'Four methods, one name',
            caption: '`ElementDescriber` has four `describe` overloads. For each call, the compiler picks one of them while it compiles your code, from the declared type of the argument.',
            focus: ['code', 'dpara', 'dimg', 'dtable', 'dany'],
            activeEdges: ['o-para', 'o-img', 'o-table', 'o-any'],
          },
          {
            title: 'Declared as Paragraph',
            caption: '`describe(hours)`: the variable `hours` is declared as `Paragraph`, so the compiler picks `describe(Paragraph)`.',
            focus: ['code', 'dpara'],
            activeEdges: ['o-para'],
            packets: [
              { path: ['code', 'dpara'], label: 'describe(hours)' },
              { path: ['dpara', 'code'], label: '"paragraph"', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Declared types', content: 'Paragraph       hours   = the paragraph\nDocumentElement element = the same object', language: 'text' }],
          },
          {
            title: 'The same object, another variable',
            caption: '`describe(element)` passes the very same paragraph. But `element` is declared as `DocumentElement`, so the compiler picks the catch-all. At run time, nothing checks the real class again.',
            focus: ['code', 'dany'],
            activeEdges: ['o-any'],
            nodeState: { dpara: { badge: 'not chosen' } },
            packets: [
              { path: ['code', 'dany'], label: 'describe(element)' },
              { path: ['dany', 'code'], label: '"some element"', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'The loop: always the catch-all',
            caption: 'In the loop over the page, `e` is declared as `DocumentElement`. A paragraph, an image and a table go in, and all three calls reach the catch-all.',
            focus: ['code', 'dany', 'dimg', 'dtable'],
            activeEdges: ['o-any'],
            nodeState: { dimg: { tone: 'warn', badge: 'never chosen' }, dtable: { tone: 'warn', badge: 'never chosen' } },
            packets: [
              { path: ['code', 'dany'], label: 'describe(e) ×3' },
              { path: ['dany', 'code'], label: '"some element"', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Console', content: 'paragraph\nsome element\nsome element\nsome element\nsome element', language: 'text' }],
          },
          {
            title: 'What accept adds',
            caption: 'The overload was fixed before the program ran, from what the compiler could see. Inside `Paragraph.accept`, `this` is declared as `Paragraph`, so the call to the visitor can name the exact method. That is the gap `accept` fills.',
            focus: ['code', 'dpara', 'dany'],
            activeEdges: ['o-para', 'o-any'],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'This is why `accept` exists. Inside `Paragraph.accept`, the declared type of `this` is `Paragraph`. The first dispatch turned “some element, kind unknown” into a place where the compiler knows the kind. The second call can then name the exact method. (Because of this, many Java examples name every visit method `visit` and rely on overloading inside `accept`. Separate names, as here, work the same way and also work in TypeScript.)\n\n**Overloads are picked by what the compiler sees. `accept` makes sure the compiler sees the real type.**',
    },
    { kind: 'heading', text: 'Easy to add operations, hard to add elements' },
    {
      kind: 'text',
      text: 'Here is the plain-text export for WhatsApp, from step 7 of the class diagram. It is one new class, and no element changes.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'PlainTextExportVisitor.java',
      caption: 'A third operation. The element classes are untouched.',
      code: `public class PlainTextExportVisitor implements ExportVisitor {
    @Override
    public String visitParagraph(Paragraph paragraph) {
        return paragraph.text();
    }

    @Override
    public String visitImage(Image image) {
        return "[Image: " + image.altText() + "]";
    }

    @Override
    public String visitTable(Table table) {
        StringBuilder text = new StringBuilder(String.join(", ", table.headers()));
        for (List<String> cells : table.rows()) {
            text.append("\\n").append(String.join(", ", cells));
        }
        return text.toString();
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'plainTextExportVisitor.ts',
          code: `class PlainTextExportVisitor implements ExportVisitor {
  visitParagraph(paragraph: Paragraph): string {
    return paragraph.text;
  }

  visitImage(image: Image): string {
    return \`[Image: \${image.altText}]\`;
  }

  visitTable(table: Table): string {
    return [table.headers, ...table.rows].map((cells) => cells.join(', ')).join('\\n');
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The other direction is the price you pay. Visitor makes the set of element types hard to change, because the visitor interface lists them all. A new bakery means a new checklist for every inspector. Programming language researchers call this trade-off the **expression problem**: one design makes new operations cheap, the other makes new types cheap.',
    },
    {
      kind: 'table',
      caption: 'Where each kind of change lands.',
      columns: ['Change', 'Methods on the elements', 'Visitor'],
      rows: [
        ['Add an operation (PDF export)', 'Edit every element class', 'Add one visitor class'],
        ['Add an element type (CodeBlock)', 'Add one class', 'Edit the visitor interface and every visitor'],
        ['Find all HTML code', 'Spread over every element class', 'One class'],
        ['Element data', 'Can stay private', 'Must be readable by visitors'],
      ],
    },
    {
      kind: 'think',
      question: 'You add a `CodeBlock` element and a `visitCodeBlock` method to `ExportVisitor`. A teammate’s `WordCountVisitor` lives in another module you never opened. What happens?',
      answer: 'That module stops compiling until someone adds `visitCodeBlock` to `WordCountVisitor`. That is good: the compiler finds every operation that does not handle the new element yet, instead of a user finding it at run time. It is also the cost of the pattern. If element types change often, or other teams own many visitors, Visitor is a poor fit.',
    },
    { kind: 'heading', text: 'The modern Java alternative: sealed types and a switch' },
    {
      kind: 'text',
      text: 'Since Java 21, the language itself can pick the code for each element type, without `accept`. Three features work together:',
    },
    {
      kind: 'list',
      items: [
        '**Sealed interfaces** (Java 17, JEP 409). `sealed interface DocumentElement permits Paragraph, Image, Table` means those three are the only classes allowed to implement it.',
        '**Records** (Java 16, JEP 395), as used above, for the element data.',
        '**Pattern matching for switch** (Java 21, JEP 441). A `switch` can test the type of an object, as in `case Paragraph paragraph ->`. **Record patterns** (Java 21, JEP 440) can also take a record apart in the same line: `case Image(String url, String altText) ->`.',
      ],
    },
    {
      kind: 'text',
      text: 'A sealed interface and its few permitted records are often declared together in Java, so they share one block below. The elements no longer have an `accept` method.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'DocumentElement.java',
      caption: 'A closed set of element types. Only these three can implement DocumentElement.',
      code: `public sealed interface DocumentElement permits Paragraph, Image, Table {
}

record Paragraph(String text) implements DocumentElement {
}

record Image(String url, String altText) implements DocumentElement {
}

record Table(List<String> headers, List<List<String>> rows) implements DocumentElement {
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'documentElement.ts',
          code: `type DocumentElement = Paragraph | Image | Table;

interface Paragraph {
  readonly kind: 'paragraph';
  readonly text: string;
}

interface Image {
  readonly kind: 'image';
  readonly url: string;
  readonly altText: string;
}

interface Table {
  readonly kind: 'table';
  readonly headers: readonly string[];
  readonly rows: readonly (readonly string[])[];
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The Markdown export becomes a single `switch`. There is no `default` branch, and none is needed. The compiler knows the three permitted types, so it can prove the switch covers them all. Add a fourth type to `permits` and this switch stops compiling until it handles the new case: the same safety Visitor gave, with much less code.\n\nTypeScript gets the same check from a **discriminated union**: a union of object types that share a `kind` field with a different fixed value in each. Switching on `kind` narrows the type in each branch. In the `default` branch, assigning the element to a variable of type `never` fails to compile if any case was forgotten. The TypeScript Handbook calls this exhaustiveness checking.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'MarkdownExporter.java',
      caption: 'The whole operation in one switch. The compiler checks that every element type is handled.',
      code: `public class MarkdownExporter {
    public String toMarkdown(DocumentElement element) {
        return switch (element) {
            case Paragraph paragraph -> paragraph.text();
            case Image(String url, String altText) -> "![" + altText + "](" + url + ")";
            case Table table -> tableToMarkdown(table);
        };
    }

    private String tableToMarkdown(Table table) {
        StringBuilder md = new StringBuilder(line(table.headers())).append("\\n");
        md.append("|").append(" --- |".repeat(table.headers().size()));
        for (List<String> cells : table.rows()) {
            md.append("\\n").append(line(cells));
        }
        return md.toString();
    }

    private String line(List<String> cells) {
        return "| " + String.join(" | ", cells) + " |";
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'markdownExporter.ts',
          code: `class MarkdownExporter {
  toMarkdown(element: DocumentElement): string {
    switch (element.kind) {
      case 'paragraph':
        return element.text;
      case 'image':
        return \`![\${element.altText}](\${element.url})\`;
      case 'table':
        return this.tableToMarkdown(element);
      default: {
        const unhandled: never = element;
        throw new Error(\`unknown element: \${JSON.stringify(unhandled)}\`);
      }
    }
  }

  private tableToMarkdown(table: Table): string {
    let md = this.line(table.headers) + '\\n';
    md += '|' + ' --- |'.repeat(table.headers.length);
    for (const cells of table.rows) {
      md += '\\n' + this.line(cells);
    }
    return md;
  }

  private line(cells: readonly string[]): string {
    return \`| \${cells.join(' | ')} |\`;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'In TypeScript the elements are now plain objects, so the demo writes the menu page as object literals.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'Same page, same Markdown, no accept and no visitor interface.',
      code: `MarkdownExporter exporter = new MarkdownExporter();
for (DocumentElement element : SampleDocument.create()) {
    System.out.println(exporter.toMarkdown(element));
}
// Masala dosa & filter coffee, served all day.
// ![Masala dosa](dosa.png)
// | Item | Price |
// | --- | --- |
// | Masala dosa | ₹90 |
// | Filter coffee | ₹30 |`,
      alternatives: [
        {
          language: 'ts',
          code: `const page: DocumentElement[] = [
  { kind: 'paragraph', text: 'Masala dosa & filter coffee, served all day.' },
  { kind: 'image', url: 'dosa.png', altText: 'Masala dosa' },
  { kind: 'table', headers: ['Item', 'Price'], rows: [['Masala dosa', '₹90'], ['Filter coffee', '₹30']] },
];
const exporter = new MarkdownExporter();
for (const element of page) {
  console.log(exporter.toMarkdown(element));
}
// Masala dosa & filter coffee, served all day.
// ![Masala dosa](dosa.png)
// | Item | Price |
// | --- | --- |
// | Masala dosa | ₹90 |
// | Filter coffee | ₹30 |`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** The output matches the Markdown visitor line for line, with no `accept` and no visitor interface. The `switch` picked each branch from the element’s real type.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Leave out the default branch',
      text: 'The check works only while the switch has no catch-all branch. JEP 441 warns: "A match-all clause risks sweeping exhaustiveness errors under the rug." With a `default`, a new element type would quietly fall into it.',
    },
    {
      kind: 'table',
      caption: 'Classic Visitor or a sealed switch?',
      columns: ['', 'Classic Visitor', 'Sealed interface + switch'],
      rows: [
        ['Extra code in elements', 'An `accept` method in each', 'None'],
        ['New operation', 'A new visitor class', 'A new method with a switch'],
        ['New element type', 'Compiler flags every visitor', 'Compiler flags every switch without `default`'],
        ['Needs', 'Any Java version, any OO language', 'Java 21 (TypeScript: discriminated unions)'],
        ['Element hierarchy', 'Can be open to new subclasses', 'Must be sealed, so you must own it'],
      ],
    },
    {
      kind: 'text',
      text: 'For new Java 21 code where you own the element types, the sealed switch is usually the simpler choice. Classic Visitor still matters: it works in any language and any Java version, and you will meet it in compilers, code analysis tools and older libraries.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'In the JDK',
      text: 'The Java compiler API has `javax.lang.model.element.ElementVisitor`. Its documentation calls it "A visitor of program elements, in the style of the visitor design pattern." Elements such as classes, methods and fields each have an `accept` method, and "the visitXyz method most applicable to that element is invoked." Annotation processors, which run inside the Java compiler, can use it to inspect the classes being compiled.\n\n`java.nio.file.FileVisitor` borrows the name in a lighter form. It is "A visitor of files" that you pass to `Files.walkFileTree`, which calls `visitFile`, `preVisitDirectory` and `postVisitDirectory` as it walks a folder tree. There is no `accept` there, just callbacks.',
    },
    { kind: 'heading', text: 'When to use it, and when not' },
    {
      kind: 'list',
      items: [
        '**Use it** when a fixed set of element types needs many unrelated operations: exporting, printing, checking, counting. Syntax trees in compilers are the classic case.',
        '**Use it** to keep the elements free of format and tool details, with each operation in one class.',
        '**Avoid it** when element types change often. Every new type changes every visitor.',
        '**Avoid it** when there are only one or two operations. A plain method on each element, called through [Polymorphism](lesson:polymorphism), is simpler.',
        '**Prefer a sealed switch** in Java 21 code where you own the hierarchy.',
      ],
    },
    {
      kind: 'text',
      text: '**Related patterns.** Visitor often runs over a [Composite](lesson:composite) tree: a group’s `accept` passes the visitor on to each child. An [Iterator](lesson:iterator) can walk the structure while a visitor does the work at each element. [Interpreter](lesson:interpreter), the next lesson, builds syntax trees that visitors can print or check.',
    },
  ],
  takeaways: [
    'Visitor moves an operation out of a set of element classes into one visitor class, with one visit method per element type: one checklist per kind of shop.',
    'Each element’s `accept(visitor)` calls `visitor.visitX(this)`. Two calls give **double dispatch**: the code that runs depends on both the element’s and the visitor’s real class.',
    'Overloading cannot do this in Java, because overloads are chosen at compile time from declared types.',
    'New operations are cheap; new element types are expensive, since every visitor must change.',
    'In Java 21, a sealed interface with records and an exhaustive pattern-matching switch gives the same compile-time safety with less code.',
  ],
  explainIt:
    'Visitor separates an operation from the classes it works on. In a notes app with `Paragraph`, `Image` and `Table`, each element has `accept(ExportVisitor v)` that calls `v.visitParagraph(this)` or the matching method. HTML and Markdown export then live in separate visitor classes, and adding a format is one new class. It works through double dispatch: `accept` picks the element’s code by its run-time class, and the call back picks the visitor’s method by its run-time class. Plain overloading would not work, because Java picks overloads at compile time from declared types. The cost is that adding an element type changes every visitor. In Java 21, if I own the hierarchy, I would use a sealed interface with records and a pattern-matching switch, which gives the same compiler check without `accept`.',
  references: [
    {
      title: 'Visitor',
      url: 'https://refactoring.guru/design-patterns/visitor',
      source: 'Refactoring.Guru',
      note: 'The pattern with diagrams, a clear section on double dispatch, and its pros and cons.',
    },
    {
      title: 'JEP 441: Pattern Matching for switch',
      url: 'https://openjdk.org/jeps/441',
      source: 'OpenJDK',
      note: 'The Java 21 feature behind the modern alternative, including how sealed types make a switch exhaustive.',
    },
    {
      title: 'Interface ElementVisitor',
      url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.compiler/javax/lang/model/element/ElementVisitor.html',
      source: 'Java SE 21 API documentation (Oracle)',
      note: 'A real visitor in the JDK, with generic return and parameter types.',
    },
    {
      title: 'Narrowing',
      url: 'https://www.typescriptlang.org/docs/handbook/2/narrowing.html',
      source: 'TypeScript Handbook',
      note: 'Discriminated unions and exhaustiveness checking with `never`, the TypeScript version of the sealed switch.',
    },
    {
      title: 'Chapter 15. Expressions (15.12.2. Compile-Time Step 2: Determine Method Signature)',
      url: 'https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.12.2',
      source: 'The Java Language Specification, Java SE 21',
      note: 'The exact rules for choosing an overload at compile time. Dense, for reference.',
    },
  ],
});
