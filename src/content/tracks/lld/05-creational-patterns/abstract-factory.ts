import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 0: the first version mixes families ---------- */

const bCode: DiagramNode = {
  id: 'code',
  label: 'Your code',
  kind: 'generic',
  x: 100,
  y: 200,
  info: 'The startup code. Priya’s phone is in dark mode, so it creates the screen with `darkMode = true`.',
};

const bScreen: DiagramNode = {
  id: 'screen',
  label: 'screen: CheckoutScreen',
  kind: 'object',
  x: 335,
  y: 200,
  w: 220,
  info: 'The first `CheckoutScreen`. It holds a `darkMode` flag, and every widget line chooses its own class.',
};

const bDoor: DiagramNode = {
  id: 'door',
  label: 'door: DarkCheckbox',
  kind: 'object',
  x: 640,
  y: 85,
  w: 200,
  hidden: true,
  info: 'The checkbox line checked `darkMode`, so this one is dark.',
};

const bPay: DiagramNode = {
  id: 'pay',
  label: 'pay: LightButton',
  kind: 'object',
  x: 640,
  y: 315,
  w: 200,
  hidden: true,
  info: 'The button line never checked `darkMode`. A `LightButton` is a perfectly valid `Button`, so the compiler said nothing.',
};

/* ---------- Diagram 1: families and factories ---------- */

const RENDER = '+ render(): String';

const cButton: DiagramNode = {
  id: 'button',
  label: 'Button',
  kind: 'class',
  stereotype: 'interface',
  x: 150,
  y: 70,
  members: [RENDER],
  info: 'An **abstract product**: what every button can do, whatever its theme. In the thali picture, it is “the dal”, before anyone says which dal.',
};

const cCheckbox: DiagramNode = {
  id: 'checkbox',
  label: 'Checkbox',
  kind: 'class',
  stereotype: 'interface',
  x: 400,
  y: 70,
  members: [RENDER],
  info: 'A second **abstract product**: what every checkbox can do.',
};

const cFactory: DiagramNode = {
  id: 'factory',
  label: 'ThemeFactory',
  kind: 'class',
  stereotype: 'interface',
  x: 640,
  y: 70,
  hidden: true,
  members: ['+ createButton(label: String): Button', '+ createCheckbox(label: String): Checkbox'],
  info: 'The **abstract factory**: one creation method per kind of product. Its return types are the product interfaces, never concrete classes.',
};

const cLightButton: DiagramNode = {
  id: 'lightButton',
  label: 'LightButton',
  kind: 'class',
  x: 90,
  y: 215,
  hidden: true,
  members: [],
  info: 'A **concrete product** of the light family: a button drawn in black on white. The box shows only its name; inside, it implements `render`.',
};

const cLightCheckbox: DiagramNode = {
  id: 'lightCheckbox',
  label: 'LightCheckbox',
  kind: 'class',
  x: 340,
  y: 215,
  hidden: true,
  members: [],
  info: 'The light family’s checkbox, drawn to match `LightButton`.',
};

const cLightFactory: DiagramNode = {
  id: 'lightFactory',
  label: 'LightThemeFactory',
  kind: 'class',
  x: 580,
  y: 215,
  hidden: true,
  members: [],
  info: 'A **concrete factory**, like one thali counter. Its two methods return a `LightButton` and a `LightCheckbox`, and nothing from any other family.',
};

const cDarkButton: DiagramNode = {
  id: 'darkButton',
  label: 'DarkButton',
  kind: 'class',
  x: 210,
  y: 335,
  hidden: true,
  members: [],
  info: 'A **concrete product** of the dark family: a button drawn in white on charcoal.',
};

const cDarkCheckbox: DiagramNode = {
  id: 'darkCheckbox',
  label: 'DarkCheckbox',
  kind: 'class',
  x: 460,
  y: 335,
  hidden: true,
  members: [],
  info: 'The dark family’s checkbox, drawn to match `DarkButton`.',
};

const cDarkFactory: DiagramNode = {
  id: 'darkFactory',
  label: 'DarkThemeFactory',
  kind: 'class',
  x: 700,
  y: 335,
  hidden: true,
  members: [],
  info: 'The second **concrete factory**, the other counter. It creates only dark products.',
};

const cScreen: DiagramNode = {
  id: 'screen',
  label: 'CheckoutScreen',
  kind: 'class',
  x: 150,
  y: 455,
  hidden: true,
  members: ['- factory: ThemeFactory', '---', '+ render(): void'],
  info: 'The **client**. It holds a `ThemeFactory` and asks it for widgets. It never names a light or dark class.',
};

/* ---------- Diagram 2: one screen at run time ---------- */

const rCode: DiagramNode = {
  id: 'code',
  label: 'Your code',
  kind: 'generic',
  x: 100,
  y: 200,
  info: 'The startup code. It reads the user’s theme setting, picks one concrete factory, and hands it to the screen.',
};

