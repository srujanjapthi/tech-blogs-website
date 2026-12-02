import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: the core classes ---------- */

const cLevel: DiagramNode = {
  id: 'level',
  label: 'LogLevel',
  kind: 'class',
  stereotype: 'enum',
  x: 615,
  y: 100,
  hidden: true,
  members: ['DEBUG', 'INFO', 'WARN', 'ERROR', 'FATAL', '---', '+ isAtLeast(other: LogLevel): boolean'],
  info: '**LogLevel**: the five levels, from least to most severe. The order of the constants is the order of severity.',
};

const cRecord: DiagramNode = {
  id: 'record',
  label: 'LogRecord',
  kind: 'class',
  x: 615,
  y: 280,
  hidden: true,
  members: ['- timestamp: Instant', '- level: LogLevel', '- loggerName: String', '- message: String'],
  info: '**LogRecord**: one log event, captured once and never changed. In Java it is a record; in TypeScript, an interface with `readonly` fields.',
};

const cAppender: DiagramNode = {
  id: 'appender',
  label: 'Appender',
  kind: 'class',
  stereotype: 'interface',
  x: 615,
  y: 425,
  hidden: true,
  members: ['+ append(record: LogRecord): void'],
  info: '**Appender**: a destination for log records, such as the console or a file. The name comes from Logback and Log4j.',
};

const cLogger: DiagramNode = {
  id: 'logger',
  label: 'Logger',
  kind: 'class',
  x: 195,
  y: 350,
  hidden: true,
  members: [
    '- name: String',
    '- minLevel: LogLevel',
    '- appenders: List<Appender>',
    '- clock: Clock',
    '---',
    '+ debug(message: String): void',
    '+ info(message: String): void',
    '+ warn(message: String): void',
    '+ error(message: String): void',
    '+ fatal(message: String): void',
    '+ isEnabled(level: LogLevel): boolean',
    '+ log(level: LogLevel, message: String): void',
  ],
  info: '**Logger**: what application code calls. It drops messages below its level, builds a `LogRecord` for the rest, and hands it to every appender.',
};

const cFactory: DiagramNode = {
  id: 'factory',
  label: 'LoggerFactory',
  kind: 'class',
  x: 150,
  y: 85,
  hidden: true,
  members: ['- rootLevel: LogLevel', '- appenders: List<Appender>', '- clock: Clock', '- loggers: Map<String, Logger>', '---', '+ getLogger(name: String): Logger'],
  info: '**LoggerFactory**: built once at startup with the configuration. It creates one `Logger` per name and returns the same one every time.',
};

/* ---------- Diagram 2: appenders and formatters ---------- */

const APPEND = '+ append(record: LogRecord): void';
const FORMAT = '+ format(record: LogRecord): String';

const dAppender: DiagramNode = {
  id: 'appender',
  label: 'Appender',
  kind: 'class',
  stereotype: 'interface',
  x: 250,
  y: 60,
  members: [APPEND],
  info: '**Appender**: the contract every destination keeps. The logger knows only this interface.',
};

const dConsole: DiagramNode = {
  id: 'console',
  label: 'ConsoleAppender',
  kind: 'class',
  x: 130,
  y: 250,
  hidden: true,
  members: ['- formatter: Formatter', '---', APPEND],
  info: '**ConsoleAppender** prints each record as one line on standard output.',
};

const dFile: DiagramNode = {
  id: 'file',
  label: 'FileAppender',
  kind: 'class',
  x: 390,
  y: 250,
  hidden: true,
  members: ['- file: Path', '- formatter: Formatter', '---', APPEND],
  info: '**FileAppender** adds each record as one line at the end of a file.',
};

const dFormatter: DiagramNode = {
  id: 'formatter',
  label: 'Formatter',
  kind: 'class',
  stereotype: 'interface',
  x: 260,
  y: 430,
  hidden: true,
  members: [FORMAT],
  info: '**Formatter**: turns a record into text. Logback calls this a layout; `java.util.logging` calls it a formatter.',
};

const dPlain: DiagramNode = {
  id: 'plain',
  label: 'PlainFormatter',
  kind: 'class',
  x: 630,
  y: 350,
  hidden: true,
  members: [FORMAT],
  info: '**PlainFormatter**: a short line for people to read, such as `02:03:41 INFO  checkout - Order A-1042 placed`. It’s the TV ticker of our design.',
};

const dJson: DiagramNode = {
  id: 'json',
  label: 'JsonFormatter',
  kind: 'class',
  x: 630,
  y: 460,
  hidden: true,
  members: [FORMAT],
  info: '**JsonFormatter**: one JSON object per line, easy for log search tools to parse. It’s what let a search find the right line at 2 am.',
};

/* ---------- Diagram 3: one call, two destinations ---------- */

const rCode: DiagramNode = {
  id: 'code',
  label: 'Your code',
  sublabel: 'CheckoutService',
  kind: 'generic',
  x: 90,
  y: 230,
  w: 160,
  info: 'The checkout code. It holds a `Logger` and calls `debug`, `info` and `error` on it. It never mentions consoles, files or formats.',
};

const rLogger: DiagramNode = {
  id: 'logger',
  label: 'checkout: Logger',
  kind: 'object',
  x: 305,
  y: 230,
  w: 180,
  info: 'The logger named `checkout`, with minimum level INFO and two appenders.',
};

const rConsole: DiagramNode = {
  id: 'console',
  label: 'console: ConsoleAppender',
  kind: 'object',
  x: 560,
  y: 70,
  w: 230,
  info: 'Writes to standard output, using a `PlainFormatter`.',
};

const rPlain: DiagramNode = {
  id: 'plain',
  label: 'plain: PlainFormatter',
  kind: 'object',
  x: 560,
  y: 175,
  w: 210,
  info: 'Produces a short, readable line.',
};

const rFile: DiagramNode = {
  id: 'file',
  label: 'file: FileAppender',
  kind: 'object',
  x: 560,
  y: 300,
  w: 190,
  info: 'Appends to `app.log`, using a `JsonFormatter`.',
};

const rJson: DiagramNode = {
  id: 'json',
  label: 'json: JsonFormatter',
  kind: 'object',
  x: 560,
  y: 405,
  w: 200,
  info: 'Produces one JSON object per record.',
};

/* ---------- Diagram 4: the disk is full ---------- */

const fCode: DiagramNode = { ...rCode, y: 200 };
const fLogger: DiagramNode = { ...rLogger, y: 200 };
const fConsole: DiagramNode = { ...rConsole, y: 90 };
const fFile: DiagramNode = {
  ...rFile,
  y: 310,
  info: 'Appends to `app.log`, using a `JsonFormatter`. In this flow, the disk that holds the file has no space left.',
};

