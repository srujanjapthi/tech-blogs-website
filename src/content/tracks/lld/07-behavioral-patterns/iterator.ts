import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 0: the first version hands out its list ---------- */

const bScreen: DiagramNode = {
  id: 'screen',
  label: 'Player screen',
  sublabel: 'lists the songs',
  kind: 'generic',
  x: 110,
  y: 70,
  w: 160,
  info: 'The screen that shows the songs in Priya’s playlist. It only needs to read them.',
};

const bClear: DiagramNode = {
  id: 'clear',
  label: 'Clear queue',
  sublabel: 'a teammate’s button',
  kind: 'generic',
  x: 110,
  y: 340,
  w: 170,
  info: 'A button written a month later by a teammate, who thought `getSongs()` returned a temporary queue.',
};

const bMix: DiagramNode = {
  id: 'mix',
  label: 'mix: Playlist',
  sublabel: 'first version',
  kind: 'object',
  x: 400,
  y: 205,
  w: 160,
  info: 'The first-version playlist. Its `getSongs()` returns the very list it stores, not a copy.',
};

const bSongs: DiagramNode = {
  id: 'songs',
  label: 'songs: ArrayList<Song>',
  kind: 'object',
  x: 660,
  y: 205,
  w: 220,
  info: 'The playlist’s private list. Once `getSongs()` hands it out, every caller holds the same object.',
};

/* ---------- Diagram 3: removing during a walk ---------- */

const mCode: DiagramNode = {
  id: 'code',
  label: 'Your code',
  sublabel: 'the loop',
  kind: 'generic',
  x: 110,
  y: 190,
  w: 150,
  info: 'The loop that walks the titles and removes "Too Loud" when it meets it.',
};

const mIt: DiagramNode = {
  id: 'it',
  label: 'it: Iterator<String>',
  kind: 'object',
  x: 400,
  y: 80,
  w: 200,
  info: 'The iterator `ArrayList` hands out. It keeps a position, `cursor`, and `expectedModCount`: the list’s change counter as it was when the walk started.',
};

const mTitles: DiagramNode = {
  id: 'titles',
  label: 'titles: ArrayList<String>',
  kind: 'object',
  x: 400,
  y: 300,
  w: 240,
  info: 'The list being walked. Every add or remove bumps its change counter, `modCount`.',
};

/* ---------- Diagram 1: the structure, built up ---------- */

const cSong: DiagramNode = {
  id: 'song',
  label: 'Song',
  kind: 'class',
  x: 160,
  y: 450,
  members: ['- title: String', '- seconds: int'],
  info: '**Song**: one track, with a title and a length in seconds. Songs exist on their own: the same song can sit in many playlists.',
};

const cPlaylist0: DiagramNode = {
  id: 'pl0',
  label: 'Playlist',
  kind: 'class',
  x: 160,
  y: 260,
  members: ['- songs: List<Song>', '---', '+ add(song: Song): void'],
  info: '**Playlist**: Priya’s Commute Mix. It keeps its songs in a private list that no caller can see.',
};

const cPlaylist1: DiagramNode = {
  id: 'pl1',
  label: 'Playlist',
  kind: 'class',
  x: 160,
  y: 260,
  hidden: true,
  members: ['- songs: List<Song>', '---', '+ add(song: Song): void', '+ iterator(): Iterator<Song>'],
  info: '**Playlist** now implements `Iterable<Song>`. Its `iterator()` method creates a fresh `PlaylistIterator` each time it is called.',
};

const cPlaylist2: DiagramNode = {
  id: 'pl2',
  label: 'Playlist',
  kind: 'class',
  x: 160,
  y: 260,
  hidden: true,
  members: ['- songs: List<Song>', '---', '+ add(song: Song): void', '+ iterator(): Iterator<Song>', '+ shuffled(random: Random): Iterable<Song>'],
  info: '**Playlist** offers two walks: `iterator()` in order, and `shuffled(random)` in a random order. The songs are stored once; only the walk differs.',
};

const cIterator: DiagramNode = {
  id: 'iter',
  label: 'Iterator<T>',
  kind: 'class',
  stereotype: 'interface',
  x: 580,
  y: 62,
  hidden: true,
  members: ['+ hasNext(): boolean', '+ next(): T'],
  info: '**Iterator** (Java’s `java.util.Iterator`): the walking contract, like the Next button. `hasNext()` asks whether another element is left, and `next()` returns it and moves forward.',
};

const cIterable: DiagramNode = {
  id: 'iterable',
  label: 'Iterable<T>',
  kind: 'class',
  stereotype: 'interface',
  x: 170,
  y: 62,
  hidden: true,
  members: ['+ iterator(): Iterator<T>'],
  info: '**Iterable** (Java’s `java.lang.Iterable`): anything that can hand out an iterator. Implementing it lets an object be used in a for-each loop.',
};

const cPlaylistIterator: DiagramNode = {
  id: 'pit',
  label: 'PlaylistIterator',
  kind: 'class',
  x: 480,
  y: 260,
  hidden: true,
  members: ['- songs: List<Song>', '- index: int', '---', '+ hasNext(): boolean', '+ next(): Song'],
  info: '**PlaylistIterator** walks the songs in order. Its only state is a position, `index`: the “Song 3 of 12” on the screen, counted from 0.',
};

const cShuffleIterator: DiagramNode = {
  id: 'shuf',
  label: 'ShuffleIterator',
  kind: 'class',
  x: 690,
  y: 260,
  hidden: true,
  members: ['- songs: List<Song>', '- order: int[]', '- position: int', '---', '+ hasNext(): boolean', '+ next(): Song'],
  info: '**ShuffleIterator** is the Shuffle button. It shuffles a list of positions once, then visits each song exactly once.',
};

/* ---------- Diagram 2: one for-each loop, call by call ---------- */

const rCode: DiagramNode = {
  id: 'code',
  label: 'Your code',
  sublabel: 'the for-each loop',
  kind: 'generic',
  x: 100,
  y: 190,
  w: 160,
  info: 'The loop `for (Song song : mix)`. The compiler turns it into calls to `iterator()`, `hasNext()` and `next()`.',
};

const rPlaylist: DiagramNode = {
  id: 'mix',
  label: 'mix: Playlist',
  kind: 'object',
  x: 380,
  y: 80,
  w: 160,
  info: 'Priya’s playlist object. It holds three songs in a private list and creates iterators on request.',
};

const rIterator: DiagramNode = {
  id: 'it',
  label: 'it: PlaylistIterator',
  kind: 'object',
  x: 380,
  y: 300,
  w: 200,
  hidden: true,
  info: 'An iterator created for this one loop. It remembers how far the loop has got. Another loop would get its own iterator with its own position.',
};

const rSongs: DiagramNode = {
  id: 'songs',
  label: 'songs: ArrayList<Song>',
  kind: 'object',
  x: 670,
  y: 190,
  w: 220,
  info: 'The private list inside the playlist. Only the playlist and its iterator touch it. Your code never sees it.',
};

