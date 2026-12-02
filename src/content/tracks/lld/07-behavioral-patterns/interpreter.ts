import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: the class diagram, built up ---------- */

const INTERPRET = '+ interpret(ctx: Context): long';
const PARTS = ['- left: Expression', '- right: Expression', '---', INTERPRET];

const cExpression: DiagramNode = {
  id: 'expr',
  label: 'Expression',
  kind: 'class',
  stereotype: 'interface',
  x: 400,
  y: 65,
  members: [INTERPRET],
  info: '**Expression**: any piece of a rule, from a single number to a whole formula. Every expression can compute its value, given the variables in a `Context`.',
};

const cContext: DiagramNode = {
  id: 'context',
  label: 'Context',
  kind: 'class',
  x: 680,
  y: 65,
  members: ['- variables: Map<String, Long>', '---', '+ getValue(name: String): long'],
  hidden: true,
  info: '**Context** holds the values of the variables for one evaluation, such as `km = 4` for one trip.',
};

const cNumber: DiagramNode = {
  id: 'number',
  label: 'NumberExpr',
  kind: 'class',
  x: 120,
  y: 235,
  members: ['- value: long', '---', INTERPRET],
  hidden: true,
  info: '**NumberExpr** is a terminal expression: a fixed number such as `3000`. Its `interpret` just returns the number.',
};

const cVariable: DiagramNode = {
  id: 'variable',
  label: 'VariableExpr',
  kind: 'class',
  x: 680,
  y: 235,
  members: ['- name: String', '---', INTERPRET],
  hidden: true,
  info: '**VariableExpr** is a terminal expression: a name such as `km`. Its `interpret` looks the name up in the context.',
};

const cAdd: DiagramNode = {
  id: 'add',
  label: 'Add',
  kind: 'class',
  x: 150,
  y: 440,
  members: PARTS,
  hidden: true,
  info: '**Add** is a nonterminal expression. It holds two smaller expressions and returns the sum of their values.',
};

const cMultiply: DiagramNode = {
  id: 'multiply',
  label: 'Multiply',
  kind: 'class',
  x: 400,
  y: 440,
  members: PARTS,
  hidden: true,
  info: '**Multiply** is a nonterminal expression. It holds two smaller expressions and returns the product of their values.',
};

const cDivide: DiagramNode = {
  id: 'divide',
  label: 'Divide',
  kind: 'class',
  x: 650,
  y: 440,
  members: PARTS,
  hidden: true,
  info: '**Divide** is a nonterminal expression. It holds two smaller expressions and divides the first by the second, dropping any remainder so the result stays in whole paise.',
};

/* ---------- Diagram 2: evaluating one tree ---------- */

const rCode: DiagramNode = {
  id: 'code',
  label: 'Your code',
  sublabel: 'fee calculation',
  kind: 'generic',
  x: 110,
  y: 70,
  w: 150,
  info: 'The code that needs a delivery fee. It holds the parsed rule and a context with `km = 4`.',
};

const rAdd: DiagramNode = {
  id: 'add',
  label: 'add: Add',
  kind: 'object',
  x: 400,
  y: 70,
  w: 160,
  info: 'The root of the tree. The `+` is done last, so it sits at the top.',
};

const rN3000: DiagramNode = {
  id: 'n3000',
  label: 'n3000: NumberExpr',
  kind: 'object',
  x: 220,
  y: 200,
  w: 180,
  info: 'The number 3000: the fixed ₹30 part of the fee, in paise.',
};

const rMul: DiagramNode = {
  id: 'mul',
  label: 'mul: Multiply',
  kind: 'object',
  x: 580,
  y: 200,
  w: 170,
  info: 'The `km * 1000` part. It sits below `add` because `*` binds tighter than `+`.',
};

const rKm: DiagramNode = {
  id: 'km',
  label: 'km: VariableExpr',
  kind: 'object',
  x: 450,
  y: 330,
  w: 180,
  info: 'The variable `km`. Its value is not in the tree. It comes from the context at evaluation time.',
};

const rN1000: DiagramNode = {
  id: 'n1000',
  label: 'n1000: NumberExpr',
  kind: 'object',
  x: 700,
  y: 330,
  w: 180,
  info: 'The number 1000: ₹10 per kilometer, in paise.',
};

const CTX = { label: 'Context', content: 'km = 4', language: 'text' };

/* ---------- Diagram 3: the rain rule wraps the standard tree ---------- */

const wCode: DiagramNode = {
  ...rCode,
  info: 'The code that needs a delivery fee on a rainy evening. It holds the rain rule and a context with `km = 4`.',
};

const wDiv: DiagramNode = {
  id: 'div',
  label: 'rain: Divide',
  kind: 'object',
  x: 400,
  y: 70,
  w: 170,
  info: 'The root of the rain rule. Its left part is the whole standard tree, and its right part is the number 2.',
};

const wFee: DiagramNode = {
  id: 'fee',
  label: 'fee: Add',
  sublabel: 'the standard tree',
  kind: 'object',
  x: 250,
  y: 240,
  w: 200,
  info: 'The same `Add` tree as in the diagram above, for `3000 + km * 1000`. The rain rule reuses it without changing it.',
};