const rScreen: DiagramNode = {
  id: 'screen',
  label: 'screen: CheckoutScreen',
  kind: 'object',
  x: 335,
  y: 200,
  w: 220,
  info: 'Priya’s checkout screen. Its `factory` field has the type `ThemeFactory`, so it does not know which theme it is drawing.',
};

const rFactory: DiagramNode = {
  id: 'factory',
  label: 'factory: DarkThemeFactory',
  kind: 'object',
  x: 640,
  y: 200,
  w: 240,
  hidden: true,
  info: 'The dark theme’s factory. Every widget it makes belongs to the dark family.',
};

const rCheckbox: DiagramNode = {
  id: 'box',
  label: 'box: DarkCheckbox',
  kind: 'object',
  x: 640,
  y: 75,
  w: 190,
  hidden: true,
  info: 'A `DarkCheckbox` made by the factory. The screen holds it as a plain `Checkbox`.',
};

const rButton: DiagramNode = {
  id: 'pay',
  label: 'pay: DarkButton',
  kind: 'object',
  x: 640,
  y: 325,
  w: 190,
  hidden: true,
  info: 'A `DarkButton` made by the same factory, so it is guaranteed to match the checkbox.',
};

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'It is 11:30 pm, and Priya is hungry. Her phone switched to dark mode at sunset, and every app followed. She opens the food app, adds a paneer roll and goes to checkout. The screen is dark. The “Leave at door” checkbox is dark. And at the bottom, a bright white “Place order” button glares at her like a torch.\n\nOne widget from the wrong theme, and the whole screen looks broken. The rule here is not “pick the right class”. It is “pick classes that belong together”. Let’s see how that bug got in.',
    },
    { kind: 'heading', text: 'The first version: every widget chooses for itself' },
    {
      kind: 'text',
      text: 'Start with the widgets. Each one only returns a line of text describing how it looks, so you can see the result in a console. A real one would draw itself on the screen. A button first: one interface, then one class per theme.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Button.java',
      caption: 'What every button can do.',
      code: `public interface Button {
    String render();
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'button.ts',
          code: `interface Button {
  render(): string;
}`,
        },
      ],
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'LightButton.java',
      caption: 'The light theme’s button.',
      code: `public class LightButton implements Button {
    private final String label;

    public LightButton(String label) {
        this.label = label;
    }

    @Override
    public String render() {
        return "Button '" + label + "' (black on white)";
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'lightButton.ts',
          code: `class LightButton implements Button {
  private readonly label: string;

  constructor(label: string) {
    this.label = label;
  }

  render(): string {
    return \`Button '\${this.label}' (black on white)\`;
  }
}`,
        },
      ],
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'DarkButton.java',
      caption: 'The dark theme’s button.',
      code: `public class DarkButton implements Button {
    private final String label;

    public DarkButton(String label) {
        this.label = label;
    }

    @Override
    public String render() {
        return "Button '" + label + "' (white on charcoal)";
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'darkButton.ts',
          code: `class DarkButton implements Button {
  private readonly label: string;

  constructor(label: string) {
    this.label = label;
  }

  render(): string {
    return \`Button '\${this.label}' (white on charcoal)\`;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Notice that the two button classes differ only in their colors. Both are perfectly good `Button`s, and that will matter in a moment.\n\nCheckboxes follow the same shape: one interface and one class per theme.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Checkbox.java',
      caption: 'What every checkbox can do.',
      code: `public interface Checkbox {
    String render();
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'checkbox.ts',
          code: `interface Checkbox {
  render(): string;
}`,
        },
      ],
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'LightCheckbox.java',
      caption: 'The light theme’s checkbox.',
      code: `public class LightCheckbox implements Checkbox {
    private final String label;

    public LightCheckbox(String label) {
        this.label = label;
    }

    @Override
    public String render() {
        return "[ ] " + label + " (black on white)";
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'lightCheckbox.ts',
          code: `class LightCheckbox implements Checkbox {
  private readonly label: string;

  constructor(label: string) {
    this.label = label;
  }

  render(): string {
    return \`[ ] \${this.label} (black on white)\`;
  }
}`,
        },
      ],
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'DarkCheckbox.java',
      caption: 'The dark theme’s checkbox.',
      code: `public class DarkCheckbox implements Checkbox {
    private final String label;

    public DarkCheckbox(String label) {
        this.label = label;
    }

    @Override
    public String render() {
        return "[ ] " + label + " (white on charcoal)";
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'darkCheckbox.ts',
          code: `class DarkCheckbox implements Checkbox {
  private readonly label: string;

  constructor(label: string) {
    this.label = label;
  }

  render(): string {
    return \`[ ] \${this.label} (white on charcoal)\`;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Now the screen. The first `CheckoutScreen` takes a `darkMode` flag and picks each widget’s class itself. Look closely at the button line.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'CheckoutScreen.java',
      caption: 'The problem: every widget is a separate choice, and one choice is wrong.',
      code: `public class CheckoutScreen {
    private final boolean darkMode;

    public CheckoutScreen(boolean darkMode) {
        this.darkMode = darkMode;
    }

    public void render() {
        Checkbox door = darkMode
                ? new DarkCheckbox("Leave at door")
                : new LightCheckbox("Leave at door");
        Button pay = new LightButton("Place order"); // forgot dark mode
        System.out.println(door.render());
        System.out.println(pay.render());
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'checkoutScreen.ts',
          code: `class CheckoutScreen {
  private readonly darkMode: boolean;

  constructor(darkMode: boolean) {
    this.darkMode = darkMode;
  }

  render(): void {
    const door: Checkbox = this.darkMode
      ? new DarkCheckbox('Leave at door')
      : new LightCheckbox('Leave at door');
    const pay: Button = new LightButton('Place order'); // forgot dark mode
    console.log(door.render());
    console.log(pay.render());
  }
}`,
        },
      ],
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'A dark screen with a light button.',
      code: `new CheckoutScreen(true).render();
// [ ] Leave at door (white on charcoal)
// Button 'Place order' (black on white)`,
      alternatives: [
        {
          language: 'ts',
          code: `new CheckoutScreen(true).render();
// [ ] Leave at door (white on charcoal)
// Button 'Place order' (black on white)`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** The checkbox line checked `darkMode` and came out dark. The button line never checked it, so a light button landed on a dark screen: the torch on Priya’s phone. Both Java and TypeScript compiled this happily, because a `LightButton` is a valid `Button`. Here is that render, call by call.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Each widget chooses, and one chooses wrong',
        width: 800,
        height: 400,
        nodes: [bCode, bScreen, bDoor, bPay],
        edges: [
          { id: 'c-s', from: 'code', to: 'screen' },
          { id: 's-door', from: 'screen', to: 'door', hidden: true },
          { id: 's-pay', from: 'screen', to: 'pay', hidden: true },
        ],
        steps: [
          {
            title: 'A screen with a flag',
            caption: 'Priya’s phone is in dark mode, so your code creates the first `CheckoutScreen` with `darkMode = true`. Every widget line will make its own choice.',
            focus: ['code', 'screen'],
            activeEdges: ['c-s'],
            packets: [{ path: ['code', 'screen'], label: 'new(true)' }],
            inspect: [{ label: 'screen', content: 'darkMode = true', language: 'text' }],
          },
          {
            title: 'Draw yourself',
            caption: 'Priya taps Checkout, so your code calls `screen.render()`.',
            focus: ['code', 'screen'],
            activeEdges: ['c-s'],
            packets: [{ path: ['code', 'screen'], label: 'render()' }],
          },
          {
            title: 'The checkbox line checks the flag',
            caption: 'The first line asks `darkMode ? … : …` and picks the dark class: `new DarkCheckbox("Leave at door")`.',
            show: ['door', 's-door'],
            focus: ['screen', 'door'],
            activeEdges: ['s-door'],
            packets: [{ path: ['screen', 'door'], label: 'new DarkCheckbox()' }],
          },
          {
            title: 'The button line forgets',
            caption: 'The next line was written without the check: `new LightButton("Place order")`. It compiles, because a `LightButton` is a `Button`.',
            show: ['pay', 's-pay'],
            focus: ['screen', 'pay'],
            activeEdges: ['s-pay'],
            nodeState: { pay: { tone: 'warn', badge: 'wrong family' } },
            packets: [{ path: ['screen', 'pay'], label: 'new LightButton()' }],
            inspect: [{ label: 'CheckoutScreen.render()', content: 'Button pay = new LightButton("Place order");\n// forgot dark mode', language: 'java' }],
          },
          {
            title: 'The checkbox draws itself',
            caption: 'The screen calls `render()` on the checkbox. It comes back white on charcoal, as it should.',
            focus: ['screen', 'door'],
            activeEdges: ['s-door'],
            nodeState: { door: { tone: 'ok', badge: 'dark' } },
            packets: [
              { path: ['screen', 'door'], label: 'render()' },
              { path: ['door', 'screen'], label: 'white on charcoal', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'The button draws itself',
            caption: 'Then `render()` on the button. It comes back black on white: a bright button on a dark screen.',
            focus: ['screen', 'pay'],
            activeEdges: ['s-pay'],
            nodeState: { door: { tone: 'ok', badge: 'dark' }, pay: { tone: 'error', badge: 'light' } },
            packets: [
              { path: ['screen', 'pay'], label: 'render()' },
              { path: ['pay', 'screen'], label: 'black on white', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'The torch',
            caption: '`render()` returns, and Priya sees the glare. Each widget made its own choice, and one forgotten check mixed the families. Nothing in the code could catch it.',
            focus: ['code', 'screen', 'door', 'pay'],
            activeEdges: ['c-s'],
            nodeState: { door: { tone: 'ok', badge: 'dark' }, pay: { tone: 'error', badge: 'light' } },
            packets: [{ path: ['screen', 'code'], label: 'returns', tone: 'response' }],
            inspect: [{ label: 'Console', content: "[ ] Leave at door (white on charcoal)\nButton 'Place order' (black on white)", language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'list',
      items: [
        '**Nothing enforces “matching”.** Each widget is chosen on its own line, so one forgotten check mixes the families. The compiler cannot help.',
        '**The check repeats everywhere.** Every screen repeats `darkMode ? … : …` for every widget. Forty screens with five widgets each means two hundred chances to get it wrong.',
        '**A third theme touches everything.** A high-contrast theme for people with low vision turns every two-way choice into a three-way one, in every screen.',
      ],
    },
    {
      kind: 'text',
      text: '**When every widget makes its own choice, sooner or later one of them chooses wrong.**',
    },
    { kind: 'heading', text: 'Make the family one choice' },
    {
      kind: 'text',
      text: 'What if the screen never chose a class at all? The app would make one choice at startup, “dark”, and hand the screen an object that can only make dark widgets. The screen would ask it for a checkbox and a button, and both would match, because one maker made both.\n\nThis idea has a name: the **Abstract Factory** pattern. The *Design Patterns* book (1994) states its intent as: "Provide an interface for creating families of related or dependent objects without specifying their concrete classes." Its own example is close to ours: a user interface toolkit that supports several look-and-feel standards. The book also gives the pattern a second name, "Kit".',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'One thali, one counter',
      text: 'A big restaurant serves two thalis, each from its own counter. The South Indian counter fills every katori with sambar, a vegetable poriyal and payasam. The Gujarati counter fills the same katoris with dal, a sabzi and shrikhand. You choose once, and you never get payasam next to Gujarati dal, because each counter cooks only its own menu.\n\nAdding a Punjabi thali is easy: one new counter. Adding raita to every thali is hard: every counter must learn a new dish.',
    },
    {
      kind: 'table',
      caption: 'Each part of the thali has a partner in the design.',
      columns: ['At the restaurant', 'In the pattern', 'In the app'],
      rows: [
        ['A counter that cooks one thali, chosen once', 'A **concrete factory**, picked at startup', '`DarkThemeFactory`, `LightThemeFactory`'],
        ['The rule “every thali has a dal, a vegetable and a sweet”', 'The **abstract factory**: one method per kind of product', '`ThemeFactory`'],
        ['The dal, the vegetable, the sweet', '**Abstract products**', '`Button`, `Checkbox`'],
        ['Sambar and payasam, or dal and shrikhand', '**Concrete products** of one family', '`DarkButton`, `DarkCheckbox`'],
        ['You eat without asking which counter cooked it', 'The **client** uses only interfaces', '`CheckoutScreen`'],
      ],
    },
    {
      kind: 'text',
      text: '**One choice picks the counter. The counter guarantees the match.**',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Product family', meaning: 'A set of related objects designed to be used together, such as the dark button and the dark checkbox.' },
        { term: 'Abstract product', meaning: 'An interface for one kind of product: `Button`, `Checkbox`.' },
        { term: 'Concrete product', meaning: 'One family’s version of a product: `DarkButton`, `LightCheckbox`.' },
        { term: 'Abstract factory', meaning: 'An interface with one creation method per kind of product: `ThemeFactory`.' },
        { term: 'Concrete factory', meaning: 'A class that implements the abstract factory for one family: `DarkThemeFactory` creates only dark products.' },
      ],
    },
    { kind: 'heading', text: 'The structure' },
    {
      kind: 'text',
      text: 'Here are the pieces, added one at a time.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Two families, two factories, one client',
        width: 800,
        height: 520,
        nodes: [cButton, cCheckbox, cFactory, cLightButton, cLightCheckbox, cLightFactory, cDarkButton, cDarkCheckbox, cDarkFactory, cScreen],
        groups: [
          { id: 'lightFamily', label: 'Light family', x: 15, y: 162, w: 660, h: 96, hidden: true },
          { id: 'darkFamily', label: 'Dark family', x: 135, y: 282, w: 655, h: 96, hidden: true },
        ],
        edges: [
          { id: 'lb-b', from: 'lightButton', to: 'button', relation: 'implements', hidden: true },
          { id: 'lc-c', from: 'lightCheckbox', to: 'checkbox', relation: 'implements', hidden: true },
          { id: 'db-b', from: 'darkButton', to: 'button', relation: 'implements', hidden: true },
          { id: 'dc-c', from: 'darkCheckbox', to: 'checkbox', relation: 'implements', hidden: true },
          { id: 'lf-f', from: 'lightFactory', to: 'factory', relation: 'implements', hidden: true },
          { id: 'df-f', from: 'darkFactory', to: 'factory', relation: 'implements', hidden: true },
          { id: 's-f', from: 'screen', to: 'factory', relation: 'association', hidden: true },
          { id: 's-b', from: 'screen', to: 'button', relation: 'dependency', hidden: true },
          { id: 's-c', from: 'screen', to: 'checkbox', relation: 'dependency', hidden: true },
        ],
        steps: [
          {
            title: 'Two kinds of product',
            caption: '`Button` and `Checkbox` are the **abstract products**: interfaces that say what each kind of widget can do, with no theme in sight. They are the katoris, before any counter fills them.',
            focus: ['button', 'checkbox'],
          },
          {
            title: 'The light family',
            caption: '`LightButton` and `LightCheckbox` implement the two interfaces. They are designed to sit next to each other on a light screen. Their boxes show only their names.',
            show: ['lightFamily', 'lightButton', 'lightCheckbox', 'lb-b', 'lc-c'],
            focus: ['lightButton', 'lightCheckbox', 'button', 'checkbox'],
            activeEdges: ['lb-b', 'lc-c'],
          },
          {
            title: 'The dark family',
            caption: '`DarkButton` and `DarkCheckbox` implement the same interfaces in dark colors. A family is one version of *every* product, like one thali with a dish in every katori.',
            show: ['darkFamily', 'darkButton', 'darkCheckbox', 'db-b', 'dc-c'],
            focus: ['darkButton', 'darkCheckbox', 'button', 'checkbox'],
            activeEdges: ['db-b', 'dc-c'],
          },
          {
            title: 'The abstract factory',
            caption: '`ThemeFactory` has one creation method per kind of product. Each returns an interface type, so whoever calls it never learns the family.',
            show: ['factory'],
            focus: ['factory'],
          },
          {
            title: 'A factory for the light family',
            caption: '`LightThemeFactory` implements `ThemeFactory`. Its `createButton` returns a `LightButton` and its `createCheckbox` returns a `LightCheckbox`. It sits inside its family: it cannot make a dark widget.',
            show: ['lightFactory', 'lf-f'],
            focus: ['lightFactory', 'factory', 'lightButton', 'lightCheckbox'],
            activeEdges: ['lf-f'],
          },
          {
            title: 'A factory for the dark family',
            caption: '`DarkThemeFactory` does the same for dark widgets. Choosing a factory now chooses a whole family at once.',
            show: ['darkFactory', 'df-f'],
            focus: ['darkFactory', 'factory', 'darkButton', 'darkCheckbox'],
            activeEdges: ['df-f'],
          },
          {
            title: 'The client sees only interfaces',
            caption: 'Here is `CheckoutScreen`, with the concrete classes hidden from view, just as they are hidden from its code. It holds a `ThemeFactory` (solid arrow: a field) and uses `Button` and `Checkbox` (dashed arrows). Nothing else.',
            hide: ['lightFamily', 'darkFamily', 'lightButton', 'lightCheckbox', 'darkButton', 'darkCheckbox', 'lb-b', 'lc-c', 'db-b', 'dc-c'],
            show: ['screen', 's-f', 's-b', 's-c'],
            focus: ['screen', 'factory', 'button', 'checkbox'],
            activeEdges: ['s-f', 's-b', 's-c'],
          },
          {
            title: 'Why mixing is now impossible',
            caption: 'The screen gets every widget from one factory object, and each factory makes only its own family. A light button on a dark screen can no longer be written by accident inside the screen.',
            focus: ['screen', 'factory', 'lightFactory', 'darkFactory'],
            activeEdges: ['s-f', 'lf-f', 'df-f'],
            inspect: [{ label: 'Where each choice is made', content: 'which family?     once, at startup\nwhich classes?    inside the chosen factory\nCheckoutScreen    never decides either', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**The screen sees only interfaces. The family is decided by which factory it was handed.**',
    },
    { kind: 'heading', text: 'At run time' },
    {
      kind: 'text',
      text: 'Here is Priya’s checkout screen being drawn, call by call. The startup code picks one factory and gives it to the screen, and the screen asks that factory for each widget.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Drawing a dark checkout screen',
        width: 800,
        height: 400,
        nodes: [rCode, rScreen, rFactory, rCheckbox, rButton],
        edges: [
          { id: 'c-f', from: 'code', to: 'factory', curve: 110, hidden: true },
          { id: 'c-s', from: 'code', to: 'screen' },
          { id: 's-f', from: 'screen', to: 'factory' },
          { id: 'f-box', from: 'factory', to: 'box', hidden: true },
          { id: 'f-pay', from: 'factory', to: 'pay', hidden: true },
          { id: 's-box', from: 'screen', to: 'box', hidden: true },
          { id: 's-pay', from: 'screen', to: 'pay', hidden: true },
        ],
        steps: [
          {
            title: 'Pick the family',
            caption: 'Your code reads Priya’s setting, `dark`, and creates a `DarkThemeFactory`. This is the only line in the app that decides the theme.',
            show: ['factory', 'c-f'],
            focus: ['code', 'factory'],
            activeEdges: ['c-f'],
            packets: [{ path: ['code', 'factory'], label: 'new' }],
            inspect: [{ label: 'User settings', content: 'theme = dark', language: 'text' }],
          },
          {
            title: 'Give the screen its factory',
            caption: 'Your code creates the screen and passes the factory in. The screen stores it in a field of type `ThemeFactory`.',
            focus: ['code', 'screen'],
            activeEdges: ['c-s'],
            packets: [{ path: ['code', 'screen'], label: 'new(factory)' }],
            inspect: [{ label: 'screen', content: 'factory -> DarkThemeFactory\n           (seen as ThemeFactory)', language: 'text' }],
          },
          {
            title: 'Draw yourself',
            caption: 'Priya taps Checkout, so your code calls `screen.render()`.',
            focus: ['code', 'screen'],
            activeEdges: ['c-s'],
            packets: [{ path: ['code', 'screen'], label: 'render()' }],
          },
          {
            title: 'Ask for a checkbox',
            caption: 'The screen calls `factory.createCheckbox("Leave at door")`. It does not know, or ask, which theme the factory belongs to.',
            focus: ['screen', 'factory'],
            activeEdges: ['s-f'],
            packets: [{ path: ['screen', 'factory'], label: 'createCheckbox()' }],
          },
          {
            title: 'The factory makes a dark one',
            caption: '`DarkThemeFactory` can only make dark widgets, so it creates a `DarkCheckbox`.',
            show: ['box', 'f-box'],
            focus: ['factory', 'box'],
            activeEdges: ['f-box'],
            packets: [{ path: ['factory', 'box'], label: 'new DarkCheckbox()' }],
          },
          {
            title: 'Back as a plain Checkbox',
            caption: 'The factory returns it with the interface type `Checkbox`. The screen keeps it in the variable `door`.',
            focus: ['screen', 'factory'],
            activeEdges: ['s-f'],
            packets: [{ path: ['factory', 'screen'], label: 'Checkbox', tone: 'response' }],
          },
          {
            title: 'Ask for a button',
            caption: 'The screen calls `factory.createButton("Place order")` on the same factory.',
            focus: ['screen', 'factory'],
            activeEdges: ['s-f'],
            packets: [{ path: ['screen', 'factory'], label: 'createButton()' }],
          },
          {
            title: 'A matching button',
            caption: 'The same factory creates a `DarkButton`. The two widgets match because one object made both, the way one counter fills every katori of a thali.',
            show: ['pay', 'f-pay'],
            focus: ['factory', 'pay'],
            activeEdges: ['f-pay'],
            packets: [{ path: ['factory', 'pay'], label: 'new DarkButton()' }],
          },
          {
            title: 'Back as a plain Button',
            caption: 'The factory returns it as a `Button`, and the screen keeps it in `pay`.',
            focus: ['screen', 'factory'],
            activeEdges: ['s-f'],
            packets: [{ path: ['factory', 'screen'], label: 'Button', tone: 'response' }],
          },
          {
            title: 'The checkbox draws itself',
            caption: 'The screen calls `render()` on the checkbox it was given. It comes back white on charcoal.',
            show: ['s-box'],
            focus: ['screen', 'box'],
            activeEdges: ['s-box'],
            nodeState: { box: { tone: 'ok', badge: 'dark' } },
            packets: [
              { path: ['screen', 'box'], label: 'render()' },
              { path: ['box', 'screen'], label: 'white on charcoal', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'The button draws itself',
            caption: 'Then `render()` on the button. It comes back white on charcoal too, because the same factory made it.',
            show: ['s-pay'],
            focus: ['screen', 'pay'],
            activeEdges: ['s-pay'],
            nodeState: { box: { tone: 'ok', badge: 'dark' }, pay: { tone: 'ok', badge: 'dark' } },
            packets: [
              { path: ['screen', 'pay'], label: 'render()' },
              { path: ['pay', 'screen'], label: 'white on charcoal', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Every widget matches',
            caption: '`render()` returns to your code. Both widgets are dark, no torch, and the screen code contains no theme check at all.',
            focus: ['code', 'screen', 'box', 'pay'],
            activeEdges: ['c-s'],
            nodeState: { box: { tone: 'ok', badge: 'dark' }, pay: { tone: 'ok', badge: 'dark' } },
            packets: [{ path: ['screen', 'code'], label: 'returns', tone: 'response' }],
            inspect: [{ label: 'Console', content: "[ ] Leave at door (white on charcoal)\nButton 'Place order' (white on charcoal)", language: 'text' }],
          },
        ],
      },
    },
    { kind: 'heading', text: 'Building it, one piece at a time' },
    {
      kind: 'text',
      text: 'First the abstract factory: one method per kind of product, each returning an interface.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'ThemeFactory.java',
      caption: 'The abstract factory.',
      code: `public interface ThemeFactory {
    Button createButton(String label);

    Checkbox createCheckbox(String label);
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'themeFactory.ts',
          code: `interface ThemeFactory {
  createButton(label: string): Button;
  createCheckbox(label: string): Checkbox;
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Notice that nothing here mentions light or dark. It is the rule “every thali has these katoris”, with no dishes yet.\n\nEach concrete factory is short. The return types stay as the interfaces, even though the factory knows the exact class.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'LightThemeFactory.java',
      caption: 'Makes light widgets only.',
      code: `public class LightThemeFactory implements ThemeFactory {
    @Override
    public Button createButton(String label) {
        return new LightButton(label);
    }

    @Override
    public Checkbox createCheckbox(String label) {
        return new LightCheckbox(label);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'lightThemeFactory.ts',
          code: `class LightThemeFactory implements ThemeFactory {
  createButton(label: string): Button {
    return new LightButton(label);
  }

  createCheckbox(label: string): Checkbox {
    return new LightCheckbox(label);
  }
}`,
        },
      ],
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'DarkThemeFactory.java',
      caption: 'Makes dark widgets only.',
      code: `public class DarkThemeFactory implements ThemeFactory {
    @Override
    public Button createButton(String label) {
        return new DarkButton(label);
    }

    @Override
    public Checkbox createCheckbox(String label) {
        return new DarkCheckbox(label);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'darkThemeFactory.ts',
          code: `class DarkThemeFactory implements ThemeFactory {
  createButton(label: string): Button {
    return new DarkButton(label);
  }

  createCheckbox(label: string): Checkbox {
    return new DarkCheckbox(label);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Look inside `DarkThemeFactory`: every method builds a dark widget. That is the whole guarantee.\n\nThe screen now receives a factory in its constructor and asks it for every widget. The `darkMode` flag is gone, and so is every `?`.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'CheckoutScreen.java',
      caption: 'The client: one factory, no theme checks.',
      code: `public class CheckoutScreen {
    private final ThemeFactory factory;

    public CheckoutScreen(ThemeFactory factory) {
        this.factory = factory;
    }

    public void render() {
        Checkbox door = factory.createCheckbox("Leave at door");
        Button pay = factory.createButton("Place order");
        System.out.println(door.render());
        System.out.println(pay.render());
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'checkoutScreen.ts',
          code: `class CheckoutScreen {
  private readonly factory: ThemeFactory;

  constructor(factory: ThemeFactory) {
    this.factory = factory;
  }

  render(): void {
    const door = this.factory.createCheckbox('Leave at door');
    const pay = this.factory.createButton('Place order');
    console.log(door.render());
    console.log(pay.render());
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'One place in the app still names concrete classes: the startup code, which reads the user’s setting and picks the factory. That place is the composition root from [Dependency inversion and injection](lesson:dependency-inversion).',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Main.java',
      caption: 'The family is chosen once, at startup.',
      code: `public class Main {
    public static void main(String[] args) {
        String theme = "dark"; // read from the user's settings
        ThemeFactory factory = theme.equals("dark")
                ? new DarkThemeFactory()
                : new LightThemeFactory();

        new CheckoutScreen(factory).render();
        // [ ] Leave at door (white on charcoal)
        // Button 'Place order' (white on charcoal)

        new CheckoutScreen(new LightThemeFactory()).render();
        // [ ] Leave at door (black on white)
        // Button 'Place order' (black on white)
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'main.ts',
          code: `const theme: string = 'dark'; // read from the user's settings
const factory: ThemeFactory = theme === 'dark'
  ? new DarkThemeFactory()
  : new LightThemeFactory();

new CheckoutScreen(factory).render();
// [ ] Leave at door (white on charcoal)
// Button 'Place order' (white on charcoal)

new CheckoutScreen(new LightThemeFactory()).render();
// [ ] Leave at door (black on white)
// Button 'Place order' (black on white)`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** The theme was decided in one line, from the setting. The same `CheckoutScreen` code drew a fully dark screen and, given a light factory, a fully light one. It contains no theme check, so it has nowhere to get the theme wrong. Priya’s torch is gone.\n\n**Pick the family once, at startup, and every widget after that matches.**',
    },
    { kind: 'heading', text: 'Easy to add a family, hard to add a product' },
    {
      kind: 'text',
      text: 'Back to the thali counters. Abstract Factory makes one kind of change cheap and another expensive. A new **family**, such as a high-contrast theme, is all new code: `HighContrastButton`, `HighContrastCheckbox` and `HighContrastThemeFactory`. No existing class changes except the startup code that picks the factory. That is the Punjabi thali: one new counter.\n\nA new **kind of product** is the raita. Adding a `TextField` means adding `createTextField` to `ThemeFactory`, and then to every concrete factory. The *Design Patterns* book says it plainly: "Supporting new kinds of products is difficult."',
    },
    {
      kind: 'table',
      columns: ['Change', 'What you write', 'What you edit'],
      rows: [
        ['New family (high contrast)', 'One class per product, plus one factory', 'Only the startup code that picks the factory'],
        ['New kind of product (text field)', 'An interface, plus one class per family', '`ThemeFactory` and every concrete factory'],
      ],
    },
    {
      kind: 'think',
      question: 'Java lets an interface have a default method. Why not add `createTextField` to `ThemeFactory` as a default method that returns a light text field, so existing factories need no change?',
      answer: 'Because it breaks the one promise the pattern makes. `DarkThemeFactory` would inherit the default and hand a light text field to a dark screen, the exact bug the pattern exists to prevent, and nothing would warn you. It is better for the compiler to force every factory to implement the new method. If a family truly cannot offer a text field yet, its factory should say so loudly, for example by throwing `UnsupportedOperationException`, rather than quietly return a widget from another family.',
    },
    { kind: 'heading', text: 'Factory Method or Abstract Factory?' },
    {
      kind: 'text',
      text: 'The two names sound alike, and they are related. Each `createX` method of a concrete factory is a factory method: a method that a subclass or implementing class overrides to decide which class to create. The difference is what the pattern is about.',
    },
    {
      kind: 'table',
      columns: ['', 'Factory Method', 'Abstract Factory'],
      rows: [
        ['Creates', 'One kind of product', 'A family of related products'],
        ['Who decides the class', 'A subclass of the creator overrides one method', 'A separate factory object, passed to the client'],
        ['Main promise', 'The creator’s logic does not depend on the concrete product', 'Products that are used together always match'],
        ['Mechanism', 'Inheritance', 'Composition: the client holds a factory'],
        ['Example here', '`OrderNotifier.createSender()`', '`ThemeFactory` with `createButton` and `createCheckbox`'],
      ],
    },
    {
      kind: 'text',
      text: '**Factory Method chooses one object. Abstract Factory chooses a set that matches.**',
    },
    { kind: 'heading', text: 'When to use it, and when not' },
    {
      kind: 'list',
      items: [
        '**Use it** when objects come in families that must be used together: UI themes, the parts of a database driver, test doubles versus real services.',
        '**Use it** when the family is chosen once, from configuration or the platform, and the rest of the code should not care.',
        '**Skip it** when there is only one family. Two interfaces and a factory for a single theme is ceremony with no benefit.',
        '**Skip it** when the set of product kinds changes often. Every new kind edits every factory. If the products do not need to match each other, a separate simple factory per product is lighter.',
        '**Watch the class count:** families times products, plus one factory per family. Two themes with five widgets is already ten widget classes and two factories.',
      ],
    },
    { kind: 'heading', text: 'In real libraries' },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'JDBC has the same shape',
      text: 'In Java’s database API, `java.sql.Connection` is an interface. You usually get one through `DriverManager.getConnection`, which picks a suitable registered driver and asks it to connect. The driver’s `connect` method returns, in the words of the Java 21 documentation, "a `Connection` object that represents a connection to the URL". That connection then creates the objects that work with it: `createStatement()`, `prepareStatement(…)`, `createBlob()`.\n\nYour code sees only interfaces. Switch from one database’s driver to another and you get a different family of objects behind the same interfaces, all made by one connection so they fit together.',
    },
    { kind: 'heading', text: 'Related patterns' },
    {
      kind: 'list',
      items: [
        '**[Factory Method](lesson:factory-method)**: abstract factories are usually built from factory methods, one per product.',
        '**[Singleton](lesson:singleton)**: an app usually needs one factory per family, so concrete factories are sometimes Singletons. Passing one instance in, as here, is usually better.',
        '**[Prototype](lesson:prototype)**: a factory can create products by copying ready-made prototypes instead of calling `new` on many classes.',
        '**[Builder](lesson:builder)**: also creational, but it builds one complex object step by step, while an abstract factory returns finished products at once.',
        '**[Bridge](lesson:bridge)**: an abstract factory can create and configure the matching pieces of a bridge.',
      ],
    },
  ],
  takeaways: [
    'Abstract Factory creates **families** of related objects through one interface, so the client never names a concrete class.',
    'Choosing a factory chooses a whole family at once. Products from one factory always match.',
    'The client holds a `ThemeFactory` and asks it for each product. Only the startup code picks the concrete factory.',
    'Adding a new family is easy: all new classes. Adding a new kind of product is hard: every factory changes.',
    'Factory Method is about one product decided by a subclass; Abstract Factory is about a matching set, supplied by a factory object.',
  ],
  explainIt:
    'Abstract Factory is for families of objects that must be used together, like light and dark versions of every widget in a UI. It works like a restaurant with one counter per thali: you choose once, and that counter fills every katori with dishes that match. I define a `ThemeFactory` interface with `createButton` and `createCheckbox`, and one concrete factory per family. The screen receives a `ThemeFactory` and asks it for every widget, so it never names a concrete class and cannot mix families. The startup code picks the factory once. The trade-off: a new family is easy, but a new kind of product changes the interface and every factory. JDBC’s `Connection`, which creates statements that belong to one driver, has the same shape.',
  references: [
    {
      title: 'Abstract Factory',
      url: 'https://refactoring.guru/design-patterns/abstract-factory',
      source: 'Refactoring.Guru',
      note: 'An illustrated walkthrough using furniture families, with code in many languages.',
    },
    {
      title: 'Interface Connection',
      url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.sql/java/sql/Connection.html',
      source: 'Java SE 21 API documentation',
      note: 'A real interface whose `create…` and `prepare…` methods make a family of driver objects.',
    },
    {
      title: 'Interface Driver',
      url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.sql/java/sql/Driver.html',
      source: 'Java SE 21 API documentation',
      note: 'The interface every JDBC driver implements; its `connect` method is where one database’s family of objects begins.',
    },
  ],
});