const LOOP_STATE = 'songs = [Monsoon Drive, Chai Break, Metro Lights]';

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'It is 8:40 in the morning. Priya gets on the metro, puts in her earphones and opens her Commute Mix. She taps Play, and the songs come in order. Two stations later she taps Shuffle. At the top, the app shows the playlist’s length: 13 min 55 s.\n\nThree features, one playlist: play in order, shuffle, add up the length. Each walks through the same songs. How should code walk through a collection that belongs to someone else? The first version takes the easy route. Let’s see where it hurts, starting with the song.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Song.java',
      caption: 'One track: a title and a length in seconds.',
      code: `public final class Song {
    private final String title;
    private final int seconds;

    public Song(String title, int seconds) {
        if (seconds <= 0) {
            throw new IllegalArgumentException("seconds must be positive: " + seconds);
        }
        this.title = title;
        this.seconds = seconds;
    }

    public String getTitle() {
        return title;
    }

    public int getSeconds() {
        return seconds;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'song.ts',
          code: `class Song {
  private readonly title: string;
  private readonly seconds: number;

  constructor(title: string, seconds: number) {
    if (!Number.isInteger(seconds) || seconds <= 0) {
      throw new RangeError(\`seconds must be a positive integer: \${seconds}\`);
    }
    this.title = title;
    this.seconds = seconds;
  }

  getTitle(): string {
    return this.title;
  }

  getSeconds(): number {
    return this.seconds;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'A song cannot change once made, and a length of zero or less is refused. Now the playlist. Notice that `getSongs()` returns the very list the playlist stores, not a copy.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Playlist.java',
      caption: 'The problem: the playlist gives away its insides.',
      code: `import java.util.ArrayList;
import java.util.List;

public class Playlist {
    private final List<Song> songs = new ArrayList<>();

    public void add(Song song) {
        songs.add(song);
    }

    public List<Song> getSongs() {
        return songs;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'playlist.ts',
          code: `class Playlist {
  private readonly songs: Song[] = [];

  add(song: Song): void {
    this.songs.push(song);
  }

  getSongs(): Song[] {
    return this.songs;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The player screen uses it to list the songs. A month later, a teammate’s Clear queue button grabs the same list and clears it, thinking it is a temporary queue.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'A caller walks the list by index, then wipes it.',
      code: `Playlist mix = new Playlist();
mix.add(new Song("Monsoon Drive", 214));
mix.add(new Song("Chai Break", 187));
mix.add(new Song("Metro Lights", 236));

List<Song> songs = mix.getSongs();
for (int i = 0; i < songs.size(); i++) {
    System.out.println(songs.get(i).getTitle());
}
songs.clear();                              // compiles, and empties the playlist
System.out.println(mix.getSongs().size());  // 0

// Output:
// Monsoon Drive
// Chai Break
// Metro Lights
// 0`,
      alternatives: [
        {
          language: 'ts',
          code: `const mix = new Playlist();
mix.add(new Song('Monsoon Drive', 214));
mix.add(new Song('Chai Break', 187));
mix.add(new Song('Metro Lights', 236));

const songs = mix.getSongs();
for (let i = 0; i < songs.length; i++) {
  console.log(songs[i].getTitle());
}
songs.length = 0; // compiles, and empties the playlist
console.log(mix.getSongs().length); // 0

// Output:
// Monsoon Drive
// Chai Break
// Metro Lights
// 0`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** The loop printed all three titles. Then one line of someone else’s code emptied Priya’s playlist. The playlist’s own methods never ran, so it had no chance to say no. Tomorrow on the metro, her Commute Mix is empty.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The first version gives its list away',
        width: 800,
        height: 400,
        nodes: [bScreen, bClear, bMix, bSongs],
        edges: [
          { id: 'b-screen-mix', from: 'screen', to: 'mix' },
          { id: 'b-clear-mix', from: 'clear', to: 'mix' },
          { id: 'b-mix-songs', from: 'mix', to: 'songs' },
          { id: 'b-screen-songs', from: 'screen', to: 'songs', hidden: true },
          { id: 'b-clear-songs', from: 'clear', to: 'songs', hidden: true },
        ],
        steps: [
          {
            title: 'A playlist and its list',
            caption: 'The playlist keeps three songs in a private list. So far, only the playlist holds a reference to it.',
            focus: ['mix', 'songs'],
            activeEdges: ['b-mix-songs'],
            inspect: [{ label: 'songs', content: '[Monsoon Drive, Chai Break, Metro Lights]', language: 'text' }],
          },
          {
            title: 'The screen asks for the songs',
            caption: 'The player screen wants to list the titles, so it calls `mix.getSongs()`.',
            focus: ['screen', 'mix'],
            activeEdges: ['b-screen-mix'],
            packets: [{ path: ['screen', 'mix'], label: 'getSongs()' }],
          },
          {
            title: 'It gets the list itself',
            caption: '`getSongs()` returns the very list the playlist stores, not a copy. The screen now holds a direct line to the playlist’s insides.',
            show: ['b-screen-songs'],
            focus: ['screen', 'mix', 'songs'],
            activeEdges: ['b-screen-mix', 'b-screen-songs'],
            packets: [{ path: ['mix', 'screen'], label: 'songs', tone: 'response' }],
          },
          {
            title: 'The screen reads by index',
            caption: 'The loop calls `get(i)` for positions 0, 1 and 2 and prints each title. It works, and it quietly assumes the list has a fast `get(i)`.',
            focus: ['screen', 'songs'],
            activeEdges: ['b-screen-songs'],
            packets: [{ path: ['screen', 'songs'], label: 'get(i)', tone: 'data' }],
            inspect: [{ label: 'Console', content: 'Monsoon Drive\nChai Break\nMetro Lights', language: 'text' }],
          },
          {
            title: 'A month later: Clear queue',
            caption: 'A teammate’s Clear queue button also calls `getSongs()`, thinking it gets a temporary queue. It receives the same list.',
            show: ['b-clear-songs'],
            focus: ['clear', 'mix', 'songs'],
            activeEdges: ['b-clear-mix', 'b-clear-songs'],
            packets: [
              { path: ['clear', 'mix'], label: 'getSongs()' },
              { path: ['mix', 'clear'], label: 'songs', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'One call empties the playlist',
            caption: 'The button calls `clear()` on the list itself. The playlist’s own methods never run, so it has no chance to say no.',
            focus: ['clear', 'songs', 'mix'],
            activeEdges: ['b-clear-songs'],
            nodeState: { songs: { tone: 'error', badge: 'empty' }, mix: { tone: 'warn', badge: 'never asked' } },
            packets: [{ path: ['clear', 'songs'], label: 'clear()', tone: 'error' }],
            inspect: [
              { label: 'songs', content: '[]', language: 'text' },
              { label: 'Console', content: 'Monsoon Drive\nChai Break\nMetro Lights\n0', language: 'text' },
            ],
          },
          {
            title: 'Three objects, one list',
            caption: 'Every caller that holds the list can clear, reorder or add to it, and every caller depends on how it is stored. The callers only needed the songs, one at a time.',
            focus: ['screen', 'clear', 'mix', 'songs'],
            activeEdges: ['b-mix-songs', 'b-screen-songs', 'b-clear-songs'],
            nodeState: { songs: { tone: 'error', badge: 'shared by three' } },
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'That is one of three problems.',
    },
    {
      kind: 'list',
      items: [
        '**Callers can break the playlist.** Anyone holding the list can clear, reorder or add to it, and the playlist cannot protect its rules. This breaks [Encapsulation](lesson:encapsulation).',
        '**Callers depend on the storage.** The loop assumes fast `get(i)`. Switch to a `LinkedList`, and each `get(i)` steps through the nodes one by one to reach position `i`, so the loop slows down badly. Switch to a tree, and the loop does not compile.',
        '**Walking logic is copied.** Every screen that wants shuffle writes its own shuffle. Fix a bug in one and the others keep it.',
      ],
    },
    {
      kind: 'text',
      text: 'The callers never needed the list. They needed the songs, one at a time, in some order. **Hand out a walk, not the list.**',
    },
    { kind: 'heading', text: 'The Next button' },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'The music player on your phone',
      text: 'You tap Next, and the next song plays. You never see how the app stores your playlist: a list, a database table, a file of song ids. The Next button is all you use.\n\nTap Shuffle, and the same songs come in a different order, while Next works exactly the same. At the bottom, the screen says “Song 3 of 12”: the player remembers where you are, not the playlist. A friend playing the same shared playlist can be on song 9. Neither of you moves the other’s place.',
    },
    {
      kind: 'table',
      caption: 'Every part of the music player has a partner in the design.',
      columns: ['On your phone', 'In the pattern', 'In the code'],
      rows: [
        ['The playlist you made', 'The **collection**', '`Playlist`'],
        ['The Next button', 'Next element, then move on', '`next()`'],
        ['Stopping after the last song', 'Is anything left?', '`hasNext()` is `false`'],
        ['“Song 3 of 12”', 'The walk’s **position**', '`index`'],
        ['Shuffle: same songs, new order', 'Another kind of walk', '`ShuffleIterator`'],
        ['You and a friend at different songs', 'Each walk has its own position', 'Each loop gets its own iterator'],
      ],
    },
    {
      kind: 'text',
      text: '**The playlist owns the songs. The player owns your place in them.**',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Iterator', meaning: 'An object that walks through a collection one element at a time and remembers where it is.' },
        { term: 'Iterable', meaning: 'A collection that can hand out iterators. In the classic pattern it is called the aggregate.' },
        { term: 'Traversal', meaning: 'One walk through all the elements of a collection, in some order.' },
        { term: 'Fail-fast iterator', meaning: 'An iterator that throws an exception as soon as it notices the collection was changed behind its back.' },
        { term: 'Generator', meaning: 'In JavaScript and TypeScript, a function marked `function*` that produces values one at a time with `yield`. Calling it returns an iterator.' },
      ],
    },
    { kind: 'heading', text: 'The pattern' },
    {
      kind: 'text',
      text: 'The idea is to move the walking out of the caller and the collection into a separate object, the way the player sits between you and the stored playlist. That object is the iterator: it owns the place. This is the **Iterator** pattern. *Design Patterns* (1994), the book by the "Gang of Four", gives its aim, here in plain words: visit the elements of a collection one after another without exposing how the collection stores them.\n\nThe pattern has four parts:',
    },
    {
      kind: 'list',
      items: [
        '**Iterator** (interface): the walking contract. In Java, `hasNext()` and `next()`.',
        '**Concrete iterator**: one way of walking, such as in order or shuffled. It keeps its own position.',
        '**Iterable** (interface): anything that can create an iterator. In Java, one method: `iterator()`.',
        '**Concrete collection**: the class that stores the elements, here `Playlist`. It creates the right iterator and keeps its storage private.',
      ],
    },
    {
      kind: 'text',
      text: 'Java ships both interfaces, `java.util.Iterator` and `java.lang.Iterable`, so the playlist implements those instead of inventing new ones. Both are generic: `T` stands for the element type, as [Generics](lesson:generics) explains. Here is the structure as it grows.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Iterator: the structure',
        width: 800,
        height: 520,
        nodes: [cSong, cPlaylist0, cPlaylist1, cPlaylist2, cIterator, cIterable, cPlaylistIterator, cShuffleIterator],
        edges: [
          { id: 'pl0-song', from: 'pl0', to: 'song', relation: 'aggregation', fromLabel: '1', toLabel: '0..*' },
          { id: 'pl1-song', from: 'pl1', to: 'song', relation: 'aggregation', fromLabel: '1', toLabel: '0..*', hidden: true },
          { id: 'pl2-song', from: 'pl2', to: 'song', relation: 'aggregation', fromLabel: '1', toLabel: '0..*', hidden: true },
          { id: 'pit-iter', from: 'pit', to: 'iter', relation: 'implements', hidden: true },
          { id: 'iterable-iter', from: 'iterable', to: 'iter', relation: 'dependency', label: 'returns', hidden: true },
          { id: 'pl1-iterable', from: 'pl1', to: 'iterable', relation: 'implements', hidden: true },
          { id: 'pl1-pit', from: 'pl1', to: 'pit', relation: 'dependency', label: 'creates', hidden: true },
          { id: 'pl2-iterable', from: 'pl2', to: 'iterable', relation: 'implements', hidden: true },
          { id: 'pl2-pit', from: 'pl2', to: 'pit', relation: 'dependency', label: 'creates', hidden: true },
          { id: 'shuf-iter', from: 'shuf', to: 'iter', relation: 'implements', hidden: true },
          { id: 'pl2-shuf', from: 'pl2', to: 'shuf', relation: 'dependency', label: 'creates', curve: 200, hidden: true },
        ],
        steps: [
          {
            title: 'The collection',
            caption: '`Playlist` holds any number of songs in a private list. The hollow diamond is aggregation: songs can exist without this playlist. So far there is no way to read the songs at all.',
            focus: ['pl0', 'song'],
            activeEdges: ['pl0-song'],
          },
          {
            title: 'The walking contract',
            caption: '`Iterator<T>` is the Next button. `hasNext()` answers “is there another element?” and `next()` returns that element and moves forward.',
            show: ['iter'],
            focus: ['iter'],
          },
          {
            title: 'One concrete iterator',
            caption: '`PlaylistIterator` keeps the contract for walking songs in order. Its state is a reference to the songs and a position, `index`.',
            show: ['pit', 'pit-iter'],
            focus: ['pit', 'iter'],
            activeEdges: ['pit-iter'],
          },
          {
            title: 'Something that hands out iterators',
            caption: '`Iterable<T>` has one method, `iterator()`, which returns an `Iterator<T>`. The dashed arrow means it uses `Iterator` in its signature.',
            show: ['iterable', 'iterable-iter'],
            focus: ['iterable', 'iter'],
            activeEdges: ['iterable-iter'],
          },
          {
            title: 'Playlist implements Iterable',
            caption: '`Playlist` gains `iterator()`, which creates a new `PlaylistIterator` on each call. Being `Iterable` is also what lets a playlist appear in a for-each loop.',
            hide: ['pl0', 'pl0-song'],
            show: ['pl1', 'pl1-song', 'pl1-iterable', 'pl1-pit'],
            focus: ['pl1', 'iterable', 'pit'],
            activeEdges: ['pl1-iterable', 'pl1-pit'],
          },
          {
            title: 'The Shuffle button',
            caption: '`ShuffleIterator` walks the same songs in a random order. `Playlist` gets a `shuffled(random)` method that creates it. The songs are stored once; only the walk is new.',
            hide: ['pl1', 'pl1-song', 'pl1-iterable', 'pl1-pit'],
            show: ['pl2', 'pl2-song', 'pl2-iterable', 'pl2-pit', 'shuf', 'shuf-iter', 'pl2-shuf'],
            focus: ['pl2', 'shuf', 'iter'],
            activeEdges: ['shuf-iter', 'pl2-shuf'],
          },
          {
            title: 'What a caller depends on',
            caption: 'A caller needs only the two interfaces at the top. It never names `PlaylistIterator`, `ShuffleIterator` or the private list, so all three can change without touching it.',
            focus: ['iterable', 'iter'],
            activeEdges: ['iterable-iter', 'pl2-iterable', 'pit-iter', 'shuf-iter'],
            inspect: [
              {
                label: 'A caller sees',
                content: 'Iterable<Song>   iterator()\nIterator<Song>   hasNext(), next()\n\nhidden: List<Song>, index, order, position',
                language: 'text',
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**Callers ask for a walk. How the songs are stored stays the playlist’s business.**',
    },
    { kind: 'heading', text: 'Building it, one piece at a time' },
    {
      kind: 'text',
      text: 'The in-order iterator comes first. `hasNext()` compares the position with the size, and `next()` returns the song at the position and moves forward. When nothing is left, `next()` must throw `NoSuchElementException`, as the `Iterator` documentation requires. In real code this class is often a private nested class inside `Playlist`, since nobody else needs to name it.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'PlaylistIterator.java',
      caption: 'Walks the songs in order.',
      code: `import java.util.Iterator;
import java.util.List;
import java.util.NoSuchElementException;

public class PlaylistIterator implements Iterator<Song> {
    private final List<Song> songs;
    private int index = 0;

    public PlaylistIterator(List<Song> songs) {
        this.songs = songs;
    }

    @Override
    public boolean hasNext() {
        return index < songs.size();
    }

    @Override
    public Song next() {
        if (!hasNext()) {
            throw new NoSuchElementException("no more songs");
        }
        Song song = songs.get(index);
        index++;
        return song;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'playlistIterator.ts',
          code: `class PlaylistIterator implements Iterator<Song> {
  private readonly songs: readonly Song[];
  private index = 0;

  constructor(songs: readonly Song[]) {
    this.songs = songs;
  }

  next(): IteratorResult<Song> {
    if (this.index >= this.songs.length) {
      return { done: true, value: undefined };
    }
    const song = this.songs[this.index];
    this.index++;
    return { done: false, value: song };
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`index` is the “Song 3 of 12” on the screen, counted from 0. Each `next()` hands over one song and moves on by one.\n\nThe TypeScript version looks different because JavaScript’s iterator contract has a single method, `next()`. It returns an object with two fields: `done` says whether the walk is over, and `value` holds the element. One call does the job of Java’s `hasNext()` and `next()` together.',
    },
    {
      kind: 'text',
      text: 'Now the Shuffle button. The shuffle iterator builds a list of positions, 0 to 3 for four songs, and shuffles it once, when it is created, with the Fisher-Yates shuffle. That algorithm walks the positions from the end and swaps each with a random earlier one (or itself), so every order is equally likely.\n\nThe random number source is passed in, so a test can pass a `Random` with a fixed seed and get the same order every time.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'ShuffleIterator.java',
      caption: 'Walks the same songs in a random order, each exactly once.',
      code: `import java.util.Iterator;
import java.util.List;
import java.util.NoSuchElementException;
import java.util.Random;

public class ShuffleIterator implements Iterator<Song> {
    private final List<Song> songs;
    private final int[] order;
    private int position = 0;

    public ShuffleIterator(List<Song> songs, Random random) {
        this.songs = songs;
        this.order = new int[songs.size()];
        for (int i = 0; i < order.length; i++) {
            order[i] = i;
        }
        // Fisher-Yates: swap each position with a random one at or before it.
        for (int i = order.length - 1; i > 0; i--) {
            int j = random.nextInt(i + 1);
            int swap = order[i];
            order[i] = order[j];
            order[j] = swap;
        }
    }

    @Override
    public boolean hasNext() {
        return position < order.length;
    }

    @Override
    public Song next() {
        if (!hasNext()) {
            throw new NoSuchElementException("no more songs");
        }
        Song song = songs.get(order[position]);
        position++;
        return song;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'shuffleIterator.ts',
          code: `class ShuffleIterator implements Iterator<Song> {
  private readonly songs: readonly Song[];
  private readonly order: number[];
  private position = 0;

  constructor(songs: readonly Song[], random: () => number) {
    this.songs = songs;
    this.order = songs.map((_, i) => i);
    // Fisher-Yates: swap each position with a random one at or before it.
    for (let i = this.order.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      const swap = this.order[i];
      this.order[i] = this.order[j];
      this.order[j] = swap;
    }
  }

  next(): IteratorResult<Song> {
    if (this.position >= this.order.length) {
      return { done: true, value: undefined };
    }
    const song = this.songs[this.order[this.position]];
    this.position++;
    return { done: false, value: song };
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The songs never move. Only `order`, a private list of positions, is shuffled, and `next()` reads the song each position points to. Every position appears once, so shuffle never repeats or skips a song.\n\nNow the playlist. `getSongs()` is gone. `Playlist` implements `Iterable<Song>`, so `iterator()` hands out a new in-order iterator on each call.\n\n`shuffled(random)` returns an `Iterable<Song>` rather than an iterator, so it also works in a for-each loop. In Java, `Iterable` has a single abstract method, so a lambda can implement it: `() -> new ShuffleIterator(songs, random)`.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Playlist.java',
      caption: 'The playlist after the change: it hands out walks, never its list.',
      code: `import java.util.ArrayList;
import java.util.Iterator;
import java.util.List;
import java.util.Random;

public class Playlist implements Iterable<Song> {
    private final List<Song> songs = new ArrayList<>();

    public void add(Song song) {
        songs.add(song);
    }

    @Override
    public Iterator<Song> iterator() {
        return new PlaylistIterator(songs);
    }

    public Iterable<Song> shuffled(Random random) {
        return () -> new ShuffleIterator(songs, random);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'playlist.ts',
          code: `class Playlist implements Iterable<Song> {
  private readonly songs: Song[] = [];

  add(song: Song): void {
    this.songs.push(song);
  }

  [Symbol.iterator](): Iterator<Song> {
    return new PlaylistIterator(this.songs);
  }

  shuffled(random: () => number): Iterable<Song> {
    return { [Symbol.iterator]: () => new ShuffleIterator(this.songs, random) };
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'In TypeScript, the method that hands out an iterator has a special name: `[Symbol.iterator]`. `Symbol.iterator` is a built-in key that JavaScript looks for. Any object with a method under that key is iterable, and `for...of` loops accept it.\n\nHere is the design in use, with all four songs. The same loop syntax walks the playlist in order and shuffled, and the last part drives an iterator by hand to add up the length.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Main.java',
      caption: 'Two walks over one playlist, plus an iterator driven by hand.',
      code: `import java.util.Iterator;
import java.util.Random;

public class Main {
    public static void main(String[] args) {
        Playlist mix = new Playlist();
        mix.add(new Song("Monsoon Drive", 214));
        mix.add(new Song("Chai Break", 187));
        mix.add(new Song("Metro Lights", 236));
        mix.add(new Song("Last Stop", 198));

        for (Song song : mix) {
            System.out.println(song.getTitle());
        }

        for (Song song : mix.shuffled(new Random(12345))) {
            System.out.println("shuffled: " + song.getTitle());
        }

        Iterator<Song> it = mix.iterator();
        int totalSeconds = 0;
        while (it.hasNext()) {
            totalSeconds += it.next().getSeconds();
        }
        System.out.println("Total: " + totalSeconds / 60 + " min " + totalSeconds % 60 + " s");
    }
}

// Output:
// Monsoon Drive
// Chai Break
// Metro Lights
// Last Stop
// shuffled: Monsoon Drive
// shuffled: Metro Lights
// shuffled: Last Stop
// shuffled: Chai Break
// Total: 13 min 55 s`,
      alternatives: [
        {
          language: 'ts',
          filename: 'main.ts',
          code: `const mix = new Playlist();
mix.add(new Song('Monsoon Drive', 214));
mix.add(new Song('Chai Break', 187));
mix.add(new Song('Metro Lights', 236));
mix.add(new Song('Last Stop', 198));

for (const song of mix) {
  console.log(song.getTitle());
}

for (const song of mix.shuffled(Math.random)) {
  console.log(\`shuffled: \${song.getTitle()}\`);
}

const it = mix[Symbol.iterator]();
let totalSeconds = 0;
for (let step = it.next(); !step.done; step = it.next()) {
  totalSeconds += step.value.getSeconds();
}
console.log(\`Total: \${Math.floor(totalSeconds / 60)} min \${totalSeconds % 60} s\`);

// Output (the shuffled order changes on every run):
// Monsoon Drive
// Chai Break
// Metro Lights
// Last Stop
// shuffled: Chai Break
// shuffled: Metro Lights
// shuffled: Monsoon Drive
// shuffled: Last Stop
// Total: 13 min 55 s`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** Three walks, and no caller touched the list. The first loop played the songs in order. The second played them shuffled, each exactly once. The last part pressed Next by hand and added up 835 seconds: 13 min 55 s, the number on Priya’s screen.\n\nJava passes `new Random(12345)`. A fixed seed gives the same "random" order on every run, which is what you want in a test or a demo. `Math.random` has no seed, so the TypeScript order changes each time.',
    },
    { kind: 'heading', text: 'What a for-each loop really does' },
    {
      kind: 'text',
      text: 'Java’s for-each loop is shorthand. The Java Language Specification defines `for (Song song : mix)` as a plain loop over an iterator: call `mix.iterator()` once, then call `hasNext()` before each pass and `next()` to get the element. A for-each loop compiles only if the thing after the colon is an array or an `Iterable`.\n\nTypeScript’s `for...of` works the same way with `[Symbol.iterator]()` and `next()`. Here is one loop over the first three songs, call by call.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'One for-each loop, call by call',
        width: 800,
        height: 370,
        nodes: [rCode, rPlaylist, rIterator, rSongs],
        edges: [
          { id: 'code-mix', from: 'code', to: 'mix' },
          { id: 'code-it', from: 'code', to: 'it', hidden: true },
          { id: 'mix-it', from: 'mix', to: 'it', hidden: true },
          { id: 'mix-songs', from: 'mix', to: 'songs' },
          { id: 'it-songs', from: 'it', to: 'songs', hidden: true },
        ],
        steps: [
          {
            title: 'The playlist and its private list',
            caption: 'The playlist owns a list of three songs. Your code is about to run `for (Song song : mix)`. It has no reference to the list and never will.',
            focus: ['mix', 'songs'],
            activeEdges: ['mix-songs'],
            inspect: [{ label: 'mix', content: LOOP_STATE, language: 'text' }],
          },
          {
            title: 'The loop asks for an iterator',
            caption: 'The loop starts by calling `mix.iterator()`, once.',
            focus: ['code', 'mix'],
            activeEdges: ['code-mix'],
            packets: [{ path: ['code', 'mix'], label: 'iterator()' }],
          },
          {
            title: 'The playlist creates one',
            caption: 'The playlist creates a new `PlaylistIterator` and gives it a reference to the private list. The iterator’s position starts at 0.',
            show: ['it', 'mix-it', 'it-songs'],
            focus: ['mix', 'it'],
            activeEdges: ['mix-it'],
            packets: [{ path: ['mix', 'it'], label: 'new(songs)', tone: 'data' }],
            inspect: [{ label: 'it', content: 'index = 0', language: 'text' }],
          },
          {
            title: 'The iterator goes back to the loop',
            caption: '`iterator()` returns the new object. From now on the loop talks only to the iterator. Its declared type is `Iterator<Song>`, so the loop does not know which class it is.',
            show: ['code-it'],
            focus: ['code', 'mix'],
            activeEdges: ['code-mix'],
            packets: [{ path: ['mix', 'code'], label: 'it', tone: 'response' }],
          },
          {
            title: 'Is there a song?',
            caption: 'Before each pass, the loop calls `hasNext()`. The position is 0 and the list has 3 songs, so the answer is `true`.',
            focus: ['code', 'it'],
            activeEdges: ['code-it'],
            packets: [
              { path: ['code', 'it'], label: 'hasNext()' },
              { path: ['it', 'code'], label: 'true', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'it', content: 'index = 0   (0 < 3)', language: 'text' }],
          },
          {
            title: 'The loop presses Next',
            caption: 'The loop calls `next()` to get the element.',
            focus: ['code', 'it'],
            activeEdges: ['code-it'],
            packets: [{ path: ['code', 'it'], label: 'next()' }],
          },
          {
            title: 'The iterator reads the list',
            caption: 'Only the iterator touches the list. It reads the song at position 0, then moves its position to 1.',
            focus: ['it', 'songs'],
            activeEdges: ['it-songs'],
            packets: [{ path: ['it', 'songs'], label: 'get(0)', tone: 'data' }],
            inspect: [{ label: 'it', content: 'index = 1', language: 'text' }],
          },
          {
            title: 'The song reaches the loop',
            caption: '`next()` returns the song. The loop body runs with `song` set to it and prints the title.',
            focus: ['code', 'it'],
            activeEdges: ['code-it'],
            packets: [{ path: ['it', 'code'], label: 'Monsoon Drive', tone: 'response' }],
            inspect: [{ label: 'Console', content: 'Monsoon Drive', language: 'text' }],
          },
          {
            title: 'Two more passes',
            caption: 'The same pair of calls repeats for "Chai Break" and "Metro Lights". After the third `next()`, the position is 3.',
            focus: ['code', 'it', 'songs'],
            activeEdges: ['code-it', 'it-songs'],
            inspect: [
              { label: 'it', content: 'index = 3', language: 'text' },
              { label: 'Console', content: 'Monsoon Drive\nChai Break\nMetro Lights', language: 'text' },
            ],
          },
          {
            title: 'The loop ends',
            caption: '`hasNext()` now returns `false`, because 3 is not less than 3. The loop stops. Nothing refers to the iterator any more, so its memory can be freed automatically later.',
            focus: ['code', 'it'],
            activeEdges: ['code-it'],
            nodeState: { it: { tone: 'ok', badge: 'done' } },
            packets: [
              { path: ['code', 'it'], label: 'hasNext()' },
              { path: ['it', 'code'], label: 'false', tone: 'response', delay: 1 },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Each loop gets its own iterator, with its own position. Two loops over one playlist, even nested ones, never disturb each other, like Priya and her friend on two phones. That is why the position lives in the iterator, not in the playlist.\n\n**A for-each loop is three calls: `iterator()` once, then `hasNext()` and `next()` until the songs run out.**',
    },
    { kind: 'heading', text: 'Less code: built-in iterators and generators' },
    {
      kind: 'text',
      text: 'In everyday code you often write less than this.\n\n**Java:** when the elements already sit in a JDK collection, return that collection’s iterator. Wrap it in `Collections.unmodifiableList` first. A plain `songs.iterator()` has a working `remove()` method, so callers could delete songs through it. The JDK documentation says attempts to modify an unmodifiable list, "whether direct or via its iterator", throw `UnsupportedOperationException`.\n\n**TypeScript:** write the walk as a **generator**. A generator method is marked with `*`. Each `yield` hands one value to the loop and pauses the method until the loop asks for the next one. Calling a generator returns an iterator, so `PlaylistIterator` and `ShuffleIterator` are no longer needed.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Playlist.java',
      caption: 'The same playlist with less code. Java reuses the list’s own iterator; TypeScript uses generators.',
      code: `import java.util.ArrayList;
import java.util.Collections;
import java.util.Iterator;
import java.util.List;
import java.util.Random;

public class Playlist implements Iterable<Song> {
    private final List<Song> songs = new ArrayList<>();

    public void add(Song song) {
        songs.add(song);
    }

    @Override
    public Iterator<Song> iterator() {
        return Collections.unmodifiableList(songs).iterator();
    }

    public Iterable<Song> shuffled(Random random) {
        return () -> new ShuffleIterator(songs, random);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'playlist.ts',
          code: `class Playlist implements Iterable<Song> {
  private readonly songs: Song[] = [];

  add(song: Song): void {
    this.songs.push(song);
  }

  *[Symbol.iterator](): Generator<Song> {
    for (const song of this.songs) {
      yield song;
    }
  }

  *shuffled(random: () => number): Generator<Song> {
    const order = this.songs.map((_, i) => i);
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      const swap = order[i];
      order[i] = order[j];
      order[j] = swap;
    }
    for (const index of order) {
      yield this.songs[index];
    }
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Java keeps `ShuffleIterator`, since Java has no generators. In TypeScript, note that a generator object can be walked only once: MDN describes it as an iterator whose `[Symbol.iterator]` method returns itself. So `mix.shuffled(Math.random)` gives one shuffled walk. Call it again for another. The playlist itself stays reusable, because each `for...of` calls `[Symbol.iterator]()` and gets a fresh generator.',
    },
    { kind: 'heading', text: 'Changing a collection while you walk it' },
    {
      kind: 'text',
      text: 'An iterator keeps a position inside a collection. If the collection changes during the walk, that position can point to the wrong element. Say the app removes the songs Priya marked as disliked, here just "Too Loud". The first attempt removes it in the middle of a for-each loop.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'Removing from a list inside its own for-each loop.',
      code: `List<String> titles = new ArrayList<>(List.of("Monsoon Drive", "Too Loud", "Chai Break", "Metro Lights"));
for (String title : titles) {
    System.out.println(title);
    if (title.equals("Too Loud")) {
        titles.remove(title);
    }
}

// Output:
// Monsoon Drive
// Too Loud
// Exception in thread "main" java.util.ConcurrentModificationException
// (then a stack trace)`,
      alternatives: [
        {
          language: 'ts',
          code: `const titles = ['Monsoon Drive', 'Too Loud', 'Chai Break', 'Metro Lights'];
for (const title of titles) {
  console.log(title);
  if (title === 'Too Loud') {
    titles.splice(titles.indexOf(title), 1);
  }
}

// Output:
// Monsoon Drive
// Too Loud
// Metro Lights`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** The two languages failed differently.\n\n**Java stopped the loop.** `ArrayList`’s iterator is **fail-fast**: it noticed a change it did not cause, and the next call to `next()` threw `ConcurrentModificationException`. The name suggests threads, but the JDK documentation is clear that one thread can trigger it, exactly like this.\n\n**JavaScript skipped an element silently.** An array iterator is just a position. Removing "Too Loud" shifted "Chai Break" into the slot the loop had already passed, so it was never checked. Had Priya disliked it too, it would stay. No error appears, which makes this bug harder to find.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      text: 'Fail-fast checks are a bug detector, not a guarantee. The JDK documentation says the exception is thrown "on a best-effort basis", and that a program must not depend on it for correctness. In this example, removing the second-to-last element would end the loop without an error, because `hasNext()` returns `false` before any check runs. Never write code that relies on the exception.',
    },
    {
      kind: 'text',
      text: 'The fix is to remove through the iterator, which keeps its position correct, or to let the collection do the whole job.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'Two safe ways to remove while walking.',
      code: `List<String> titles = new ArrayList<>(List.of("Monsoon Drive", "Too Loud", "Chai Break", "Metro Lights"));
Iterator<String> it = titles.iterator();
while (it.hasNext()) {
    if (it.next().equals("Too Loud")) {
        it.remove(); // the iterator adjusts its own position
    }
}
System.out.println(titles); // [Monsoon Drive, Chai Break, Metro Lights]

List<String> more = new ArrayList<>(List.of("Monsoon Drive", "Too Loud", "Chai Break", "Metro Lights"));
more.removeIf(title -> title.equals("Too Loud"));
System.out.println(more);   // [Monsoon Drive, Chai Break, Metro Lights]`,
      alternatives: [
        {
          language: 'ts',
          code: `const titles = ['Monsoon Drive', 'Too Loud', 'Chai Break', 'Metro Lights'];
// Build a new array without the element instead of changing the one being walked.
const kept = titles.filter((title) => title !== 'Too Loud');
console.log(kept); // [ 'Monsoon Drive', 'Chai Break', 'Metro Lights' ]`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** Both Java versions printed the same three songs, with "Chai Break" in place. `it.remove()` deletes the song the iterator just returned and fixes its own position, so nothing is skipped. `removeIf` hands the whole job to the list. The TypeScript version builds a new array instead.\n\nHere is the Java walk from the inside: the broken loop first, then the fix. Two numbers do the work. `ArrayList` counts its own changes in `modCount`, and its iterator remembers that count as `expectedModCount` when the walk starts.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Removing during a walk, call by call',
        width: 800,
        height: 390,
        nodes: [mCode, mIt, mTitles],
        edges: [
          { id: 'm-code-it', from: 'code', to: 'it' },
          { id: 'm-code-titles', from: 'code', to: 'titles' },
          { id: 'm-it-titles', from: 'it', to: 'titles' },
        ],
        steps: [
          {
            title: 'One list, one iterator',
            caption: 'The for-each loop has asked the list for an iterator. The iterator starts at position 0 and notes the list’s change count: 0.',
            focus: ['code', 'it', 'titles'],
            activeEdges: ['m-code-it', 'm-it-titles'],
            inspect: [
              { label: 'titles', content: '[Monsoon Drive, Too Loud, Chai Break,\n Metro Lights]\nmodCount = 0', language: 'text' },
              { label: 'it', content: 'cursor = 0\nexpectedModCount = 0', language: 'text' },
            ],
          },
          {
            title: 'Two passes',
            caption: 'Each pass calls `hasNext()` and `next()`. The loop prints "Monsoon Drive", then gets "Too Loud". The iterator’s position is now 2.',
            focus: ['code', 'it'],
            activeEdges: ['m-code-it'],
            packets: [
              { path: ['code', 'it'], label: 'next()' },
              { path: ['it', 'code'], label: '"Too Loud"', tone: 'response', delay: 1 },
            ],
            inspect: [
              { label: 'it', content: 'cursor = 2\nexpectedModCount = 0', language: 'text' },
              { label: 'Console', content: 'Monsoon Drive\nToo Loud', language: 'text' },
            ],
          },
          {
            title: 'The body removes it from the list',
            caption: 'The loop body calls `titles.remove(title)` on the list itself, behind the iterator’s back. "Chai Break" slides into slot 1, which the walk has already passed, and the change count goes up.',
            focus: ['code', 'titles'],
            activeEdges: ['m-code-titles'],
            nodeState: { titles: { tone: 'warn', badge: 'modCount 1' } },
            packets: [{ path: ['code', 'titles'], label: 'remove(title)' }],
            inspect: [{ label: 'titles', content: '[Monsoon Drive, Chai Break, Metro Lights]\nmodCount = 1', language: 'text' }],
          },
          {
            title: 'Java: the next call throws',
            caption: '`hasNext()` still says yes, since position 2 has not reached the new size, 3. But `next()` first compares the counts: the list says 1, the iterator expected 0. It throws instead of returning a song.',
            focus: ['code', 'it', 'titles'],
            activeEdges: ['m-code-it'],
            nodeState: { it: { tone: 'error', badge: 'counts differ' } },
            packets: [
              { path: ['code', 'it'], label: 'next()' },
              { path: ['it', 'code'], label: 'exception', tone: 'error', delay: 1 },
            ],
            inspect: [{ label: 'Console', content: 'Monsoon Drive\nToo Loud\nException in thread "main"\n  java.util.ConcurrentModificationException', language: 'text' }],
          },
          {
            title: 'JavaScript: a silent skip',
            caption: 'A JavaScript array iterator keeps only a position, no counter. At position 2 it would return "Metro Lights", and "Chai Break" would never be checked. No error at all.',
            focus: ['it', 'titles'],
            activeEdges: ['m-it-titles'],
            nodeState: { it: { tone: 'warn', badge: 'skipped one' } },
          },
          {
            title: 'The fix: ask the iterator',
            caption: 'Start again with the safe loop. When `next()` returns "Too Loud", the loop calls `it.remove()` instead of touching the list.',
            focus: ['code', 'it'],
            activeEdges: ['m-code-it'],
            packets: [{ path: ['code', 'it'], label: 'remove()' }],
            inspect: [
              { label: 'titles', content: '[Monsoon Drive, Too Loud, Chai Break,\n Metro Lights]\nmodCount = 0', language: 'text' },
              { label: 'it', content: 'cursor = 2\nexpectedModCount = 0', language: 'text' },
            ],
          },
          {
            title: 'The iterator removes it and fixes itself',
            caption: 'The iterator removes the element it just returned, at index 1. Then it moves its position back to 1 and copies the new change count, so the two numbers agree again.',
            focus: ['it', 'titles'],
            activeEdges: ['m-it-titles'],
            nodeState: { it: { tone: 'ok', badge: 'in step' } },
            packets: [{ path: ['it', 'titles'], label: 'remove(1)', tone: 'data' }],
            inspect: [
              { label: 'titles', content: '[Monsoon Drive, Chai Break, Metro Lights]\nmodCount = 1', language: 'text' },
              { label: 'it', content: 'cursor = 1\nexpectedModCount = 1', language: 'text' },
            ],
          },
          {
            title: 'Nothing is skipped',
            caption: 'The next `next()` returns "Chai Break" from position 1, and the walk carries on to "Metro Lights". The list changed, but only through the object that knows where the walk is.',
            focus: ['code', 'it'],
            activeEdges: ['m-code-it'],
            packets: [
              { path: ['code', 'it'], label: 'next()' },
              { path: ['it', 'code'], label: '"Chai Break"', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Printed after the loop', content: '[Monsoon Drive, Chai Break, Metro Lights]', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**Change a collection through its iterator, or not at all while you walk it.**',
    },
    {
      kind: 'think',
      question: 'Our `PlaylistIterator` reads the live list inside the playlist. Suppose a song is added to the playlist halfway through a walk. What happens, and what could the playlist do instead?',
      answer: 'The iterator compares its position with `songs.size()` on every call, so a song added at the end will show up later in the same walk. A `ShuffleIterator` worked out its order when it was created, so it will never visit the new song. If songs were removed, it could even ask for a position that no longer exists. There are three common choices. **Snapshot:** copy the list when the iterator is created, which costs memory but gives a stable walk. **Fail fast:** keep a change counter in the playlist, as `ArrayList` does, and throw if it moves during a walk. **Document it:** say that changing the playlist during a walk is not supported. What matters is choosing one on purpose and writing it down.',
    },
    { kind: 'heading', text: 'External and internal iterators' },
    {
      kind: 'text',
      text: 'Everything so far uses an **external iterator**: your code holds the iterator and decides when to call `next()`, like you pressing Next. The other style is an **internal iterator**: you hand the collection a function, and the collection calls it for each element, like letting the playlist play through on its own. Java’s `Iterable` has one built in, `forEach`, so `mix.forEach(song -> System.out.println(song.getTitle()))` works on our playlist with no extra code. In TypeScript, arrays have `forEach` too.',
    },
    {
      kind: 'table',
      caption: 'Who drives the walk.',
      columns: ['', 'External iterator', 'Internal iterator'],
      rows: [
        ['Who calls `next()`', 'Your code', 'The collection'],
        ['Example', '`while (it.hasNext()) { … it.next() … }`', '`mix.forEach(song -> …)`'],
        ['Stop early', 'Easy: stop calling `next()`', 'Harder: `forEach` has no `break`'],
        ['Walk two collections side by side', 'Possible: one iterator each', 'Not possible with one `forEach`'],
        ['Code to write', 'More', 'Less'],
      ],
    },
    { kind: 'heading', text: 'Where you already use it' },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Iterator in the JDK and in JavaScript',
      text: 'In Java, every collection is iterable: the `Collection` interface is declared as `Collection<E> extends Iterable<E>`. `ArrayList`, `HashSet` and `ArrayDeque` each return a different iterator class, and your for-each loop never needs to know which. A `Map` is not a `Collection`, so you walk one of its views instead, such as `map.entrySet()`. `java.util.Scanner`, which reads tokens from text, is itself an `Iterator<String>`.\n\nIn TypeScript and JavaScript, `Array`, `Map`, `Set` and `String` all implement `[Symbol.iterator]`. That is why `for...of`, the spread syntax `[...items]` and `Array.from` accept all of them.',
    },
    { kind: 'heading', text: 'When to use it, and when not' },
    {
      kind: 'list',
      items: [
        '**Use it** when a class stores elements in a structure that callers should not see or depend on: a tree, a ring buffer, pages loaded from a database one at a time.',
        '**Use it** when one collection needs several ways to walk it: in order, shuffled, depth-first, only unplayed songs. Each walk is one more iterator class or generator, and the collection does not grow.',
        '**Use the built-in one** when the data already lives in a standard collection. Returning a read-only view’s iterator, or writing a generator, is enough. A hand-written iterator class is extra code to test.',
        '**Skip it** for a private list used inside one class. Nobody outside depends on the storage, so there is nothing to hide.',
        '**Know the costs.** An iterator holds a position in a collection that may change, so you must decide what happens then. It can also be slower than direct access for some structures, and it adds a class.',
      ],
    },
    { kind: 'heading', text: 'Related patterns' },
    {
      kind: 'list',
      items: [
        '[Composite](lesson:composite): an iterator is a common way to walk a whole tree, such as every item in a menu and its submenus.',
        '[Factory Method](lesson:factory-method): `iterator()` is a factory method. Each collection class decides which concrete iterator to create, and callers only see the `Iterator` interface.',
        '[Visitor](lesson:visitor): an iterator decides the order of the elements; a visitor decides what to do with each one. They are often used together.',
        '[Memento](lesson:memento): an iterator’s position can be saved as a memento, so a walk can be paused and resumed later.',
      ],
    },
  ],
  takeaways: [
    'Iterator lets callers visit a collection’s elements one at a time without knowing how they are stored, like the Next button on a music player.',
    'The walk lives in a separate object with its own position, so walks never interfere: the playlist owns the songs, the iterator owns the place.',
    'In Java, implement `Iterable<T>` (one method, `iterator()`) and the for-each loop works on your class. In TypeScript, implement `[Symbol.iterator]()` for `for...of`.',
    'Prefer built-in support: return a read-only view’s iterator in Java, or write a generator with `yield` in TypeScript.',
    'Changing a collection during a walk is a bug. Java’s fail-fast iterators usually throw `ConcurrentModificationException`; JavaScript arrays silently skip elements. Remove through the iterator or use `removeIf` or `filter`.',
  ],
  explainIt:
    'Iterator gives a way to walk a collection element by element without exposing how it is stored. Think of a music player: you press Next or Shuffle and never see how the playlist is kept. `Playlist` stops handing out its internal list and implements `Iterable<Song>`, whose `iterator()` method returns a fresh iterator for each walk. The iterator keeps its own position, so two loops never interfere, and a shuffled walk is one new iterator class. Java’s for-each loop is built on `Iterable` and `Iterator`; TypeScript’s `for...of` uses `[Symbol.iterator]`, and a generator is usually the shortest way to write one. The cost is that a walk holds a position in a collection that can change, so I decide on purpose whether to snapshot, fail fast or document it.',
  references: [
    {
      title: 'Interface Iterator<E>',
      url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Iterator.html',
      source: 'Java SE 21 API documentation (Oracle)',
      note: 'The exact contract of `hasNext`, `next` and the optional `remove`.',
    },
    {
      title: 'Class ConcurrentModificationException',
      url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ConcurrentModificationException.html',
      source: 'Java SE 21 API documentation (Oracle)',
      note: 'What fail-fast means, the single-thread case, and why it is only a best-effort check.',
    },
    {
      title: 'Chapter 14. Blocks, Statements, and Patterns (14.14.2 The enhanced for statement)',
      url: 'https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.14.2',
      source: 'The Java Language Specification, Java SE 21',
      note: 'The official translation of a for-each loop into iterator calls.',
    },
    {
      title: 'Iteration protocols',
      url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Iteration_protocols',
      source: 'MDN Web Docs',
      note: 'The iterable and iterator protocols behind `for...of`, with generators as iterable iterators.',
    },
    {
      title: 'Iterator',
      url: 'https://refactoring.guru/design-patterns/iterator',
      source: 'Refactoring.Guru',
      note: 'An illustrated walk through the pattern’s structure, uses and trade-offs.',
    },
  ],
});