const wTwo: DiagramNode = {
  id: 'two',
  label: 'n2: NumberExpr',
  kind: 'object',
  x: 560,
  y: 240,
  w: 170,
  info: 'The number 2, the divisor for half price.',
};

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'The operations team at a food delivery app sets the delivery fee: ₹30, plus ₹10 per km. The monsoon has reached Pune, and they want a new rule: half price when it rains. Next month there will be another idea. Today each rule is a case in a `switch`, so every idea means a code change and a new app release.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'DeliveryFee.java',
      caption: 'The problem: every new fee rule is a code change.',
      code: `public class DeliveryFee {
    /** Returns the fee in paise: ₹30 is 3000. */
    public static long calculate(String ruleName, long km) {
        return switch (ruleName) {
            case "STANDARD" -> 3000 + km * 1000;
            case "RAIN" -> (3000 + km * 1000) / 2;
            default -> throw new IllegalArgumentException("unknown rule: " + ruleName);
        };
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'deliveryFee.ts',
          code: `class DeliveryFee {
  /** Returns the fee in paise: ₹30 is 3000. */
  static calculate(ruleName: string, km: number): number {
    switch (ruleName) {
      case 'STANDARD':
        return 3000 + km * 1000;
      case 'RAIN':
        return Math.trunc((3000 + km * 1000) / 2);
      default:
        throw new RangeError(\`unknown rule: \${ruleName}\`);
    }
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Money is in whole paise: ₹30 is 3000 and ₹10 is 1000. The TypeScript tab needs `Math.trunc`, because its `/` can give a fraction.\n\nThe team would rather type the rule itself in a settings screen: `3000 + km * 1000`, and for rainy days `(3000 + km * 1000) / 2`. The app then needs to understand that text. In other words, it needs a tiny language of its own.\n\nA language made for one narrow kind of problem is called a **domain-specific language**, or DSL. The **Interpreter** pattern is a way to run sentences of a small DSL. It turns each rule of the language into a class, builds a tree of objects for each sentence, and asks the tree for its value.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'Working out a sum in school',
      text: 'Remember sums like `30 + 4 × 10` from school? BODMAS taught you that multiplication comes before addition. So you drew an invisible bracket around `4 × 10`, worked it out to 40, then added 30 to get 70. If the question said “take km = 4”, you put 4 wherever km appeared.',
    },
    {
      kind: 'table',
      caption: 'The school sum, part by part.',
      columns: ['In the school sum', 'In the pattern', 'In the fee rules'],
      rows: [
        ['The sum in your notebook', 'A **sentence**', '`3000 + km * 1000`'],
        ['BODMAS: brackets, then × and ÷, then +', 'The **grammar**', 'Three rules, below'],
        ['The invisible brackets', 'The **syntax tree**', '`Add(3000, Multiply(km, 1000))`'],
        ['“Take km = 4”', 'The **context**', '`km = 4` for one trip'],
        ['Working from the inside out', '**Interpreting**', '`interpret` on the root'],
      ],
    },
    {
      kind: 'text',
      text: '**The bracket you draw in your head is the tree. Working it out is the interpreting.**',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Grammar', meaning: 'The rules that say which sentences are valid in a language and how they are built from smaller parts.' },
        { term: 'Abstract syntax tree (AST)', meaning: 'A tree of objects that shows the structure of one sentence: operators inside, values at the leaves.' },
        { term: 'Terminal expression', meaning: 'A leaf of the tree that has no smaller parts, such as the number `3000` or the variable `km`.' },
        { term: 'Nonterminal expression', meaning: 'An inner node built from smaller expressions, such as `Add`, which holds a left and a right part.' },
        { term: 'Context', meaning: 'The outside information an evaluation needs, such as the value of each variable.' },
        { term: 'Parser', meaning: 'Code that reads a sentence as text and builds its syntax tree.' },
      ],
    },
    { kind: 'heading', text: 'A grammar with three rules' },
    {
      kind: 'text',
      text: 'Keep the language tiny: whole numbers, variable names, `+`, `*`, `/` and parentheses. Three grammar rules describe it. Read `*` after a group as “repeated zero or more times”, and `|` as “or”. An operator written in quotes, such as `"*"`, is the character itself.',
    },
    {
      kind: 'table',
      caption: 'The fee language. Each rule becomes a method in the parser; each kind of node becomes a class.',
      columns: ['Rule', 'Meaning', 'Builds'],
      rows: [
        ['`expression := term ("+" term)*`', 'One or more terms joined by `+`', '`Add` nodes'],
        ['`term := factor (("*" | "/") factor)*`', 'One or more factors joined by `*` or `/`', '`Multiply` and `Divide` nodes'],
        ['`factor := NUMBER | NAME | "(" expression ")"`', 'A number, a variable, or a whole expression in parentheses', '`NumberExpr`, `VariableExpr`'],
      ],
    },
    {
      kind: 'text',
      text: 'The layering gives you BODMAS for free. An expression is made of terms, and a term is made of factors. So in `3000 + km * 1000`, the `km * 1000` part becomes one term before the `+` joins it to `3000`. Multiplication ends up deeper in the tree, so it is computed first. A parenthesis starts a new expression inside a factor, which is why `(3000 + km * 1000) / 2` adds before it halves.',
    },
    { kind: 'heading', text: 'The structure' },
    {
      kind: 'text',
      text: 'The *Design Patterns* book (1994) describes the pattern with an abstract expression, terminal expressions, nonterminal expressions and a context, plus a client that builds the tree and asks for its value. Here is how the first four fit together for the fee language.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Interpreter: one class per kind of node',
        width: 800,
        height: 520,
        nodes: [cExpression, cContext, cNumber, cVariable, cAdd, cMultiply, cDivide],
        edges: [
          { id: 'expr-ctx', from: 'expr', to: 'context', relation: 'dependency', hidden: true },
          { id: 'num-expr', from: 'number', to: 'expr', relation: 'implements', hidden: true },
          { id: 'var-expr', from: 'variable', to: 'expr', relation: 'implements', hidden: true },
          { id: 'add-expr', from: 'add', to: 'expr', relation: 'implements', hidden: true },
          { id: 'mul-expr', from: 'multiply', to: 'expr', relation: 'implements', hidden: true },
          { id: 'div-expr', from: 'divide', to: 'expr', relation: 'implements', hidden: true },
          { id: 'add-parts', from: 'add', to: 'expr', relation: 'composition', toLabel: '2', curve: 50, hidden: true },
          { id: 'mul-parts', from: 'multiply', to: 'expr', relation: 'composition', toLabel: '2', curve: 50, hidden: true },
          { id: 'div-parts', from: 'divide', to: 'expr', relation: 'composition', toLabel: '2', curve: -50, hidden: true },
        ],
        steps: [
          {
            title: 'The abstract expression',
            caption: '`Expression` is an interface with one method: `interpret` returns the value of this piece of the rule, in paise.',
            focus: ['expr'],
          },
          {
            title: 'The context',
            caption: '`interpret` takes a `Context`, which holds the variable values for one evaluation. The same tree can be evaluated for a 1 km trip, then a 10 km trip.',
            show: ['context', 'expr-ctx'],
            focus: ['expr', 'context'],
            activeEdges: ['expr-ctx'],
          },
          {
            title: 'Terminal: a number',
            caption: '`NumberExpr` is a leaf. It holds a fixed value, such as 3000, and `interpret` returns it.',
            show: ['number', 'num-expr'],
            focus: ['number', 'expr'],
            activeEdges: ['num-expr'],
          },
          {
            title: 'Terminal: a variable',
            caption: '`VariableExpr` is also a leaf. It holds a name, such as `km`, and `interpret` asks the context for that name’s value.',
            show: ['variable', 'var-expr'],
            focus: ['variable', 'expr'],
            activeEdges: ['var-expr'],
          },
          {
            title: 'Nonterminals: Add, Multiply and Divide',
            caption: '`Add`, `Multiply` and `Divide` implement `Expression` too. Each one stands for an operator in the grammar.',
            show: ['add', 'multiply', 'divide', 'add-expr', 'mul-expr', 'div-expr'],
            focus: ['add', 'multiply', 'divide', 'expr'],
            activeEdges: ['add-expr', 'mul-expr', 'div-expr'],
          },
          {
            title: 'Built from smaller expressions',
            caption: 'Each also holds exactly two expressions, its left and right parts. The filled diamond means it owns them. Because a part can itself be an `Add`, expressions nest to any depth.',
            show: ['add-parts', 'mul-parts', 'div-parts'],
            focus: ['add', 'multiply', 'divide', 'expr'],
            activeEdges: ['add-parts', 'mul-parts', 'div-parts'],
          },
          {
            title: 'One class per grammar symbol',
            caption: 'That is the whole interpreter: five small classes behind one interface. Adding an operator, such as subtraction, means adding one class and a small change to the parser.',
            focus: ['expr', 'number', 'variable', 'add', 'multiply', 'divide'],
            inspect: [
              {
                label: 'Adding subtraction',
                content: 'new:      Subtract implements Expression\nparser:   expression accepts "+" or "-"\nchanged:  no existing expression class',
                language: 'text',
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'If this shape looks familiar, it should. Nonterminals that hold other expressions of the same interface form a [Composite](lesson:composite): a tree where a single node and a group of nodes share one interface.',
    },
    { kind: 'heading', text: 'The code' },
    {
      kind: 'text',
      text: 'Start with the context. It wraps the variable values and fails loudly when a rule uses a name nobody provided.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Context.java',
      caption: 'The variable values for one evaluation.',
      code: `import java.util.Map;

public class Context {
    private final Map<String, Long> variables;

    public Context(Map<String, Long> variables) {
        this.variables = Map.copyOf(variables);
    }

    public long getValue(String name) {
        Long value = variables.get(name);
        if (value == null) {
            throw new IllegalArgumentException("unknown variable: " + name);
        }
        return value;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'context.ts',
          code: `class Context {
  private readonly variables: ReadonlyMap<string, number>;

  constructor(variables: ReadonlyMap<string, number>) {
    this.variables = new Map(variables);
  }

  getValue(name: string): number {
    const value = this.variables.get(name);
    if (value === undefined) {
      throw new RangeError(\`unknown variable: \${name}\`);
    }
    return value;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The constructor copies the map, so later changes to the caller’s map cannot reach in.\n\nThe abstract expression is one method. Amounts are whole paise, so the result is a `long`.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Expression.java',
      caption: 'Every node in the tree can compute its value.',
      code: `public interface Expression {
    long interpret(Context context);
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'expression.ts',
          code: `interface Expression {
  interpret(context: Context): number;
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The two terminal expressions are the leaves. Each is a Java **record**, a short way to declare a class that only holds values, as in [Visitor](lesson:visitor). A number returns itself.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'NumberExpr.java',
      caption: 'Terminal expression: a fixed number.',
      code: `public record NumberExpr(long value) implements Expression {
    @Override
    public long interpret(Context context) {
        return value;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'numberExpr.ts',
          code: `class NumberExpr implements Expression {
  private readonly value: number;

  constructor(value: number) {
    this.value = value;
  }

  interpret(context: Context): number {
    return this.value;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'A variable does not know its own value. It asks the context, so the same tree gives a different answer for each trip.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'VariableExpr.java',
      caption: 'Terminal expression: a name looked up at evaluation time.',
      code: `public record VariableExpr(String name) implements Expression {
    @Override
    public long interpret(Context context) {
        return context.getValue(name);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'variableExpr.ts',
          code: `class VariableExpr implements Expression {
  private readonly name: string;

  constructor(name: string) {
    this.name = name;
  }

  interpret(context: Context): number {
    return context.getValue(this.name);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The nonterminals hold two smaller expressions. Notice that `Add` does not care what its parts are. It asks each part for its value and adds the results. The recursion does the rest.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Add.java',
      caption: 'Nonterminal expression: the sum of two expressions.',
      code: `public record Add(Expression left, Expression right) implements Expression {
    @Override
    public long interpret(Context context) {
        return left.interpret(context) + right.interpret(context);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'add.ts',
          code: `class Add implements Expression {
  private readonly left: Expression;
  private readonly right: Expression;

  constructor(left: Expression, right: Expression) {
    this.left = left;
    this.right = right;
  }

  interpret(context: Context): number {
    return this.left.interpret(context) + this.right.interpret(context);
  }
}`,
        },
      ],
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Multiply.java',
      caption: 'Nonterminal expression: the product of two expressions.',
      code: `public record Multiply(Expression left, Expression right) implements Expression {
    @Override
    public long interpret(Context context) {
        return left.interpret(context) * right.interpret(context);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'multiply.ts',
          code: `class Multiply implements Expression {
  private readonly left: Expression;
  private readonly right: Expression;

  constructor(left: Expression, right: Expression) {
    this.left = left;
    this.right = right;
  }

  interpret(context: Context): number {
    return this.left.interpret(context) * this.right.interpret(context);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`Divide` is the operator behind “half price”, and it needs two extra decisions. Division by zero: JavaScript would quietly return `Infinity` or `NaN`, so both versions check and throw. Rounding: a fee must be whole paise, so the result drops any remainder.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Divide.java',
      caption: 'Nonterminal expression: one expression divided by another, in whole paise.',
      code: `public record Divide(Expression left, Expression right) implements Expression {
    @Override
    public long interpret(Context context) {
        long dividend = left.interpret(context);
        long divisor = right.interpret(context);
        if (divisor == 0) {
            throw new ArithmeticException("division by zero");
        }
        return dividend / divisor; // long division drops the remainder
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'divide.ts',
          code: `class Divide implements Expression {
  private readonly left: Expression;
  private readonly right: Expression;

  constructor(left: Expression, right: Expression) {
    this.left = left;
    this.right = right;
  }

  interpret(context: Context): number {
    const dividend = this.left.interpret(context);
    const divisor = this.right.interpret(context);
    if (divisor === 0) {
      throw new RangeError('division by zero');
    }
    return Math.trunc(dividend / divisor); // drop the remainder, as Java does
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'So 7001 paise divided by 2 gives 3500: half a paisa is dropped, in the customer’s favor. If the business wants a different rounding rule, write it down on purpose.\n\nWith only these classes, you can already build the tree for `3000 + km * 1000` by hand. The pattern itself stops here: it describes how to represent and evaluate sentences, not how to read them from text.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'A tree built by hand, evaluated for two trips. The rain rule wraps the standard one.',
      code: `Expression fee = new Add(
        new NumberExpr(3000),
        new Multiply(new VariableExpr("km"), new NumberExpr(1000)));
Expression rain = new Divide(fee, new NumberExpr(2));

System.out.println(fee.interpret(new Context(Map.of("km", 4L))));  // 7000
System.out.println(fee.interpret(new Context(Map.of("km", 10L)))); // 13000
System.out.println(rain.interpret(new Context(Map.of("km", 4L)))); // 3500`,
      alternatives: [
        {
          language: 'ts',
          code: `const fee: Expression = new Add(
  new NumberExpr(3000),
  new Multiply(new VariableExpr('km'), new NumberExpr(1000)),
);
const rain: Expression = new Divide(fee, new NumberExpr(2));

console.log(fee.interpret(new Context(new Map([['km', 4]])))); // 7000
console.log(fee.interpret(new Context(new Map([['km', 10]])))); // 13000
console.log(rain.interpret(new Context(new Map([['km', 4]])))); // 3500`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** One tree, two trips: 7000 paise (₹70) for 4 km and 13000 paise (₹130) for 10 km. Then `rain`: a `Divide` whose left part is the whole standard tree. “Half price when it rains” cost one extra node, and gave ₹35 for 4 km.\n\n**Small expressions plug into bigger ones, because every node keeps the same promise.**',
    },
    { kind: 'heading', text: 'Evaluating the tree' },
    {
      kind: 'text',
      text: 'One call on the root starts a chain of calls down the tree, and values flow back up. Here is the standard rule for a 4 km trip, then a 10 km one.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'interpret() on 3000 + km * 1000',
        width: 800,
        height: 390,
        nodes: [rCode, rAdd, rN3000, rMul, rKm, rN1000],
        edges: [
          { id: 'c-a', from: 'code', to: 'add' },
          { id: 'a-3000', from: 'add', to: 'n3000' },
          { id: 'a-m', from: 'add', to: 'mul' },
          { id: 'm-km', from: 'mul', to: 'km' },
          { id: 'm-1000', from: 'mul', to: 'n1000' },
        ],
        steps: [
          {
            title: 'The tree',
            caption: 'This is the tree for `3000 + km * 1000`. The `+` is at the root because it is done last. The `*` sits one level down, so it is done first.',
            focus: ['add', 'n3000', 'mul', 'km', 'n1000'],
            inspect: [
              {
                label: 'Tree',
                content: 'Add\n  NumberExpr(3000)\n  Multiply\n    VariableExpr(km)\n    NumberExpr(1000)',
                language: 'text',
              },
            ],
          },
          {
            title: 'Ask the root',
            caption: 'Ravi orders dinner from a restaurant 4 km away. Your code calls `interpret` on the root with a context where `km` is 4.',
            focus: ['code', 'add'],
            activeEdges: ['c-a'],
            packets: [{ path: ['code', 'add'], label: 'interpret(ctx)' }],
            inspect: [CTX],
          },
          {
            title: 'Add asks its left part',
            caption: '`Add` cannot answer yet. It first asks its left part for a value.',
            focus: ['add', 'n3000'],
            activeEdges: ['a-3000'],
            packets: [{ path: ['add', 'n3000'], label: 'interpret(ctx)' }],
          },
          {
            title: 'A number answers at once',
            caption: '`NumberExpr` is a leaf. It returns its value, 3000, without looking at the context.',
            focus: ['add', 'n3000'],
            activeEdges: ['a-3000'],
            packets: [{ path: ['n3000', 'add'], label: '3000', tone: 'response' }],
          },
          {
            title: 'Add asks its right part',
            caption: 'Now `Add` asks its right part, the `Multiply` node.',
            focus: ['add', 'mul'],
            activeEdges: ['a-m'],
            packets: [{ path: ['add', 'mul'], label: 'interpret(ctx)' }],
          },
          {
            title: 'Multiply asks the variable',
            caption: '`Multiply` needs both of its parts too. It starts with the left one, the variable `km`.',
            focus: ['mul', 'km'],
            activeEdges: ['m-km'],
            packets: [{ path: ['mul', 'km'], label: 'interpret(ctx)' }],
          },
          {
            title: 'The variable reads the context',
            caption: '`VariableExpr` calls `ctx.getValue("km")`, gets 4 and returns it. This is the only node that uses the context.',
            focus: ['mul', 'km'],
            activeEdges: ['m-km'],
            nodeState: { km: { tone: 'ok', badge: 'km = 4' } },
            packets: [{ path: ['km', 'mul'], label: '4', tone: 'response' }],
            inspect: [CTX],
          },
          {
            title: 'The other number',
            caption: '`Multiply` asks its right part, and the number answers 1000 straight away.',
            focus: ['mul', 'n1000'],
            activeEdges: ['m-1000'],
            packets: [
              { path: ['mul', 'n1000'], label: 'interpret(ctx)' },
              { path: ['n1000', 'mul'], label: '1000', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Multiply returns',
            caption: '`Multiply` computes 4 × 1000 = 4000 and returns it to `Add`.',
            focus: ['add', 'mul'],
            activeEdges: ['a-m'],
            packets: [{ path: ['mul', 'add'], label: '4000', tone: 'response' }],
          },
          {
            title: 'The answer',
            caption: '`Add` computes 3000 + 4000 = 7000 and returns it. Ravi’s delivery fee is 7000 paise, which is ₹70. Each node did one small job.',
            focus: ['code', 'add'],
            activeEdges: ['c-a'],
            nodeState: { add: { tone: 'ok', badge: '7000' } },
            packets: [{ path: ['add', 'code'], label: '7000', tone: 'response' }],
          },
          {
            title: 'Same tree, another trip',
            caption: 'The next order is 10 km away. Your code passes a new context to the same tree. The same calls run, `km` now answers 10, and the root returns 13000, which is ₹130. The tree is never rebuilt.',
            focus: ['code', 'add', 'km'],
            activeEdges: ['c-a'],
            nodeState: { km: { tone: 'ok', badge: 'km = 10' }, add: { tone: 'ok', badge: '13000' } },
            packets: [
              { path: ['code', 'add'], label: 'interpret(ctx)' },
              { path: ['add', 'code'], label: '13000', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Context', content: 'km = 10', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**Every node asks its children, then does one small sum.**\n\nThe rain rule puts one `Divide` on top of that same tree. Here it is for the 4 km trip.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The rain rule: one node on top',
        width: 800,
        height: 330,
        nodes: [wCode, wDiv, wFee, wTwo],
        edges: [
          { id: 'w-c-d', from: 'code', to: 'div' },
          { id: 'w-d-f', from: 'div', to: 'fee' },
          { id: 'w-d-t', from: 'div', to: 'two' },
        ],
        steps: [
          {
            title: 'One extra node',
            caption: 'The rain rule is `Divide(fee, 2)`. Its left part is the whole standard tree, unchanged. Its right part is the number 2.',
            focus: ['div', 'fee', 'two'],
            activeEdges: ['w-d-f', 'w-d-t'],
            inspect: [
              {
                label: 'Tree',
                content: 'Divide\n  Add                 (the standard tree)\n    NumberExpr(3000)\n    Multiply\n      VariableExpr(km)\n      NumberExpr(1000)\n  NumberExpr(2)',
                language: 'text',
              },
            ],
          },
          {
            title: 'Ask the root',
            caption: 'It is raining in Pune. Your code calls `interpret` on the rain rule, with `km` set to 4.',
            focus: ['code', 'div'],
            activeEdges: ['w-c-d'],
            packets: [{ path: ['code', 'div'], label: 'interpret(ctx)' }],
            inspect: [CTX],
          },
          {
            title: 'The standard tree runs',
            caption: '`Divide` asks its left part first. That part is the standard tree, so every call from the diagram above runs inside it.',
            focus: ['div', 'fee'],
            activeEdges: ['w-d-f'],
            packets: [{ path: ['div', 'fee'], label: 'interpret(ctx)' }],
          },
          {
            title: 'It answers 7000',
            caption: 'The standard tree returns 7000, exactly as before. It has no idea it is part of a bigger rule.',
            focus: ['div', 'fee'],
            activeEdges: ['w-d-f'],
            packets: [{ path: ['fee', 'div'], label: '7000', tone: 'response' }],
          },
          {
            title: 'Then the divisor',
            caption: '`Divide` asks its right part, and the number answers 2.',
            focus: ['div', 'two'],
            activeEdges: ['w-d-t'],
            packets: [
              { path: ['div', 'two'], label: 'interpret(ctx)' },
              { path: ['two', 'div'], label: '2', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Check, then divide',
            caption: 'The divisor is not 0, so `Divide` returns 7000 / 2 = 3500 paise: ₹35 in the rain. Half price cost one extra node, and the standard tree did not change.',
            focus: ['code', 'div'],
            activeEdges: ['w-c-d'],
            nodeState: { div: { tone: 'ok', badge: '3500' } },
            packets: [{ path: ['div', 'code'], label: '3500', tone: 'response' }],
          },
        ],
      },
    },
    { kind: 'heading', text: 'A small parser' },
    {
      kind: 'text',
      text: 'Nobody wants to type `new Add(new NumberExpr(3000), ...)` in a settings screen. A parser reads the text and builds the tree. For a grammar this small, the simplest kind will do: a **recursive descent parser**, which has one method per grammar rule. Each method reads what its rule describes and calls the methods for the smaller rules.\n\nThe parser keeps the input and a position `pos`. Helper methods skip spaces, look at the next character, and `accept` a character if it is the expected one. Errors report the position, so a typo in a rule is easy to find.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Parser.java',
      caption: 'One method per grammar rule. The comments repeat each rule.',
      code: `public class Parser {
    private final String input;
    private int pos = 0;

    private Parser(String input) {
        this.input = input;
    }

    public static Expression parse(String input) {
        Parser parser = new Parser(input);
        Expression result = parser.expression();
        parser.skipSpaces();
        if (parser.pos < input.length()) {
            throw parser.error("unexpected '" + parser.peek() + "'");
        }
        return result;
    }

    // expression := term ("+" term)*
    private Expression expression() {
        Expression left = term();
        while (accept('+')) {
            left = new Add(left, term());
        }
        return left;
    }

    // term := factor (("*" | "/") factor)*
    private Expression term() {
        Expression left = factor();
        while (true) {
            if (accept('*')) {
                left = new Multiply(left, factor());
            } else if (accept('/')) {
                left = new Divide(left, factor());
            } else {
                return left;
            }
        }
    }

    // factor := NUMBER | NAME | "(" expression ")"
    private Expression factor() {
        skipSpaces();
        if (accept('(')) {
            Expression inside = expression();
            if (!accept(')')) {
                throw error("expected ')'");
            }
            return inside;
        }
        int start = pos;
        if (isDigit(peek())) {
            while (isDigit(peek())) {
                pos++;
            }
            return new NumberExpr(Long.parseLong(input.substring(start, pos)));
        }
        if (isLetter(peek())) {
            while (isLetter(peek()) || isDigit(peek())) {
                pos++;
            }
            return new VariableExpr(input.substring(start, pos));
        }
        throw error("expected a number, a name or '('");
    }

    private boolean accept(char expected) {
        skipSpaces();
        if (peek() == expected) {
            pos++;
            return true;
        }
        return false;
    }

    private void skipSpaces() {
        while (peek() == ' ') {
            pos++;
        }
    }

    private char peek() {
        return pos < input.length() ? input.charAt(pos) : '\\0';
    }

    private IllegalArgumentException error(String message) {
        return new IllegalArgumentException(message + " at position " + pos + " in \\"" + input + "\\"");
    }

    private static boolean isDigit(char c) {
        return c >= '0' && c <= '9';
    }

    private static boolean isLetter(char c) {
        return (c >= 'a' && c <= 'z') || (c >= 'A' && c <= 'Z');
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'parser.ts',
          code: `class Parser {
  private readonly input: string;
  private pos = 0;

  private constructor(input: string) {
    this.input = input;
  }

  static parse(input: string): Expression {
    const parser = new Parser(input);
    const result = parser.expression();
    parser.skipSpaces();
    if (parser.pos < input.length) {
      throw parser.error(\`unexpected '\${parser.peek()}'\`);
    }
    return result;
  }

  // expression := term ("+" term)*
  private expression(): Expression {
    let left = this.term();
    while (this.accept('+')) {
      left = new Add(left, this.term());
    }
    return left;
  }

  // term := factor (("*" | "/") factor)*
  private term(): Expression {
    let left = this.factor();
    while (true) {
      if (this.accept('*')) {
        left = new Multiply(left, this.factor());
      } else if (this.accept('/')) {
        left = new Divide(left, this.factor());
      } else {
        return left;
      }
    }
  }

  // factor := NUMBER | NAME | "(" expression ")"
  private factor(): Expression {
    this.skipSpaces();
    if (this.accept('(')) {
      const inside = this.expression();
      if (!this.accept(')')) {
        throw this.error("expected ')'");
      }
      return inside;
    }
    const start = this.pos;
    if (Parser.isDigit(this.peek())) {
      while (Parser.isDigit(this.peek())) {
        this.pos++;
      }
      return new NumberExpr(Number(this.input.slice(start, this.pos)));
    }
    if (Parser.isLetter(this.peek())) {
      while (Parser.isLetter(this.peek()) || Parser.isDigit(this.peek())) {
        this.pos++;
      }
      return new VariableExpr(this.input.slice(start, this.pos));
    }
    throw this.error("expected a number, a name or '('");
  }

  private accept(expected: string): boolean {
    this.skipSpaces();
    if (this.peek() === expected) {
      this.pos++;
      return true;
    }
    return false;
  }

  private skipSpaces(): void {
    while (this.peek() === ' ') {
      this.pos++;
    }
  }

  private peek(): string {
    return this.input.charAt(this.pos); // '' past the end
  }

  private error(message: string): RangeError {
    return new RangeError(\`\${message} at position \${this.pos} in "\${this.input}"\`);
  }

  private static isDigit(c: string): boolean {
    return c >= '0' && c <= '9';
  }

  private static isLetter(c: string): boolean {
    return (c >= 'a' && c <= 'z') || (c >= 'A' && c <= 'Z');
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Each method matches one grammar rule: `expression` loops on `+`, `term` on `*` and `/`, and `factor` reads a number, a name or a bracketed expression. The loops build the tree from left to right. For `1 + 2 + 3`, the first pass makes `Add(1, 2)` and the second wraps it: `Add(Add(1, 2), 3)`. That matches how people read the sum.\n\nHere is how the parser reads `3000 + km * 1000`, one decision at a time.',
    },
    {
      kind: 'table',
      caption: 'Parsing 3000 + km * 1000. Calls nest, and each one returns a finished piece of the tree.',
      columns: ['Method', 'Sees', 'Result'],
      rows: [
        ['`expression` calls `term`, which calls `factor`', '`3000`', 'returns `NumberExpr(3000)`'],
        ['`term`', '`+`, not `*` or `/`', 'stops, returns `NumberExpr(3000)`'],
        ['`expression`', '`+`', 'accepts it, calls `term` for the right side'],
        ['`term` calls `factor`', '`km`', 'returns `VariableExpr(km)`'],
        ['`term`', '`*`', 'accepts it, calls `factor`'],
        ['`factor`', '`1000`', 'returns `NumberExpr(1000)`'],
        ['`term`', 'end of input', 'returns `Multiply(km, 1000)`'],
        ['`expression`', 'end of input', 'returns `Add(3000, Multiply(km, 1000))`'],
      ],
    },
    {
      kind: 'text',
      text: 'Now the operations team can type their own rules.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'Rules as text: parsed once, evaluated many times.',
      code: `Expression standard = Parser.parse("3000 + km * 1000");
Expression rain = Parser.parse("(3000 + km * 1000) / 2");

for (long km : new long[] {1, 4, 10}) {
    Context trip = new Context(Map.of("km", km));
    System.out.println(km + " km: standard " + standard.interpret(trip) + " paise, rain " + rain.interpret(trip) + " paise");
}

try {
    Parser.parse("3000 + * 5");
} catch (IllegalArgumentException e) {
    System.out.println(e.getMessage());
}
// 1 km: standard 4000 paise, rain 2000 paise
// 4 km: standard 7000 paise, rain 3500 paise
// 10 km: standard 13000 paise, rain 6500 paise
// expected a number, a name or '(' at position 7 in "3000 + * 5"`,
      alternatives: [
        {
          language: 'ts',
          code: `const standard = Parser.parse('3000 + km * 1000');
const rain = Parser.parse('(3000 + km * 1000) / 2');

for (const km of [1, 4, 10]) {
  const trip = new Context(new Map([['km', km]]));
  console.log(\`\${km} km: standard \${standard.interpret(trip)} paise, rain \${rain.interpret(trip)} paise\`);
}

try {
  Parser.parse('3000 + * 5');
} catch (e) {
  console.log(e instanceof Error ? e.message : e);
}
// 1 km: standard 4000 paise, rain 2000 paise
// 4 km: standard 7000 paise, rain 3500 paise
// 10 km: standard 13000 paise, rain 6500 paise
// expected a number, a name or '(' at position 7 in "3000 + * 5"`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** Two lines of text became two trees, and each priced three trips. A 4 km trip costs ₹70 normally and ₹35 in the rain. The last line is a typo caught at save time: after `3000 +`, the parser found `*` at position 7.\n\n**Parse once, when the rule is saved. Evaluate many times, once per order.**',
    },
    {
      kind: 'think',
      question: 'An operator types `3000 + distance * 1000`, but the app only puts `km` in the context. When does the mistake show up, and how could you catch it earlier?',
      answer: 'The parser accepts it, because `distance` is a valid name. The error appears only when the rule is first evaluated: `getValue` throws “unknown variable: distance”, possibly during a customer’s checkout. To catch it at save time, add a second operation that walks the tree and collects every variable name, then reject the rule if any name is not in the allowed list. That new operation is a good job for a [Visitor](lesson:visitor) or, in Java 21, a switch over a sealed `Expression` type.',
    },
    { kind: 'heading', text: 'When to use it, and when to reach for a library' },
    {
      kind: 'text',
      text: 'Interpreter fits when the language is small and stable: fee formulas, discount conditions, search filters, feature-flag rules. Each grammar rule is a small class, so the code is easy to read and to extend by one operator at a time.\n\nA small interpreter is also safe by design. It can only add, multiply, divide and read the variables you put in the context. Compare that with running user text through a general-purpose script engine, which could run any code at all.',
    },
    {
      kind: 'text',
      text: 'The pattern stops scaling when the language grows. Each new rule is a new class. Good error messages, many precedence levels, strings and function calls make a hand-written parser long and fragile. At that point, use a tool:',
    },
    {
      kind: 'list',
      items: [
        '**A parser generator.** ANTLR reads a grammar file and generates a parser that builds and walks parse trees. You write the grammar, not the parsing code.',
        '**An existing expression language.** Spring applications can use SpEL, the Spring Expression Language, instead of inventing a new one.',
        '**No language at all.** If rules only pick between a few fixed shapes, a settings form with fields (base fee, price per km, rain discount) is simpler for everyone than a language.',
      ],
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'The same shape in Spring',
      text: 'SpEL splits the work the same way as this lesson. An `ExpressionParser` turns a string into an `Expression` object, and `getValue` evaluates it. The Spring documentation describes a parsed expression as made of AST nodes, and says: "A parsed `Expression` is designed to be created once and evaluated repeatedly."',
    },
    {
      kind: 'text',
      text: '**A modern Java note.** In Java 21 you could also make `Expression` a sealed interface of records and evaluate it in one pattern-matching `switch`, as shown in [Visitor](lesson:visitor). Both styles build the same tree. The class-per-rule style keeps each operator’s logic next to its data. The switch style keeps each operation, such as evaluating or printing, in one place.\n\n**Related patterns.** The syntax tree is a [Composite](lesson:composite). A [Visitor](lesson:visitor) adds new operations over the tree, such as printing or checking variable names. [Iterator](lesson:iterator) can walk the tree node by node.',
    },
  ],
  takeaways: [
    'Interpreter represents each rule of a small language as a class and each sentence as a tree of objects: the brackets you draw when working out a sum.',
    'Terminal expressions (numbers, variables) are leaves; nonterminal expressions (Add, Multiply, Divide) hold smaller expressions. Evaluation is one recursive call on the root.',
    'A context supplies outside values, so one tree can be evaluated for many inputs. Parse once, evaluate many times.',
    'The pattern does not cover parsing. For a tiny grammar, a recursive descent parser with one method per rule is enough.',
    'When the language grows, use a parser generator such as ANTLR or an existing expression language instead.',
  ],
  explainIt:
    'Interpreter turns a small language into classes. For delivery fees like “₹30 plus ₹10 per km, half price when it rains”, I would define an `Expression` interface with `interpret(Context)`, terminals `NumberExpr` and `VariableExpr`, and nonterminals `Add`, `Multiply` and `Divide` that each hold two child expressions. A rule like `3000 + km * 1000`, in paise, becomes a tree with `Add` at the root, and `interpret` on the root evaluates it recursively, reading `km` from the context. The pattern does not cover parsing, so I would add a small recursive descent parser with one method per grammar rule. Rules are parsed once when saved and evaluated per order. If the grammar grew much beyond a few operators, I would switch to a parser generator like ANTLR or an existing expression language.',
  references: [
    {
      title: 'Interpreter pattern',
      url: 'https://en.wikipedia.org/wiki/Interpreter_pattern',
      source: 'Wikipedia',
      note: 'The participants of the pattern, with the point that it does not describe how to build the syntax tree.',
    },
    {
      title: 'DomainSpecificLanguage',
      url: 'https://martinfowler.com/bliki/DomainSpecificLanguage.html',
      source: 'Martin Fowler (bliki, 2008)',
      note: 'What a DSL is, and the difference between external DSLs (with their own parser) and internal ones.',
    },
    {
      title: 'Evaluation (Spring Expression Language)',
      url: 'https://docs.spring.io/spring-framework/reference/core/expressions/evaluation.html',
      source: 'Spring Framework reference documentation',
      note: 'A production expression language with the same parse-then-evaluate split.',
    },
    {
      title: 'ANTLR',
      url: 'https://www.antlr.org/',
      source: 'ANTLR project',
      note: 'The parser generator to reach for when a hand-written parser is no longer enough.',
    },
  ],
});