const RECORD = 'timestamp  = 2026-12-01T02:03:41Z\nlevel      = INFO\nloggerName = "checkout"\nmessage    = "Order A-1042 placed, total\n              22000 paise"';
const PLAIN_LINE = '02:03:41 INFO  checkout - Order A-1042 placed,\n  total 22000 paise';
const JSON_LINE = '{"timestamp":"2026-12-01T02:03:41.000Z",\n "level":"INFO","logger":"checkout",\n "message":"Order A-1042 placed, total 22000 paise"}';

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'It’s 2:07 am when Arjun’s phone buzzes. Orders on the food app have dropped by half in the last hour. Customers fill their carts, tap Place order, and nothing happens.\n\nArjun opens the server’s output and starts scrolling. Forty thousand lines, most of them `DEBUG placing order A-1016`, `DEBUG placing order A-1017`. No times. No hint of which part of the app wrote what. The line that explains everything is in there, and he finds it at 3:30: `ERROR invalid total for A-1017: 0`. A new coupon was turning some totals into zero, and checkout was refusing those orders.',
    },
    {
      kind: 'text',
      text: 'The line was there all along. It was buried.\n\nA month later the coupon bug comes back, and this time Neha is on call. She asks the log search tool for ERROR lines from `checkout` in the last ten minutes, and gets exactly one back: `02:03:41 ERROR checkout - Invalid total for A-1043: 0`. She knows what broke within a minute.',
    },
    {
      kind: 'text',
      text: 'Same bug, same code path. What changed was the shape of the logs. Every line now has a time, a level that says how serious it is, and the name of the part of the app that wrote it. And the lines go somewhere a tool can search. This project builds the small framework that gives logs that shape.\n\nHere’s the code that buried Arjun’s line. Money is stored as whole paise, so ₹220 is 22000.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'CheckoutService.java',
      caption: 'The problem: output decisions are scattered through business code.',
      code: `public class CheckoutService {
    public void placeOrder(String orderId, long totalPaise) {
        System.out.println("DEBUG placing order " + orderId);
        if (totalPaise <= 0) {
            System.out.println("ERROR invalid total for " + orderId + ": " + totalPaise);
            return;
        }
        System.out.println("Order " + orderId + " placed, total " + totalPaise + " paise");
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'checkoutService.ts',
          code: `class CheckoutService {
  placeOrder(orderId: string, totalPaise: number): void {
    console.log(\`DEBUG placing order \${orderId}\`);
    if (totalPaise <= 0) {
      console.log(\`ERROR invalid total for \${orderId}: \${totalPaise}\`);
      return;
    }
    console.log(\`Order \${orderId} placed, total \${totalPaise} paise\`);
  }
}`,
        },
      ],
    },
    {
      kind: 'list',
      items: [
        '**No off switch.** The debug line prints in production too. Those are the forty thousand lines that buried the one that mattered, and turning them off means editing code.',
        '**One destination.** Sending errors to a file as well means editing every `println`.',
        '**No common shape.** The “level” is just a word typed by hand, sometimes forgotten, so nobody can ask for “only the errors”.',
        '**No time, no source.** At 2 am you can’t tell when a line was written or which part of the program wrote it.',
      ],
    },
    {
      kind: 'text',
      text: 'A **logging framework** pulls apart three decisions. Your code decides *what happened and how serious it is*. Configuration decides *which messages to keep* and *where they go*. Formatters decide *what each line looks like*. We’ll design one in the shape real libraries use, such as Logback and Java’s own `java.util.logging`.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'The news desk',
      text: 'Think of the news desk at a TV channel. Reporters call in all day: a jam on the ring road, a new metro line, a fire in a godown. Each call is written down once, with the time and the reporter’s beat. The desk marks how big each story is, and on a busy night it drops everything below “important”.\n\nEvery story that survives goes out in several places at once: a one-line ticker at the bottom of the screen, a full article on the website, an alert on the app. Same story, each outlet in its own style. Nobody asks the reporter to write it three times.',
    },
    {
      kind: 'table',
      caption: 'Every part of the news desk has a partner in the design.',
      columns: ['At the news desk', 'In the logging framework'],
      rows: [
        ['A reporter calls in what happened', 'Your code calls `log.info(...)`'],
        ['How big the story is', 'The log **level**'],
        ['“Tonight, only important stories and up”', 'The logger’s minimum level'],
        ['The story, written down once with the time and the beat', 'One `LogRecord`'],
        ['The ticker, the website, the app', '**Appenders**: the console, a file'],
        ['A one-line ticker, a full article', 'Each appender’s **formatter**'],
      ],
    },
    {
      kind: 'text',
      text: '**Write it once. Decide later what to keep, where it goes and how it looks.**',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Log level', meaning: 'How serious a message is. Here: DEBUG, INFO, WARN, ERROR and FATAL, from least to most severe.' },
        { term: 'Log record', meaning: 'One log event as data: when it happened, its level, which logger wrote it, and the message.' },
        { term: 'Logger', meaning: 'The object application code calls. Each logger has a name, usually the part of the program it serves, such as `checkout`.' },
        { term: 'Appender', meaning: 'A destination for log records: the console, a file, a network service. One logger can feed several.' },
        { term: 'Formatter', meaning: 'Turns a log record into text. Logback calls it a *layout*.' },
      ],
    },
    { kind: 'heading', text: 'Requirements' },
    {
      kind: 'list',
      items: [
        '**Levels.** Five levels in order of severity: DEBUG, INFO, WARN, ERROR, FATAL.',
        '**Filtering.** Each logger has a minimum level. A message below it is dropped, cheaply, before any work is done.',
        '**Several outputs.** One message can go to several destinations at once, for example the console and a file.',
        '**Swappable formats.** Each destination chooses its own format, such as plain text for people or JSON for machines.',
        '**Named loggers.** Asking for the logger named `checkout` twice returns the same object.',
        '**Testable.** The time must be controllable in tests, so the clock is passed in.',
      ],
    },
    {
      kind: 'list',
      items: [
        '**Out of scope:** reading configuration files, rotating log files by size or date, and sending logs over the network. They plug into the same design, as the Extensions section shows.',
        '**Clarifying questions** worth asking: Which levels are needed? Can different parts of the program have different levels? Must logging ever slow the application down, or may it drop messages under heavy load? What happens if the disk is full? Is a global logger acceptable, or must everything be injected?',
      ],
    },
    { kind: 'heading', text: 'Core entities' },
    {
      kind: 'table',
      columns: ['Entity', 'Responsibility'],
      rows: [
        ['`LogLevel` (enum)', 'The five levels and their order. Answers "is this level at least that one?"'],
        ['`LogRecord`', 'An immutable snapshot of one event: timestamp, level, logger name, message.'],
        ['`Logger`', 'The API for application code. Checks the level, builds the record, sends it to each appender.'],
        ['`Appender` (interface)', 'A destination. `ConsoleAppender` and `FileAppender` implement it.'],
        ['`Formatter` (interface)', 'Turns a record into a line of text. `PlainFormatter` and `JsonFormatter` implement it.'],
        ['`LoggerFactory`', 'Holds the configuration and returns one logger per name.'],
      ],
    },
    { kind: 'heading', text: 'Class diagram' },
    {
      kind: 'text',
      text: 'The design splits into two halves. The core is what application code touches: levels, records, loggers and the factory. That’s the reporter and the desk. The plug-ins are the destinations and formats, the outlets, which can change without the core noticing. First the core.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The core: levels, records, loggers',
        width: 800,
        height: 490,
        nodes: [cLevel, cRecord, cAppender, cLogger, cFactory],
        edges: [
          { id: 'appender-record', from: 'appender', to: 'record', relation: 'dependency', hidden: true },
          { id: 'logger-level', from: 'logger', to: 'level', relation: 'association', toLabel: '1', hidden: true },
          { id: 'logger-record', from: 'logger', to: 'record', relation: 'dependency', hidden: true },
          { id: 'logger-appender', from: 'logger', to: 'appender', relation: 'aggregation', toLabel: '*', hidden: true },
          { id: 'factory-logger', from: 'factory', to: 'logger', relation: 'association', fromLabel: '1', toLabel: '*', hidden: true },
        ],
        steps: [
          {
            title: 'Five levels',
            caption: '`LogLevel` is an enum. The constants are declared from least to most severe, so comparing their positions answers "is WARN at least INFO?"',
            show: ['level'],
            focus: ['level'],
          },
          {
            title: 'One event, as data',
            caption: '`LogRecord` captures a single event. Its fields never change after it is created, so it can be handed to many appenders, or another thread, safely.',
            show: ['record'],
            focus: ['record'],
          },
          {
            title: 'Where records go',
            caption: '`Appender` is an interface with one method. The dashed arrow is a dependency: an appender receives a `LogRecord` as a parameter and does not keep it.',
            show: ['appender', 'appender-record'],
            focus: ['appender', 'record'],
            activeEdges: ['appender-record'],
          },
          {
            title: 'The logger',
            caption: 'The `Logger` holds its name, its minimum level and a clock. It creates a `LogRecord` for each message it keeps, which is another dependency.',
            show: ['logger', 'logger-level', 'logger-record'],
            focus: ['logger', 'level', 'record'],
            activeEdges: ['logger-level', 'logger-record'],
          },
          {
            title: 'One logger, many appenders',
            caption: 'The hollow diamond is aggregation: the logger holds a list of appenders, but they exist on their own and are shared by many loggers. `*` means any number.',
            show: ['logger-appender'],
            focus: ['logger', 'appender'],
            activeEdges: ['logger-appender'],
          },
          {
            title: 'A factory hands out loggers',
            caption: '`LoggerFactory` is built once with the configuration. It creates loggers on demand and keeps them in a map, so each name maps to exactly one logger.',
            show: ['factory', 'factory-logger'],
            focus: ['factory', 'logger'],
            activeEdges: ['factory-logger'],
          },
          {
            title: 'The whole core',
            caption: 'Your code only ever touches the left side: it asks the factory for a logger and calls it. The logger turns each call it keeps into one record for its appenders.',
            focus: ['factory', 'logger', 'level', 'record', 'appender'],
            activeEdges: ['factory-logger', 'logger-level', 'logger-record', 'logger-appender', 'appender-record'],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Notice that `Logger` points at the `Appender` interface and never at a concrete destination. **The desk knows it has outlets, not which ones.**\n\nNow the plug-ins. Each appender holds its own formatter, the way the ticker and the website each have their own style. So the console can show short lines while the file stores JSON.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The plug-ins: appenders and formatters',
        width: 800,
        height: 510,
        nodes: [dAppender, dConsole, dFile, dFormatter, dPlain, dJson],
        edges: [
          { id: 'console-appender', from: 'console', to: 'appender', relation: 'implements', hidden: true },
          { id: 'file-appender', from: 'file', to: 'appender', relation: 'implements', hidden: true },
          { id: 'console-formatter', from: 'console', to: 'formatter', relation: 'association', toLabel: '1', hidden: true },
          { id: 'file-formatter', from: 'file', to: 'formatter', relation: 'association', toLabel: '1', hidden: true },
          { id: 'plain-formatter', from: 'plain', to: 'formatter', relation: 'implements', hidden: true },
          { id: 'json-formatter', from: 'json', to: 'formatter', relation: 'implements', hidden: true },
        ],
        steps: [
          {
            title: 'The destination contract',
            caption: 'Everything the logger knows about a destination is this one method.',
            focus: ['appender'],
          },
          {
            title: 'The console',
            caption: '`ConsoleAppender` implements `Appender`: the dashed line with a hollow triangle. It prints each record as one line.',
            show: ['console', 'console-appender'],
            focus: ['console', 'appender'],
            activeEdges: ['console-appender'],
          },
          {
            title: 'A file',
            caption: '`FileAppender` keeps the same promise with different code: it adds each line to the end of a file.',
            show: ['file', 'file-appender'],
            focus: ['file', 'appender'],
            activeEdges: ['file-appender'],
          },
          {
            title: 'Each appender has a formatter',
            caption: 'Both appenders hold a `Formatter` in a field: an association. Formatting is a separate job from writing, so it lives in a separate object.',
            show: ['formatter', 'console-formatter', 'file-formatter'],
            focus: ['console', 'file', 'formatter'],
            activeEdges: ['console-formatter', 'file-formatter'],
          },
          {
            title: 'Plain text for people',
            caption: '`PlainFormatter` writes a short line with the time, level, logger name and message.',
            show: ['plain', 'plain-formatter'],
            focus: ['plain', 'formatter'],
            activeEdges: ['plain-formatter'],
          },
          {
            title: 'JSON for machines',
            caption: '`JsonFormatter` writes one JSON object per line, easy for a log search tool to read.',
            show: ['json', 'json-formatter'],
            focus: ['json', 'formatter'],
            activeEdges: ['json-formatter'],
          },
          {
            title: 'Any appender, any format',
            caption: 'Any appender can use either formatter, so two appenders and two formatters give four combinations from four classes. A new destination or a new format is one more class.',
            focus: ['appender', 'console', 'file', 'formatter', 'plain', 'json'],
            activeEdges: ['console-appender', 'file-appender', 'console-formatter', 'file-formatter', 'plain-formatter', 'json-formatter'],
          },
        ],
      },
    },
    { kind: 'heading', text: 'Key flow: one call, two destinations' },
    {
      kind: 'text',
      text: 'Let’s replay the night Neha was on call. The `checkout` logger has minimum level INFO. Its appenders are the console, with plain text, and a file, with JSON. The clock is fixed at 02:03:41 UTC on December 1, 2026, so the output is the same on every run. Follow two calls from `CheckoutService` as it places order A-1042.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'A dropped debug message, then one info message reaching two outputs',
        width: 800,
        height: 460,
        nodes: [rCode, rLogger, rConsole, rPlain, rFile, rJson],
        edges: [
          { id: 'code-logger', from: 'code', to: 'logger' },
          { id: 'logger-console', from: 'logger', to: 'console' },
          { id: 'console-plain', from: 'console', to: 'plain' },
          { id: 'logger-file', from: 'logger', to: 'file' },
          { id: 'file-json', from: 'file', to: 'json' },
        ],
        steps: [
          {
            title: 'A debug message',
            caption: 'The checkout code calls `debug("Placing order A-1042")`. Before the redesign, forty thousand lines like this one buried Arjun’s error.',
            focus: ['code', 'logger'],
            activeEdges: ['code-logger'],
            packets: [{ path: ['code', 'logger'], label: 'debug(msg)' }],
          },
          {
            title: 'Below the level: dropped',
            caption: 'DEBUG is less severe than INFO, so the logger returns at once. No record is built and no appender is called, like a desk dropping a small story before anyone writes it up. This early check is why disabled logging costs almost nothing.',
            focus: ['code', 'logger'],
            activeEdges: ['code-logger'],
            nodeState: { logger: { tone: 'warn', badge: 'dropped' } },
            packets: [{ path: ['logger', 'code'], label: 'return', tone: 'response' }],
            inspect: [{ label: 'level check', content: 'DEBUG.isAtLeast(INFO) -> false\nreturn', language: 'text' }],
          },
          {
            title: 'An info message',
            caption: 'The total is 22000 paise, or ₹220, so the order is valid. The code calls `info(...)` with a message about the placed order.',
            focus: ['code', 'logger'],
            activeEdges: ['code-logger'],
            packets: [{ path: ['code', 'logger'], label: 'info(msg)' }],
          },
          {
            title: 'Accepted: build the record',
            caption: 'INFO is at least INFO. The logger reads the clock and builds one immutable `LogRecord`. From here on, every appender sees this same object.',
            focus: ['logger'],
            nodeState: { logger: { tone: 'ok', badge: 'accepted' } },
            inspect: [{ label: 'LogRecord', content: RECORD, language: 'text' }],
          },
          {
            title: 'First appender',
            caption: 'The logger calls `append(record)` on its first appender, the console.',
            focus: ['logger', 'console'],
            activeEdges: ['logger-console'],
            packets: [{ path: ['logger', 'console'], label: 'append(record)', tone: 'data' }],
          },
          {
            title: 'Ask for a line',
            caption: 'The console appender does not know any format. It asks its formatter.',
            focus: ['console', 'plain'],
            activeEdges: ['console-plain'],
            packets: [{ path: ['console', 'plain'], label: 'format(record)' }],
          },
          {
            title: 'A plain line comes back',
            caption: 'The plain formatter returns the time, the level padded to five characters, the logger name and the message.',
            focus: ['console', 'plain'],
            activeEdges: ['console-plain'],
            packets: [{ path: ['plain', 'console'], label: 'line', tone: 'response' }],
          },
          {
            title: 'Printed',
            caption: 'The console appender prints the line on standard output. In the real output it is a single line.',
            focus: ['console'],
            nodeState: { console: { tone: 'ok', badge: 'printed' } },
            inspect: [{ label: 'Console', content: PLAIN_LINE, language: 'text' }],
          },
          {
            title: 'Second appender',
            caption: 'The logger moves on to the next appender in its list, the file, with the very same record.',
            focus: ['logger', 'file'],
            activeEdges: ['logger-file'],
            packets: [{ path: ['logger', 'file'], label: 'append(record)', tone: 'data' }],
          },
          {
            title: 'A JSON line',
            caption: 'The file appender asks its own formatter, which turns the same record into JSON.',
            focus: ['file', 'json'],
            activeEdges: ['file-json'],
            packets: [
              { path: ['file', 'json'], label: 'format(record)' },
              { path: ['json', 'file'], label: 'line', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Written to the file',
            caption: 'The file appender adds the line, plus a line break, to the end of the file.',
            focus: ['file'],
            nodeState: { file: { tone: 'ok', badge: 'written' } },
            inspect: [{ label: 'app.log', content: JSON_LINE, language: 'text' }],
          },
          {
            title: 'Back to checkout',
            caption: 'Both appenders are done, so `info` returns to the checkout code. One call became one record and two outputs, each in its own format.',
            focus: ['code', 'logger', 'console', 'file'],
            activeEdges: ['code-logger'],
            nodeState: { console: { tone: 'ok', badge: 'printed' }, file: { tone: 'ok', badge: 'written' } },
            packets: [{ path: ['logger', 'code'], label: 'return', tone: 'response' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Notice what the checkout code never learned: that a file, or JSON, exists.\n\n**The code says what happened. Everything else is somebody else’s job.**',
    },
    {
      kind: 'think',
      question: 'Why does the logger check the level before building the `LogRecord`, rather than letting each appender decide?',
      answer: 'Because most log calls in a running system are disabled. A service may run with level INFO while thousands of DEBUG calls happen every second. Checking first makes each of those a single comparison: no clock read, no object, no loop over appenders. If the check lived in the appenders, every disabled call would still build a record and visit every appender just to throw the work away.',
    },
    { kind: 'heading', text: 'Code' },
    {
      kind: 'text',
      text: 'We’ll build from the bottom up, so each block uses only types you’ve already seen. First, the levels. In Java, every enum has a `compareTo` method that compares constants by the order they’re declared in. So declaring them from least to most severe is all `isAtLeast` needs. The TypeScript tab uses a union of strings plus a small `severity` function for the same job.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'LogLevel.java',
      caption: 'The five levels, least severe first.',
      code: `public enum LogLevel {
    DEBUG, INFO, WARN, ERROR, FATAL;

    public boolean isAtLeast(LogLevel other) {
        return compareTo(other) >= 0;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'logLevel.ts',
          code: `type LogLevel = 'DEBUG' | 'INFO' | 'WARN' | 'ERROR' | 'FATAL';

function severity(level: LogLevel): number {
  switch (level) {
    case 'DEBUG':
      return 0;
    case 'INFO':
      return 1;
    case 'WARN':
      return 2;
    case 'ERROR':
      return 3;
    case 'FATAL':
      return 4;
  }
}

function isAtLeast(level: LogLevel, other: LogLevel): boolean {
  return severity(level) >= severity(other);
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'So `WARN.isAtLeast(INFO)` is true and `DEBUG.isAtLeast(INFO)` is false. That one comparison is the whole filtering rule.\n\nNext, the record: the story as the desk wrote it down. It’s pure data that never changes, so a Java `record` fits exactly. It generates the constructor, accessor methods such as `level()`, and `equals` and `hashCode`. The TypeScript tab uses an interface with `readonly` fields, created as a plain object.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'LogRecord.java',
      caption: 'One log event, immutable.',
      code: `import java.time.Instant;

public record LogRecord(Instant timestamp, LogLevel level, String loggerName, String message) {
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'logRecord.ts',
          code: `interface LogRecord {
  readonly timestamp: Date;
  readonly level: LogLevel;
  readonly loggerName: string;
  readonly message: string;
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The formatter contract is one method. Each implementation is one style of turning a record into text, like the ticker’s style and the website’s. That’s the [Strategy](lesson:strategy) pattern: you choose the algorithm by plugging in an object.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Formatter.java',
      caption: 'How a record becomes text.',
      code: `public interface Formatter {
    String format(LogRecord record);
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'formatter.ts',
          code: `interface Formatter {
  format(record: LogRecord): string;
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The plain formatter shows the time in UTC, the level padded to five characters so the messages line up, the logger name and the message. A `DateTimeFormatter` is immutable and safe to share, so one `static final` instance serves every call.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'PlainFormatter.java',
      caption: 'A short line for people to read.',
      code: `import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;

public class PlainFormatter implements Formatter {
    private static final DateTimeFormatter TIME =
            DateTimeFormatter.ofPattern("HH:mm:ss").withZone(ZoneOffset.UTC);

    @Override
    public String format(LogRecord record) {
        return String.format("%s %-5s %s - %s",
                TIME.format(record.timestamp()), record.level(), record.loggerName(), record.message());
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'plainFormatter.ts',
          code: `class PlainFormatter implements Formatter {
  format(record: LogRecord): string {
    const time = record.timestamp.toISOString().slice(11, 19); // HH:mm:ss in UTC
    return \`\${time} \${record.level.padEnd(5)} \${record.loggerName} - \${record.message}\`;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The JSON formatter must escape quotes, backslashes and control characters inside strings, or a message containing `"` would break the line. TypeScript gets this from `JSON.stringify`. The JDK has no JSON library, so the Java version escapes by hand. In a real project you would use a JSON library such as Jackson.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'JsonFormatter.java',
      caption: 'One JSON object per line, for log search tools.',
      code: String.raw`public class JsonFormatter implements Formatter {
    private static final DateTimeFormatter ISO_MILLIS =
            DateTimeFormatter.ofPattern("yyyy-MM-dd'T'HH:mm:ss.SSS'Z'").withZone(ZoneOffset.UTC);

    @Override
    public String format(LogRecord record) {
        return "{\"timestamp\":" + quote(ISO_MILLIS.format(record.timestamp()))
                + ",\"level\":" + quote(record.level().name())
                + ",\"logger\":" + quote(record.loggerName())
                + ",\"message\":" + quote(record.message()) + "}";
    }

    private static String quote(String text) {
        StringBuilder out = new StringBuilder("\"");
        for (char c : text.toCharArray()) {
            switch (c) {
                case '"' -> out.append("\\\"");
                case '\\' -> out.append("\\\\");
                case '\n' -> out.append("\\n");
                case '\r' -> out.append("\\r");
                case '\t' -> out.append("\\t");
                default -> {
                    if (c < 0x20) {
                        out.append(String.format("\\u%04x", (int) c));
                    } else {
                        out.append(c);
                    }
                }
            }
        }
        return out.append('"').toString();
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'jsonFormatter.ts',
          code: `class JsonFormatter implements Formatter {
  format(record: LogRecord): string {
    return JSON.stringify({
      timestamp: record.timestamp.toISOString(),
      level: record.level,
      logger: record.loggerName,
      message: record.message,
    });
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Now the destinations. The appender contract is as small as the formatter’s.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Appender.java',
      caption: 'Where a record goes.',
      code: `public interface Appender {
    void append(LogRecord record);
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'appender.ts',
          code: `interface Appender {
  append(record: LogRecord): void;
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The console appender receives its formatter through the constructor. It does not create one itself, so the same class can print plain text in development and JSON in a container.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'ConsoleAppender.java',
      caption: 'Prints each record as one line.',
      code: `public class ConsoleAppender implements Appender {
    private final Formatter formatter;

    public ConsoleAppender(Formatter formatter) {
        this.formatter = formatter;
    }

    @Override
    public void append(LogRecord record) {
        System.out.println(formatter.format(record));
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'consoleAppender.ts',
          code: `class ConsoleAppender implements Appender {
  private readonly formatter: Formatter;

  constructor(formatter: Formatter) {
    this.formatter = formatter;
  }

  append(record: LogRecord): void {
    console.log(this.formatter.format(record));
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The logger is the heart of the design: the news desk itself. It filters by level, writes the story down once as a record, and sends that record to every outlet. The five short methods, `debug` to `fatal`, are there so calling code reads naturally.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Logger.java',
      caption: 'Filters by level, builds the record, fans it out.',
      code: `import java.time.Clock;
import java.util.List;
import java.util.Objects;

public class Logger {
    private final String name;
    private final LogLevel minLevel;
    private final List<Appender> appenders;
    private final Clock clock;

    public Logger(String name, LogLevel minLevel, List<Appender> appenders, Clock clock) {
        this.name = Objects.requireNonNull(name, "name");
        this.minLevel = Objects.requireNonNull(minLevel, "minLevel");
        this.appenders = List.copyOf(appenders);
        this.clock = Objects.requireNonNull(clock, "clock");
    }

    public void debug(String message) { log(LogLevel.DEBUG, message); }
    public void info(String message) { log(LogLevel.INFO, message); }
    public void warn(String message) { log(LogLevel.WARN, message); }
    public void error(String message) { log(LogLevel.ERROR, message); }
    public void fatal(String message) { log(LogLevel.FATAL, message); }

    public boolean isEnabled(LogLevel level) {
        return level.isAtLeast(minLevel);
    }

    public void log(LogLevel level, String message) {
        if (!isEnabled(level)) {
            return; // cheap: no clock read, no record, no appenders
        }
        LogRecord record = new LogRecord(clock.instant(), level, name, message);
        for (Appender appender : appenders) {
            try {
                appender.append(record);
            } catch (RuntimeException e) {
                System.err.println("Appender failed: " + e.getMessage());
            }
        }
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'logger.ts',
          code: `class Logger {
  private readonly name: string;
  private readonly minLevel: LogLevel;
  private readonly appenders: readonly Appender[];
  private readonly now: () => Date;

  constructor(name: string, minLevel: LogLevel, appenders: readonly Appender[], now: () => Date) {
    this.name = name;
    this.minLevel = minLevel;
    this.appenders = [...appenders];
    this.now = now;
  }

  debug(message: string): void { this.log('DEBUG', message); }
  info(message: string): void { this.log('INFO', message); }
  warn(message: string): void { this.log('WARN', message); }
  error(message: string): void { this.log('ERROR', message); }
  fatal(message: string): void { this.log('FATAL', message); }

  isEnabled(level: LogLevel): boolean {
    return isAtLeast(level, this.minLevel);
  }

  log(level: LogLevel, message: string): void {
    if (!this.isEnabled(level)) {
      return; // cheap: no clock read, no record, no appenders
    }
    const record: LogRecord = { timestamp: this.now(), level, loggerName: this.name, message };
    for (const appender of this.appenders) {
      try {
        appender.append(record);
      } catch (e) {
        console.error(\`Appender failed: \${e instanceof Error ? e.message : String(e)}\`);
      }
    }
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Notice three things.\n\n**The level check comes first.** `log` returns before reading the clock or building anything.\n\n**One broken appender doesn’t stop the others.** If the file appender throws because the disk is full, the logger reports it on the error stream and moves on. Logging must never be the reason an order fails.\n\n**The clock is injected.** Java passes a `java.time.Clock`; TypeScript passes a function that returns the current `Date`. Tests can fix the time, as the demo does. [Designing for testability](lesson:designing-for-testability) explains this seam.',
    },
    {
      kind: 'text',
      text: 'The factory is built once, at startup, with the configuration. `getLogger` creates a logger the first time a name is asked for and returns the same one after that. A `ConcurrentHashMap` makes this safe when several threads ask at once: its `computeIfAbsent` creates at most one logger per name.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'LoggerFactory.java',
      caption: 'One logger per name, all sharing the configuration.',
      code: `import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

public class LoggerFactory {
    private final LogLevel rootLevel;
    private final List<Appender> appenders;
    private final Clock clock;
    private final Map<String, Logger> loggers = new ConcurrentHashMap<>();

    public LoggerFactory(LogLevel rootLevel, List<Appender> appenders, Clock clock) {
        this.rootLevel = rootLevel;
        this.appenders = List.copyOf(appenders);
        this.clock = clock;
    }

    public Logger getLogger(String name) {
        return loggers.computeIfAbsent(name, n -> new Logger(n, rootLevel, appenders, clock));
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'loggerFactory.ts',
          code: `class LoggerFactory {
  private readonly rootLevel: LogLevel;
  private readonly appenders: readonly Appender[];
  private readonly now: () => Date;
  private readonly loggers = new Map<string, Logger>();

  constructor(rootLevel: LogLevel, appenders: readonly Appender[], now: () => Date = () => new Date()) {
    this.rootLevel = rootLevel;
    this.appenders = [...appenders];
    this.now = now;
  }

  getLogger(name: string): Logger {
    let logger = this.loggers.get(name);
    if (logger === undefined) {
      logger = new Logger(name, this.rootLevel, this.appenders, this.now);
      this.loggers.set(name, logger);
    }
    return logger;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Now the checkout service from Arjun’s night, rebuilt. It receives a `Logger` in its constructor, the reporter’s phone line to the desk. It says what happened and how serious it is, and nothing else.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'CheckoutService.java',
      caption: 'After: the business code only reports events.',
      code: `public class CheckoutService {
    private final Logger log;

    public CheckoutService(Logger log) {
        this.log = log;
    }

    public void placeOrder(String orderId, long totalPaise) {
        log.debug("Placing order " + orderId);
        if (totalPaise <= 0) {
            log.error("Invalid total for " + orderId + ": " + totalPaise);
            return;
        }
        log.info("Order " + orderId + " placed, total " + totalPaise + " paise");
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'checkoutService.ts',
          code: `class CheckoutService {
  private readonly log: Logger;

  constructor(log: Logger) {
    this.log = log;
  }

  placeOrder(orderId: string, totalPaise: number): void {
    this.log.debug(\`Placing order \${orderId}\`);
    if (totalPaise <= 0) {
      this.log.error(\`Invalid total for \${orderId}: \${totalPaise}\`);
      return;
    }
    this.log.info(\`Order \${orderId} placed, total \${totalPaise} paise\`);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Put it next to the first version. The three lines are the same events, but the hand-typed `"DEBUG"` and `"ERROR"` words became method calls. Whether DEBUG lines print, and where the rest go, is now decided elsewhere, without touching this class.\n\nLast, a second destination. Adding it is one new class: no line of `Logger`, `LoggerFactory` or `CheckoutService` changes. That’s the [Open/closed principle](lesson:open-closed) at work.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'FileAppender.java',
      caption: 'Adds each record as one line at the end of a file.',
      code: `import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardOpenOption;

public class FileAppender implements Appender {
    private final Path file;
    private final Formatter formatter;

    public FileAppender(Path file, Formatter formatter) {
        this.file = file;
        this.formatter = formatter;
    }

    @Override
    public synchronized void append(LogRecord record) {
        String line = formatter.format(record) + System.lineSeparator();
        try {
            Files.writeString(file, line, StandardCharsets.UTF_8,
                    StandardOpenOption.CREATE, StandardOpenOption.APPEND);
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'fileAppender.ts',
          code: `import * as fs from 'node:fs';

class FileAppender implements Appender {
  private readonly file: string;
  private readonly formatter: Formatter;

  constructor(file: string, formatter: Formatter) {
    this.file = file;
    this.formatter = formatter;
  }

  append(record: LogRecord): void {
    fs.appendFileSync(this.file, this.formatter.format(record) + '\\n', 'utf8');
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'In Java, `append` is `synchronized`, so two threads can’t write their lines into the file at the same moment and mix them up. The method opens the file for every line, which keeps the example short. Real file appenders keep the file open and buffer their writes.\n\nTime to wire it all up. The demo is the composition root: the one place that builds the objects and connects them. It fixes the clock so the output is repeatable, places one good order and one with a zero total, and prints the log file at the end.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Main.java',
      caption: 'Wiring and output. The comments show what it prints.',
      code: `public class Main {
    public static void main(String[] args) throws IOException {
        Clock clock = Clock.fixed(Instant.parse("2026-12-01T02:03:41Z"), ZoneOffset.UTC);
        Path logFile = Files.createTempFile("app", ".log");
        LoggerFactory factory = new LoggerFactory(
                LogLevel.INFO,
                List.of(new ConsoleAppender(new PlainFormatter()),
                        new FileAppender(logFile, new JsonFormatter())),
                clock);

        CheckoutService checkout = new CheckoutService(factory.getLogger("checkout"));
        checkout.placeOrder("A-1042", 22000);
        checkout.placeOrder("A-1043", 0);
        System.out.println(factory.getLogger("checkout") == factory.getLogger("checkout"));

        System.out.println("--- app.log ---");
        Files.readAllLines(logFile).forEach(System.out::println);
    }
}
// 02:03:41 INFO  checkout - Order A-1042 placed, total 22000 paise
// 02:03:41 ERROR checkout - Invalid total for A-1043: 0
// true
// --- app.log ---
// {"timestamp":"2026-12-01T02:03:41.000Z","level":"INFO","logger":"checkout","message":"Order A-1042 placed, total 22000 paise"}
// {"timestamp":"2026-12-01T02:03:41.000Z","level":"ERROR","logger":"checkout","message":"Invalid total for A-1043: 0"}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'main.ts',
          code: `import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';

const logFile = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'logs-')), 'app.log');
const factory = new LoggerFactory(
  'INFO',
  [new ConsoleAppender(new PlainFormatter()), new FileAppender(logFile, new JsonFormatter())],
  () => new Date('2026-12-01T02:03:41Z'),
);

const checkout = new CheckoutService(factory.getLogger('checkout'));
checkout.placeOrder('A-1042', 22000);
checkout.placeOrder('A-1043', 0);
console.log(factory.getLogger('checkout') === factory.getLogger('checkout'));

console.log('--- app.log ---');
console.log(fs.readFileSync(logFile, 'utf8').trimEnd());
// 02:03:41 INFO  checkout - Order A-1042 placed, total 22000 paise
// 02:03:41 ERROR checkout - Invalid total for A-1043: 0
// true
// --- app.log ---
// {"timestamp":"2026-12-01T02:03:41.000Z","level":"INFO","logger":"checkout","message":"Order A-1042 placed, total 22000 paise"}
// {"timestamp":"2026-12-01T02:03:41.000Z","level":"ERROR","logger":"checkout","message":"Invalid total for A-1043: 0"}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** Each order made a DEBUG call, and neither DEBUG line appears anywhere: the logger dropped them before building a record. The INFO and ERROR lines each appear twice, once per appender, in two formats made from one record. Asking for `checkout` twice returned the same logger, so `==` printed `true`. Both versions print the same six lines.\n\nLook at the two ERROR lines. They’re the line Neha found that night, once for people and once for the search tool: a time, a level, a logger name and a message.\n\n**A log line earns its keep at 2 am, when someone needs to find it fast.**',
    },
    { kind: 'heading', text: 'Design decisions and patterns' },
    {
      kind: 'table',
      columns: ['Decision', 'Pattern or principle', 'Why'],
      rows: [
        ['Formats behind a `Formatter` interface', '[Strategy](lesson:strategy)', 'Swap plain text for JSON without touching appenders'],
        ['The logger sends each record to a list of appenders', 'Observer-like fan-out (see [Observer](lesson:observer))', 'Any number of destinations; the logger knows none of them by class'],
        ['Appenders and formatters passed in, not created inside', '[Dependency injection](lesson:dependency-inversion)', 'Configuration decides; tests pass fakes'],
        ['`LogRecord` is immutable', '[Value object](lesson:entities-and-value-objects)', 'Safe to share between appenders and threads'],
        ['`getLogger` caches one logger per name', 'Factory with a cache', 'Same name, same object; no duplicate configuration'],
        ['Level check before any work', 'Fail fast, cheaply', 'Disabled calls cost one comparison'],
        ['Appender failures caught in the logger', 'Error isolation', 'One broken output never breaks the request or the other outputs'],
      ],
    },
    {
      kind: 'text',
      text: '**Singleton or injection?** Real libraries usually offer a static entry point. With SLF4J, a class writes `LoggerFactory.getLogger(...)` with no setup, and Logback’s manual promises that calling it "with the same name will always return a reference to the exact same logger object." This is one of the few places where global access is widely accepted. Logging is needed everywhere, and its output does not change what the program computes.\n\nThe cost is the usual cost of a [Singleton](lesson:singleton): hidden configuration and harder tests. This design keeps the factory a normal object, created in the composition root. If you want a static shortcut, add one holder that delegates to that object, and keep injecting loggers into classes you want to test.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'The same shape in real libraries',
      text: 'In Logback, the levels are TRACE, DEBUG, INFO, WARN and ERROR. The manual states the filtering rule: a request of level *p* to a logger of level *q* "is enabled if p >= q". It calls a destination an appender, says "More than one appender can be attached to a logger", and gives formatting to a layout.\n\nJava’s built-in `java.util.logging` has the same parts under other names. It has a `Logger`, a `LogRecord`, `Handler` classes such as `ConsoleHandler` and `FileHandler`, and `Formatter` classes such as `SimpleFormatter` and `XMLFormatter`. Its levels run from SEVERE down to FINEST. SLF4J itself is a facade: its manual says it "allows the end-user to plug in the desired logging framework at deployment time."',
    },
    {
      kind: 'table',
      caption: 'Our names and theirs.',
      columns: ['This design', 'Logback (via SLF4J)', 'java.util.logging'],
      rows: [
        ['`Logger`', '`Logger`', '`Logger`'],
        ['`LogRecord`', '`ILoggingEvent`', '`LogRecord`'],
        ['`Appender`', 'Appender', '`Handler`'],
        ['`Formatter`', 'Layout', '`Formatter`'],
        ['`LogLevel`: DEBUG to FATAL', 'TRACE to ERROR (no FATAL)', 'FINEST to SEVERE'],
      ],
    },
    {
      kind: 'text',
      text: 'The FATAL level is worth a note. SLF4J deliberately leaves it out. Its FAQ suggests marking an especially serious error with a marker, a tag on the log call, which "can be named "FATAL" or any other name to your liking." Keep FATAL if your requirements ask for it, as these did, but know that many teams use ERROR as the top level.',
    },
    { kind: 'heading', text: 'Concurrency and edge cases' },
    {
      kind: 'list',
      items: [
        '**Shared loggers.** A `Logger` has only `final` fields and a copied, unmodifiable list, so many threads can call it at once without a lock.',
        '**Interleaved lines.** Two threads writing to one file at the same moment could mix their bytes. `FileAppender.append` is `synchronized` for that reason.',
        '**Cost of disabled messages.** `log.debug("Placing order " + orderId)` builds its string *before* the call, even when DEBUG is off. SLF4J’s answer is placeholders: `logger.debug("The entry is {}.", entry)` formats only if the level is enabled. Its FAQ reports this form beats concatenation "by a factor of at least 30" for disabled statements.',
        '**Failing outputs.** A full disk makes `FileAppender` throw. The logger catches it, reports it on the error stream, and carries on with the other appenders.',
        '**Messages with quotes or newlines.** A message containing `"` or a line break would corrupt JSON or fake an extra log line. The JSON formatter escapes them.',
        '**Slow outputs.** A slow disk or network makes every logging call slow, because `append` runs on the caller’s thread. That is what async logging fixes.',
      ],
    },
    {
      kind: 'text',
      text: 'Here’s the full-disk case step by step, with the same two appenders as the demo.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The disk is full: one appender fails, the order doesn’t',
        width: 800,
        height: 400,
        nodes: [fCode, fLogger, fConsole, fFile],
        edges: [
          { id: 'code-logger', from: 'code', to: 'logger' },
          { id: 'logger-console', from: 'logger', to: 'console' },
          { id: 'logger-file', from: 'logger', to: 'file' },
        ],
        steps: [
          {
            title: 'The disk is full',
            caption: 'Same logger, same two appenders, but the disk that holds `app.log` has no space left. The checkout code places order A-1042, a valid ₹220 order.',
            focus: ['code', 'logger', 'console', 'file'],
            nodeState: { file: { tone: 'warn', badge: 'disk full' } },
          },
          {
            title: 'An info message',
            caption: 'The total is fine, so the code calls `info(...)`, just as in the demo.',
            focus: ['code', 'logger'],
            activeEdges: ['code-logger'],
            packets: [{ path: ['code', 'logger'], label: 'info(msg)' }],
          },
          {
            title: 'Accepted: build the record',
            caption: 'INFO is at least INFO, so the logger reads the clock and builds the same record as before.',
            focus: ['logger'],
            nodeState: { logger: { tone: 'ok', badge: 'accepted' } },
            inspect: [{ label: 'LogRecord', content: RECORD, language: 'text' }],
          },
          {
            title: 'The console prints it',
            caption: 'The first appender in the list, the console, formats and prints the line exactly as before.',
            focus: ['logger', 'console'],
            activeEdges: ['logger-console'],
            nodeState: { console: { tone: 'ok', badge: 'printed' } },
            packets: [{ path: ['logger', 'console'], label: 'append(record)', tone: 'data' }],
            inspect: [{ label: 'Console', content: PLAIN_LINE, language: 'text' }],
          },
          {
            title: 'The file write fails',
            caption: 'The file appender formats its JSON line, but `Files.writeString` fails: there’s no space left on the device. The appender wraps the `IOException` in an `UncheckedIOException` and throws it.',
            focus: ['logger', 'file'],
            activeEdges: ['logger-file'],
            nodeState: { file: { tone: 'error', badge: 'write failed' } },
            packets: [{ path: ['logger', 'file'], label: 'append(record)', tone: 'data' }],
          },
          {
            title: 'The exception comes back',
            caption: 'The exception travels back to the logger’s loop, the code that called `append`.',
            focus: ['logger', 'file'],
            activeEdges: ['logger-file'],
            nodeState: { file: { tone: 'error', badge: 'write failed' } },
            packets: [{ path: ['file', 'logger'], label: 'exception', tone: 'error' }],
          },
          {
            title: 'Caught and reported',
            caption: 'The `catch` inside the loop prints one line on the error stream, and the loop carries on. Had the file come first in the list, the console would still have printed.',
            focus: ['logger'],
            nodeState: { logger: { tone: 'warn', badge: 'caught' } },
            inspect: [{ label: 'System.err (on Linux)', content: 'Appender failed: java.io.IOException: No space left on device', language: 'text' }],
          },
          {
            title: 'The order still goes through',
            caption: '`info` returns normally, and `placeOrder` finishes as if nothing went wrong. The console has the line, and only the file missed it. A full disk cost one log line, not one order.',
            focus: ['code', 'logger', 'console', 'file'],
            activeEdges: ['code-logger'],
            nodeState: { console: { tone: 'ok', badge: 'printed' }, file: { tone: 'error', badge: 'line missed' } },
            packets: [{ path: ['logger', 'code'], label: 'return', tone: 'response' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**Async logging.** An asynchronous appender is a [Decorator](lesson:decorator): it implements `Appender`, wraps another appender, and puts each record on a queue instead of writing it. A background thread takes records off the queue and passes them to the wrapped appender. The caller returns at once. This is the [producer-consumer](lesson:concurrency-patterns) shape.\n\nThe queue forces a choice when it fills up. Logback’s `AsyncAppender` documents its defaults. The queue holds 256 events. When less than 20% of it is free, it drops TRACE, DEBUG and INFO events, "keeping only events of level WARN and ERROR". When it is completely full, it blocks the logging thread unless `neverBlock` is set. It must also be stopped when the application shuts down, so it can flush the queue and end its worker thread.',
    },
    { kind: 'heading', text: 'Extensions' },
    {
      kind: 'list',
      items: [
        '**A level per logger.** Let the factory take a map such as `{"payment": DEBUG}` and use it when creating that logger, falling back to `rootLevel`. Turning on detail for one component is the most common request in production.',
        '**A level per appender.** Give each appender its own minimum, so the console shows WARN and above while the file keeps INFO. A small wrapper appender that checks the level and delegates does it without changing the existing classes.',
        '**Exceptions.** Add an optional `Throwable` to `LogRecord` and an `error(String, Throwable)` method, and let formatters print the stack trace.',
        '**Lazy messages.** Add overloads that take a `Supplier<String>` in Java or a function in TypeScript, called only when the level is enabled.',
        '**File rotation.** A `RollingFileAppender` that starts a new file each day or at a size limit is just another `Appender`.',
      ],
    },
    {
      kind: 'think',
      question: 'A teammate proposes `Logger` subclasses instead: `ConsoleJsonLogger`, `FileJsonLogger`, `ConsolePlainLogger`, and so on. What goes wrong?',
      answer: 'The number of classes multiplies. Two destinations and two formats need four subclasses. Adding a third format needs two more, and a network destination then needs one more for every format. It also cannot express "console and file at once" without yet more classes. Separating the three decisions into their own types keeps each one independent: destinations, formats and levels combine at run time from a handful of small classes. This is [Composition over inheritance](lesson:composition-over-inheritance).',
    },
  ],
  takeaways: [
    'A logging framework separates what happened (the call), which messages to keep (levels), where they go (appenders) and how they look (formatters).',
    'Check the level first, before reading the clock or building a record, so disabled messages cost almost nothing.',
    'One immutable `LogRecord` fans out to every appender, and each appender uses its own formatter, a Strategy.',
    'Inject loggers and their configuration from one composition root, and inject the clock so tests get repeatable output.',
    'An appender that fails must not break the request or the other appenders. A slow one can be wrapped in an async appender, at the cost of possibly dropping messages.',
  ],
  explainIt:
    'I would split logging into a `Logger` that application code calls, an immutable `LogRecord`, an `Appender` interface for destinations and a `Formatter` interface for the text format. The logger checks its minimum level before doing any work, so disabled calls are almost free. An accepted message becomes one record that goes to every appender, and each appender asks its own formatter for a line, like one news story shown as a ticker and as an article. So the console can print plain text while a file stores JSON. A `LoggerFactory`, built once at startup, holds the configuration and returns one logger per name, and the clock is injected for repeatable tests. A failing appender is reported and skipped, and a slow one can be wrapped in an async appender.',
  references: [
    {
      title: 'Chapter 2: Architecture',
      url: 'https://logback.qos.ch/manual/architecture.html',
      source: 'Logback manual',
      note: 'Loggers, levels, appenders and layouts in a production framework, with the selection rule.',
    },
    {
      title: 'Appenders: Async and Sifting',
      url: 'https://logback.qos.ch/manual/appenders-async-sift.html',
      source: 'Logback manual',
      note: 'How an asynchronous appender queues events, and what it drops or blocks when the queue fills.',
    },
    {
      title: 'Frequently Asked Questions about SLF4J',
      url: 'https://www.slf4j.org/faq.html',
      source: 'SLF4J',
      note: 'Why there is no FATAL level, and why placeholder messages are faster than concatenation.',
    },
    {
      title: 'Package java.util.logging',
      url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.logging/java/util/logging/package-summary.html',
      source: 'Oracle Java API documentation',
      note: 'The JDK’s built-in logger: Logger, LogRecord, Handler, Formatter and Level.',
    },
  ],
});
