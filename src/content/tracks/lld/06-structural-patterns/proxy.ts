import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: the virtual proxy, built up ---------- */

const cAlbum: DiagramNode = {
  id: 'album',
  label: 'Album',
  kind: 'class',
  x: 150,
  y: 80,
  members: ['- images: List<Image>', '---', '+ printFileNames(): void', '+ show(index: int): void'],
  info: '**Album**, the **client**. It holds a list of `Image` objects and never names a concrete image class.',
};

const cImage: DiagramNode = {
  id: 'image',
  label: 'Image',
  kind: 'class',
  stereotype: 'interface',
  x: 560,
  y: 80,
  members: ['+ getFileName(): String', '+ display(): void'],
  info: '**Image**, the **subject**: the interface that the real image and its proxy share.',
};

const cReal: DiagramNode = {
  id: 'real',
  label: 'RealImage',
  kind: 'class',
  x: 400,
  y: 320,
  members: ['- fileName: String', '---', '+ RealImage(fileName: String)', '+ getFileName(): String', '+ display(): void'],
  hidden: true,
  info: '**RealImage**, the **real subject**. Its constructor reads the whole file, which is slow and uses memory.',
};

const cProxy: DiagramNode = {
  id: 'proxy',
  label: 'ImageProxy',
  kind: 'class',
  x: 680,
  y: 320,
  members: ['- fileName: String', '- realImage: RealImage', '---', '+ getFileName(): String', '+ display(): void'],
  hidden: true,
  info: '**ImageProxy**, the **proxy**. It stores only the file name. It creates the `RealImage` the first time `display` is called, and reuses it after that.',
};

/* ---------- Diagram 2: lazy loading at run time ---------- */

const vCode: DiagramNode = {
  id: 'code',
  label: 'Your code',
  sublabel: 'the album screen',
  kind: 'generic',
  x: 100,
  y: 80,
  w: 150,
  info: 'The screen code. It builds the album and calls `show` when a photo scrolls into view.',
};

const vAlbum: DiagramNode = {
  id: 'album',
  label: 'album: Album',
  kind: 'object',
  x: 320,
  y: 80,
  w: 150,
  info: 'Kabir’s Goa album. It holds three `Image` objects, which are really proxies. Only the first one is drawn here.',
};

const vProxy: DiagramNode = {
  id: 'proxy',
  label: 'proxy: ImageProxy',
  kind: 'object',
  x: 580,
  y: 80,
  w: 200,
  info: 'The proxy for `beach.jpg`. Cheap to create: it holds a file name and an empty reference.',
};

const vReal: DiagramNode = {
  id: 'real',
  label: 'real: RealImage',
  kind: 'object',
  x: 580,
  y: 250,
  w: 200,
  hidden: true,
  info: 'The real image, created by the proxy only when it was first needed.',
};

const vDisk: DiagramNode = {
  id: 'disk',
  label: 'beach.jpg',
  sublabel: 'on disk',
  kind: 'file',
  x: 320,
  y: 250,
  w: 150,
  hidden: true,
  info: 'The image file. Reading it is the slow part that the proxy puts off.',
};

/* ---------- Before the proxy: every file loads up front ---------- */

const eCode: DiagramNode = {
  ...vCode,
  sublabel: 'the main method',
  x: 110,
  y: 70,
  info: 'The code that builds the album from three `RealImage` objects, then shows the first photo.',
};

const eAlbum: DiagramNode = {
  id: 'album',
  label: 'album: Album',
  kind: 'object',
  x: 110,
  y: 250,
  w: 150,
  hidden: true,
  info: 'The same `Album` class. It is handed three images that have already loaded their files.',
};

const eImage = (id: string, file: string, y: number): DiagramNode => ({
  id,
  label: `${id}: RealImage`,
  kind: 'object',
  x: 400,
  y,
  w: 190,
  hidden: true,
  info: `A real image for ${file}. Its constructor read the whole file the moment it was created.`,
});

const eDisk: DiagramNode = {
  id: 'disk',
  label: 'Disk',
  sublabel: 'three photo files',
  kind: 'file',
  x: 680,
  y: 190,
  w: 170,
  info: 'Where the photos live. Every read from here is the slow part.',
};

/* ---------- Diagram 3: protection and caching proxies, stacked ---------- */

const sCode: DiagramNode = {
  id: 'code',
  label: 'Your code',
  sublabel: 'Neha’s app',
  kind: 'generic',
  x: 120,
  y: 70,
  w: 150,
  info: 'The app on Neha’s phone. It holds one reference, typed `PhotoLibrary`.',
};

const sGuard: DiagramNode = {
  id: 'guard',
  label: 'guard: ProtectedPhotoLibrary',
  kind: 'object',
  x: 520,
  y: 70,
  w: 280,
  info: 'The protection proxy: the guard at the gate. It knows Neha’s role, `VIEWER`, and allows deletes only for `ADMIN`.',
};

const sCache: DiagramNode = {
  id: 'cache',
  label: 'cache: CachingPhotoLibrary',
  kind: 'object',
  x: 520,
  y: 190,
  w: 280,
  info: 'The caching proxy. It remembers every photo it has downloaded, in a map from photo ID to data.',
};

const sCloud: DiagramNode = {
  id: 'cloud',
  label: 'cloud: CloudPhotoLibrary',
  kind: 'object',
  x: 520,
  y: 310,
  w: 280,
  info: 'The real subject. Every call to it is a slow request over the network.',
};

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Kabir is back from a Goa trip with 200 photos. He opens the album in a photo app, and the screen has room for six. Yet the app freezes for several seconds and the phone gets warm, because the code reads all 200 image files before it shows a single one.\n\nA good photo app loads each photo only when it scrolls into view. The fix is not a faster phone. It is to put off the work until it is needed, without changing the code that arranges the album. We will build that with a stand-in object, then reuse the idea for a cache and for a guard who checks permissions.',
    },
    {
      kind: 'text',
      text: 'Start with what the rest of the app needs from an image: it has a file name, and it can be displayed.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Image.java',
      caption: 'What the rest of the app needs from an image.',
      code: `public interface Image {
    String getFileName();

    void display();
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'image.ts',
          code: `interface Image {
  getFileName(): string;
  display(): void;
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The real image does the expensive part in its constructor: it reads the whole file. Here that is a printed line. In a real app it would be reading and decoding megabytes of data.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'RealImage.java',
      caption: 'The real thing: creating it loads the file.',
      code: `public class RealImage implements Image {
    private final String fileName;

    public RealImage(String fileName) {
        this.fileName = fileName;
        System.out.println("Loading " + fileName + " from disk");
    }

    @Override
    public String getFileName() {
        return fileName;
    }

    @Override
    public void display() {
        System.out.println("Showing " + fileName);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'realImage.ts',
          code: `class RealImage implements Image {
  private readonly fileName: string;

  constructor(fileName: string) {
    this.fileName = fileName;
    console.log(\`Loading \${fileName} from disk\`);
  }

  getFileName(): string {
    return this.fileName;
  }

  display(): void {
    console.log(\`Showing \${this.fileName}\`);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Notice where the cost sits: merely creating a `RealImage` reads the file, whether or not anyone looks at the photo.\n\nThe album is the code that uses images. It lists the file names, and the screen calls `show(index)` when photo number `index` scrolls into view. It knows only the `Image` interface, which will matter in a moment.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Album.java',
      caption: 'The client: it only knows the Image interface.',
      code: `import java.util.List;

public class Album {
    private final List<Image> images;

    public Album(List<Image> images) {
        this.images = List.copyOf(images);
    }

    public void printFileNames() {
        for (Image image : images) {
            System.out.println("- " + image.getFileName());
        }
    }

    public void show(int index) {
        images.get(index).display();
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'album.ts',
          code: `class Album {
  private readonly images: readonly Image[];

  constructor(images: readonly Image[]) {
    this.images = [...images];
  }

  printFileNames(): void {
    for (const image of this.images) {
      console.log(\`- \${image.getFileName()}\`);
    }
  }

  show(index: number): void {
    this.images[index]!.display();
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Here is Kabir’s problem in miniature: an album of three photos, of which only the first scrolls into view.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Main.java',
      caption: 'The problem: every file is loaded before anything is shown.',
      code: `import java.util.List;

public class Main {
    public static void main(String[] args) {
        Album album = new Album(List.of(
                new RealImage("beach.jpg"),
                new RealImage("fort.jpg"),
                new RealImage("sunset.jpg")));
        album.show(0);
    }
}

// Output:
// Loading beach.jpg from disk
// Loading fort.jpg from disk
// Loading sunset.jpg from disk
// Showing beach.jpg`,
      alternatives: [
        {
          language: 'ts',
          filename: 'main.ts',
          code: `const album = new Album([new RealImage('beach.jpg'), new RealImage('fort.jpg'), new RealImage('sunset.jpg')]);
album.show(0);

// Output:
// Loading beach.jpg from disk
// Loading fort.jpg from disk
// Loading sunset.jpg from disk
// Showing beach.jpg`,
        },
      ],
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Building the album loads every file',
        width: 800,
        height: 370,
        nodes: [
          eCode,
          eAlbum,
          eImage('beach', 'beach.jpg', 70),
          eImage('fort', 'fort.jpg', 190),
          eImage('sunset', 'sunset.jpg', 310),
          eDisk,
        ],
        edges: [
          { id: 'c-a', from: 'code', to: 'album', hidden: true },
          { id: 'a-beach', from: 'album', to: 'beach', hidden: true },
          { id: 'a-fort', from: 'album', to: 'fort', hidden: true },
          { id: 'a-sunset', from: 'album', to: 'sunset', hidden: true },
          { id: 'beach-disk', from: 'beach', to: 'disk', hidden: true },
          { id: 'fort-disk', from: 'fort', to: 'disk', hidden: true },
          { id: 'sunset-disk', from: 'sunset', to: 'disk', hidden: true },
        ],
        steps: [
          {
            title: 'The first image loads at once',
            caption: 'Your code starts building the list with `new RealImage("beach.jpg")`. The constructor reads the whole file before it returns.',
            show: ['beach', 'beach-disk'],
            focus: ['code', 'beach', 'disk'],
            activeEdges: ['beach-disk'],
            nodeState: { beach: { tone: 'busy', badge: 'loading' } },
            packets: [
              { path: ['beach', 'disk'], label: 'read beach.jpg' },
              { path: ['disk', 'beach'], label: 'image bytes', tone: 'data', delay: 1 },
            ],
            inspect: [{ label: 'Console', content: 'Loading beach.jpg from disk', language: 'text' }],
          },
          {
            title: 'So does the second',
            caption: '`new RealImage("fort.jpg")` reads its file too. Nobody has asked to see this photo.',
            show: ['fort', 'fort-disk'],
            focus: ['code', 'fort', 'disk'],
            activeEdges: ['fort-disk'],
            nodeState: { fort: { tone: 'busy', badge: 'loading' } },
            packets: [
              { path: ['fort', 'disk'], label: 'read fort.jpg' },
              { path: ['disk', 'fort'], label: 'image bytes', tone: 'data', delay: 1 },
            ],
            inspect: [{ label: 'Console', content: 'Loading fort.jpg from disk', language: 'text' }],
          },
          {
            title: 'And the third',
            caption: '`new RealImage("sunset.jpg")` reads the last file. Three slow reads, and nothing is on screen yet.',
            show: ['sunset', 'sunset-disk'],
            focus: ['code', 'sunset', 'disk'],
            activeEdges: ['sunset-disk'],
            nodeState: { sunset: { tone: 'busy', badge: 'loading' } },
            packets: [
              { path: ['sunset', 'disk'], label: 'read sunset.jpg' },
              { path: ['disk', 'sunset'], label: 'image bytes', tone: 'data', delay: 1 },
            ],
            inspect: [{ label: 'Console', content: 'Loading sunset.jpg from disk', language: 'text' }],
          },
          {
            title: 'The album gets three loaded images',
            caption: 'Only now is the `Album` created, holding the three images. Every file has already been read.',
            show: ['album', 'c-a', 'a-beach', 'a-fort', 'a-sunset'],
            focus: ['code', 'album', 'beach', 'fort', 'sunset'],
            activeEdges: ['c-a', 'a-beach', 'a-fort', 'a-sunset'],
          },
          {
            title: 'The first photo scrolls into view',
            caption: 'The beach photo appears on screen, so your code calls `album.show(0)`.',
            focus: ['code', 'album'],
            activeEdges: ['c-a'],
            packets: [{ path: ['code', 'album'], label: 'show(0)' }],
          },
          {
            title: 'The album displays it',
            caption: 'The album calls `display()` on image 0. The photo was loaded long ago, so it shows at once.',
            focus: ['album', 'beach'],
            activeEdges: ['a-beach'],
            nodeState: { beach: { tone: 'ok', badge: 'shown' } },
            packets: [{ path: ['album', 'beach'], label: 'display()' }],
            inspect: [{ label: 'Console', content: 'Showing beach.jpg', language: 'text' }],
          },
          {
            title: 'Two loads for nothing',
            caption: 'Fort and sunset were read from disk and never shown. With 200 photos, 194 loads are wasted, and all of them happen before the first photo appears.',
            focus: ['beach', 'fort', 'sunset'],
            nodeState: {
              beach: { tone: 'ok', badge: 'shown' },
              fort: { tone: 'warn', badge: 'loaded, unused' },
              sunset: { tone: 'warn', badge: 'loaded, unused' },
            },
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**What just happened.** All three files were read while the list was being built, before `show` was even called. Two of the three loads were wasted. With 200 photos, 194 would be.\n\nYou could make `Album` load images itself, but then it would mix two jobs, arranging photos and loading files, and every other class that uses images would need the same change. **The slow part is fine. Doing it too early is the bug.**',
    },
    { kind: 'heading', text: 'A stand-in at the door' },
    {
      kind: 'text',
      text: 'What if the album held something that *looks* like an image but has not loaded anything yet? It knows the file name, so it can answer cheap questions at once. Only when asked to display the photo does it create the real image, and from then on it passes every call along. The album cannot tell the difference.\n\nThis idea has a name: the **Proxy** pattern. A proxy is an object that stands in for another object. It has the same interface as the real object, so the client cannot tell them apart. The proxy does its own work before (or after) a call, and forwards the call to the real object when that is appropriate.\n\nRefactoring.Guru defines it as a pattern "that lets you provide a substitute or placeholder for another object." The key word is control.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'The guard at the society gate',
      text: 'In Neha’s apartment society, every visitor stops at the gate. The guard asks who they have come for, checks the visitor list or calls the flat on the intercom, and only then lets them in. A rider with a parcel for flat 402 is sent up. A salesman nobody invited is turned away, and the flat never even hears about him.\n\nTo the visitor, the gate is simply the way to the flat. The guard does not replace the flat. He controls the way in.',
    },
    {
      kind: 'table',
      caption: 'Three common reasons to put a stand-in in front of an object.',
      columns: ['Kind of proxy', 'What it controls', 'Everyday picture', 'In this lesson'],
      rows: [
        ['**Virtual proxy**', '*When* the real object is created', 'A photo that loads only when you scroll to it', '`ImageProxy`'],
        ['**Caching proxy**', '*Whether* the real object is asked at all', 'The guard who remembers that flat 402 always lets the milkman in, and stops calling up', '`CachingPhotoLibrary`, in front of a slow cloud service'],
        ['**Protection proxy**', '*Who* may reach the real object', 'The guard checking the visitor list', '`ProtectedPhotoLibrary`'],
      ],
    },
    {
      kind: 'terms',
      items: [
        { term: 'Subject', meaning: 'The interface shared by the real object and its proxy. Here: `Image`.' },
        { term: 'Real subject', meaning: 'The object that does the real work, like the flat. Here: `RealImage`.' },
        { term: 'Proxy', meaning: 'A stand-in with the same interface that controls access to the real subject, like the guard.' },
        { term: 'Lazy loading', meaning: 'Creating or loading something only when it is first needed. A virtual proxy does this.' },
      ],
    },
    {
      kind: 'text',
      text: '**A proxy looks exactly like the real thing from outside, and decides how the real thing is reached.**',
    },
    { kind: 'heading', text: 'A virtual proxy for photos' },
    {
      kind: 'text',
      text: 'Step through the class diagram. The new class slots in beside `RealImage`, and `Album` does not change.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'ImageProxy stands in for RealImage',
        width: 800,
        height: 420,
        nodes: [cAlbum, cImage, cReal, cProxy],
        edges: [
          { id: 'album-image', from: 'album', to: 'image', relation: 'association', toLabel: '*' },
          { id: 'real-image', from: 'real', to: 'image', relation: 'implements', hidden: true },
          { id: 'proxy-image', from: 'proxy', to: 'image', relation: 'implements', hidden: true },
          { id: 'proxy-real', from: 'proxy', to: 'real', relation: 'association', toLabel: '0..1', hidden: true },
        ],
        steps: [
          {
            title: 'The client and the subject',
            caption: '`Album` holds any number of `Image` objects (multiplicity `*`). It only calls the two methods the interface promises.',
            focus: ['album', 'image'],
            activeEdges: ['album-image'],
          },
          {
            title: 'The real subject',
            caption: '`RealImage` implements `Image`. Its constructor loads the file, so merely creating one is expensive.',
            show: ['real', 'real-image'],
            focus: ['real', 'image'],
            activeEdges: ['real-image'],
          },
          {
            title: 'The proxy has the same interface',
            caption: '`ImageProxy` implements `Image` too. To the album it is just another image. It keeps only the file name, so creating one costs almost nothing.',
            show: ['proxy', 'proxy-image'],
            focus: ['proxy', 'image'],
            activeEdges: ['proxy-image'],
          },
          {
            title: 'The proxy may hold a real image',
            caption: 'The proxy refers to at most one `RealImage`: multiplicity `0..1`. The reference is empty until the first `display` call, when the proxy creates the real image.',
            show: ['proxy-real'],
            focus: ['proxy', 'real'],
            activeEdges: ['proxy-real'],
          },
          {
            title: 'What changed, and what did not',
            caption: '`Album` still has one line, to the interface. Notice that the proxy points at the concrete `RealImage`, not at `Image`. It has to, because it creates one with `new`.',
            focus: ['album', 'image', 'real', 'proxy'],
            activeEdges: ['album-image', 'real-image', 'proxy-image', 'proxy-real'],
            inspect: [
              {
                label: 'Roles',
                content: 'Client:       Album\nSubject:      Image\nReal subject: RealImage\nProxy:        ImageProxy',
                language: 'text',
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Now the proxy itself. It answers `getFileName` from its own field, so listing an album loads nothing. Only `display` needs the real image. On the first call, the field `realImage` is `null`, meaning “no object yet”, so the proxy creates the real image. Every later call reuses it.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'ImageProxy.java',
      caption: 'A virtual proxy: the real image is created on first use.',
      code: `public class ImageProxy implements Image {
    private final String fileName;
    private RealImage realImage;

    public ImageProxy(String fileName) {
        this.fileName = fileName;
    }

    @Override
    public String getFileName() {
        return fileName;
    }

    @Override
    public void display() {
        if (realImage == null) {
            realImage = new RealImage(fileName);
        }
        realImage.display();
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'imageProxy.ts',
          code: `class ImageProxy implements Image {
  private readonly fileName: string;
  private realImage: RealImage | null = null;

  constructor(fileName: string) {
    this.fileName = fileName;
  }

  getFileName(): string {
    return this.fileName;
  }

  display(): void {
    if (this.realImage === null) {
      this.realImage = new RealImage(this.fileName);
    }
    this.realImage.display();
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The constructor does almost nothing, and that is the point. The expensive `new RealImage(...)` has moved out of the album’s list and into the `if` inside `display`.\n\nThe album code is the same as before. Only the objects handed to it changed. The demo lists the photos, then shows the first one twice, as if Kabir scrolled away and came back.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Main.java',
      caption: 'The same Album, given proxies instead of real images.',
      code: `import java.util.List;

public class Main {
    public static void main(String[] args) {
        Album album = new Album(List.of(
                new ImageProxy("beach.jpg"),
                new ImageProxy("fort.jpg"),
                new ImageProxy("sunset.jpg")));
        album.printFileNames();
        album.show(0);
        album.show(0);
    }
}

// Output:
// - beach.jpg
// - fort.jpg
// - sunset.jpg
// Loading beach.jpg from disk
// Showing beach.jpg
// Showing beach.jpg`,
      alternatives: [
        {
          language: 'ts',
          filename: 'main.ts',
          code: `const album = new Album([new ImageProxy('beach.jpg'), new ImageProxy('fort.jpg'), new ImageProxy('sunset.jpg')]);
album.printFileNames();
album.show(0);
album.show(0);

// Output:
// - beach.jpg
// - fort.jpg
// - sunset.jpg
// Loading beach.jpg from disk
// Showing beach.jpg
// Showing beach.jpg`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** Listing the names loaded nothing. The first `show(0)` loaded `beach.jpg`, and only that file. The second `show(0)` reused it, so there is no second “Loading” line. The other two photos were never read, because they never scrolled into view. Step through it.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The first display loads the file, the second reuses it',
        width: 800,
        height: 320,
        nodes: [vCode, vAlbum, vProxy, vReal, vDisk],
        edges: [
          { id: 'c-a', from: 'code', to: 'album' },
          { id: 'a-p', from: 'album', to: 'proxy' },
          { id: 'p-r', from: 'proxy', to: 'real', hidden: true },
          { id: 'r-d', from: 'real', to: 'disk', hidden: true },
        ],
        steps: [
          {
            title: 'An album of proxies',
            caption: 'The album holds three proxies. No file has been read, and no `RealImage` exists yet.',
            focus: ['album', 'proxy'],
            activeEdges: ['a-p'],
            inspect: [{ label: 'proxy', content: 'fileName  = "beach.jpg"\nrealImage = null', language: 'text' }],
          },
          {
            title: 'Listing costs nothing',
            caption: 'To print the list, the album asks each proxy for `getFileName()`. The proxy answers from its own field. Nothing is loaded.',
            focus: ['album', 'proxy'],
            activeEdges: ['a-p'],
            packets: [
              { path: ['album', 'proxy'], label: 'getFileName()' },
              { path: ['proxy', 'album'], label: '"beach.jpg"', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Console', content: '- beach.jpg\n- fort.jpg\n- sunset.jpg', language: 'text' }],
          },
          {
            title: 'The first photo scrolls into view',
            caption: 'The beach photo appears on screen, so your code calls `album.show(0)`.',
            focus: ['code', 'album'],
            activeEdges: ['c-a'],
            packets: [{ path: ['code', 'album'], label: 'show(0)' }],
          },
          {
            title: 'The album calls display',
            caption: 'The album calls `display()` on image 0. It believes it is talking to an image, and it is: the proxy is an `Image`.',
            focus: ['album', 'proxy'],
            activeEdges: ['a-p'],
            packets: [{ path: ['album', 'proxy'], label: 'display()' }],
          },
          {
            title: 'The proxy creates the real image',
            caption: '`realImage` is `null`, so the proxy runs `new RealImage("beach.jpg")`. This is the moment the cost is paid, and only for this one photo.',
            show: ['real', 'p-r'],
            focus: ['proxy', 'real'],
            activeEdges: ['p-r'],
            packets: [{ path: ['proxy', 'real'], label: 'new RealImage(…)' }],
          },
          {
            title: 'The real image reads the file',
            caption: 'The `RealImage` constructor reads the file from disk. This is the slow part.',
            show: ['disk', 'r-d'],
            focus: ['real', 'disk'],
            activeEdges: ['r-d'],
            nodeState: { real: { tone: 'busy', badge: 'loading' } },
            packets: [
              { path: ['real', 'disk'], label: 'read' },
              { path: ['disk', 'real'], label: 'image bytes', tone: 'data', delay: 1 },
            ],
            inspect: [{ label: 'Console', content: 'Loading beach.jpg from disk', language: 'text' }],
          },
          {
            title: 'The proxy forwards the call',
            caption: 'The proxy stores the new object in `realImage` and calls `display()` on it. The photo appears.',
            focus: ['proxy', 'real'],
            activeEdges: ['p-r'],
            packets: [{ path: ['proxy', 'real'], label: 'display()' }],
            inspect: [
              { label: 'proxy', content: 'fileName  = "beach.jpg"\nrealImage = real', language: 'text' },
              { label: 'Console', content: 'Showing beach.jpg', language: 'text' },
            ],
          },
          {
            title: 'The second display is direct',
            caption: 'Kabir scrolls away and back, so your code calls `show(0)` again. This time `realImage` is set, and the proxy forwards `display()` straight away. The file is not read again.',
            focus: ['code', 'album', 'proxy', 'real'],
            activeEdges: ['c-a', 'a-p', 'p-r'],
            nodeState: { real: { tone: 'ok', badge: 'reused' } },
            packets: [
              { path: ['code', 'album'], label: 'show(0)' },
              { path: ['album', 'proxy', 'real'], label: 'display()', delay: 1 },
            ],
            inspect: [{ label: 'Console', content: 'Showing beach.jpg', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Not safe with several threads',
      text: 'If two threads call `display()` on the same proxy at the same moment, both can see `null`, and both can load the file. In single-threaded code that cannot happen. Where it can, the check and the creation need protecting, as [Designing thread-safe classes](lesson:thread-safe-design) explains.',
    },
    {
      kind: 'text',
      text: '**A virtual proxy turns “load everything now” into “load each thing the first time someone asks”.**',
    },
    { kind: 'heading', text: 'A cache in front of a slow service' },
    {
      kind: 'text',
      text: 'Kabir also backs up his photos to a family photo library in the cloud. Every call to it is a request over the network, which takes far longer than reading memory. And people swipe back and forth, asking for the same photo again and again. The library’s interface has two methods: download a photo, and delete one.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'PhotoLibrary.java',
      caption: 'The subject for the next three classes.',
      code: `public interface PhotoLibrary {
    String download(String photoId);

    void delete(String photoId);
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'photoLibrary.ts',
          code: `interface PhotoLibrary {
  download(photoId: string): string;
  delete(photoId: string): void;
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The real subject would send a network request for every call. Here it prints a line and returns a string that stands in for the photo’s bytes.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'CloudPhotoLibrary.java',
      caption: 'The real subject: every call is a slow network request.',
      code: `public class CloudPhotoLibrary implements PhotoLibrary {
    @Override
    public String download(String photoId) {
        System.out.println("Cloud: downloading " + photoId);
        return "bytes of " + photoId;
    }

    @Override
    public void delete(String photoId) {
        System.out.println("Cloud: deleted " + photoId);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'cloudPhotoLibrary.ts',
          code: `class CloudPhotoLibrary implements PhotoLibrary {
  download(photoId: string): string {
    console.log(\`Cloud: downloading \${photoId}\`);
    return \`bytes of \${photoId}\`;
  }

  delete(photoId: string): void {
    console.log(\`Cloud: deleted \${photoId}\`);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The caching proxy keeps a map from photo ID to data. A **cache hit** means the answer is already in the map, so the network is skipped. A **cache miss** means it is not, so the proxy asks the real library and stores the answer for next time.\n\nNotice `delete`. After deleting a photo, the proxy removes it from the map too. Otherwise it would keep serving a photo that no longer exists. Keeping a cache in step with the real data is called **cache invalidation**.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'CachingPhotoLibrary.java',
      caption: 'A caching proxy: download each photo once.',
      code: `import java.util.HashMap;
import java.util.Map;

public class CachingPhotoLibrary implements PhotoLibrary {
    private final PhotoLibrary target;
    private final Map<String, String> cache = new HashMap<>();

    public CachingPhotoLibrary(PhotoLibrary target) {
        this.target = target;
    }

    @Override
    public String download(String photoId) {
        String cached = cache.get(photoId);
        if (cached != null) {
            System.out.println("Cache: hit " + photoId);
            return cached;
        }
        String photo = target.download(photoId);
        cache.put(photoId, photo);
        return photo;
    }

    @Override
    public void delete(String photoId) {
        target.delete(photoId);
        cache.remove(photoId);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'cachingPhotoLibrary.ts',
          code: `class CachingPhotoLibrary implements PhotoLibrary {
  private readonly target: PhotoLibrary;
  private readonly cache = new Map<string, string>();

  constructor(target: PhotoLibrary) {
    this.target = target;
  }

  download(photoId: string): string {
    const cached = this.cache.get(photoId);
    if (cached !== undefined) {
      console.log(\`Cache: hit \${photoId}\`);
      return cached;
    }
    const photo = this.target.download(photoId);
    this.cache.set(photoId, photo);
    return photo;
  }

  delete(photoId: string): void {
    this.target.delete(photoId);
    this.cache.delete(photoId);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Unlike `ImageProxy`, this proxy is handed its real object, typed as the interface, `PhotoLibrary`. That will let proxies wrap each other.\n\nThis cache never forgets anything, so it grows without limit. A real one caps its size and evicts old entries, as the [LRU cache project](lesson:project-lru-cache) builds, and may expire entries after a time ([Cache invalidation and eviction](lesson:system-design/cache-invalidation-and-eviction)). **A cache answers the same question twice for the price of once, as long as you remember to forget.**',
    },
    { kind: 'heading', text: 'A guard at the gate' },
    {
      kind: 'text',
      text: 'Kabir shares the family album with his cousin Neha. She may look at every photo, but she must never delete one. That check is the society guard’s job: stand in front of the library and decide who gets through. A small enum holds the two roles.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Role.java',
      caption: 'The roles a user can have.',
      code: `public enum Role {
    VIEWER,
    ADMIN
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'role.ts',
          code: `type Role = 'VIEWER' | 'ADMIN';`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'When the check fails, the guard throws an exception, so the refusal cannot be ignored by accident. A dedicated exception type lets callers catch exactly this case.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'AccessDeniedException.java',
      caption: 'Thrown when the caller’s role does not allow a request.',
      code: `public class AccessDeniedException extends RuntimeException {
    public AccessDeniedException(String message) {
        super(message);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'accessDeniedException.ts',
          code: `class AccessDeniedException extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'AccessDeniedException';
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The protection proxy is given the current user’s role when it is created. In a real app the role would come from the logged-in session ([Authentication and authorization](lesson:system-design/authentication-and-authorization)). Anyone may download. Only an admin may delete.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'ProtectedPhotoLibrary.java',
      caption: 'A protection proxy: check the role before forwarding.',
      code: `public class ProtectedPhotoLibrary implements PhotoLibrary {
    private final PhotoLibrary target;
    private final Role role;

    public ProtectedPhotoLibrary(PhotoLibrary target, Role role) {
        this.target = target;
        this.role = role;
    }

    @Override
    public String download(String photoId) {
        return target.download(photoId);
    }

    @Override
    public void delete(String photoId) {
        if (role != Role.ADMIN) {
            throw new AccessDeniedException(role + " cannot delete " + photoId);
        }
        target.delete(photoId);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'protectedPhotoLibrary.ts',
          code: `class ProtectedPhotoLibrary implements PhotoLibrary {
  private readonly target: PhotoLibrary;
  private readonly role: Role;

  constructor(target: PhotoLibrary, role: Role) {
    this.target = target;
    this.role = role;
  }

  download(photoId: string): string {
    return this.target.download(photoId);
  }

  delete(photoId: string): void {
    if (this.role !== 'ADMIN') {
      throw new AccessDeniedException(\`\${this.role} cannot delete \${photoId}\`);
    }
    this.target.delete(photoId);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`download` passes straight through. `delete` stops at the `if` unless the role is `ADMIN`. The real library holds no permission code, so it can be reused anywhere with different rules.\n\nEach proxy holds a `PhotoLibrary`, so proxies can wrap each other. The demo puts the guard outside the cache, and uses the library as Neha, a viewer.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Main.java',
      caption: 'A protection proxy around a caching proxy around the real library.',
      code: `public class Main {
    public static void main(String[] args) {
        PhotoLibrary library = new ProtectedPhotoLibrary(
                new CachingPhotoLibrary(new CloudPhotoLibrary()), Role.VIEWER);

        System.out.println(library.download("fort.jpg"));
        System.out.println(library.download("fort.jpg"));
        try {
            library.delete("fort.jpg");
        } catch (AccessDeniedException e) {
            System.out.println("Denied: " + e.getMessage());
        }
    }
}

// Output:
// Cloud: downloading fort.jpg
// bytes of fort.jpg
// Cache: hit fort.jpg
// bytes of fort.jpg
// Denied: VIEWER cannot delete fort.jpg`,
      alternatives: [
        {
          language: 'ts',
          filename: 'main.ts',
          code: `const library: PhotoLibrary = new ProtectedPhotoLibrary(new CachingPhotoLibrary(new CloudPhotoLibrary()), 'VIEWER');

console.log(library.download('fort.jpg'));
console.log(library.download('fort.jpg'));
try {
  library.delete('fort.jpg');
} catch (e) {
  if (!(e instanceof AccessDeniedException)) throw e;
  console.log(\`Denied: \${e.message}\`);
}

// Output:
// Cloud: downloading fort.jpg
// bytes of fort.jpg
// Cache: hit fort.jpg
// bytes of fort.jpg
// Denied: VIEWER cannot delete fort.jpg`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** The first download went all the way to the cloud. The second was answered by the cache, so the cloud printed nothing. The delete never got past the guard. TypeScript cannot catch only one type of error, so its `catch` block checks the type itself and throws anything else on. Step through the three calls.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Two proxies in front of the real library',
        width: 800,
        height: 370,
        nodes: [sCode, sGuard, sCache, sCloud],
        edges: [
          { id: 'c-g', from: 'code', to: 'guard' },
          { id: 'g-c', from: 'guard', to: 'cache' },
          { id: 'c-cl', from: 'cache', to: 'cloud' },
        ],
        steps: [
          {
            title: 'Three objects, one interface',
            caption: 'All three are `PhotoLibrary` objects. Neha’s app holds the outermost one and cannot tell it from the real library.',
            focus: ['guard', 'cache', 'cloud'],
            inspect: [
              {
                label: 'State',
                content: 'guard.role   = VIEWER\nguard.target -> cache\ncache.target -> cloud\ncache.cache  = {}',
                language: 'text',
              },
            ],
          },
          {
            title: 'A download request',
            caption: 'Neha opens the fort photo, so the app calls `download("fort.jpg")`. The call reaches the guard first.',
            focus: ['code', 'guard'],
            activeEdges: ['c-g'],
            packets: [{ path: ['code', 'guard'], label: 'download(fort.jpg)' }],
          },
          {
            title: 'Downloads are allowed for everyone',
            caption: 'The guard has no rule for downloads, so it forwards the call to its target, the caching proxy.',
            focus: ['guard', 'cache'],
            activeEdges: ['g-c'],
            packets: [{ path: ['guard', 'cache'], label: 'download(fort.jpg)' }],
          },
          {
            title: 'A cache miss',
            caption: 'The map is empty, so the caching proxy must ask the real library. This is the slow network request.',
            focus: ['cache', 'cloud'],
            activeEdges: ['c-cl'],
            nodeState: { cache: { tone: 'warn', badge: 'miss' } },
            packets: [{ path: ['cache', 'cloud'], label: 'download(fort.jpg)' }],
            inspect: [{ label: 'Console', content: 'Cloud: downloading fort.jpg', language: 'text' }],
          },
          {
            title: 'The cache keeps a copy',
            caption: 'The real library returns the photo. The caching proxy stores it in its map before passing it on.',
            focus: ['cache', 'cloud'],
            activeEdges: ['c-cl'],
            packets: [{ path: ['cloud', 'cache'], label: 'bytes of fort.jpg', tone: 'response' }],
            inspect: [{ label: 'cache.cache', content: '{ "fort.jpg" = "bytes of fort.jpg" }', language: 'text' }],
          },
          {
            title: 'The photo comes back',
            caption: 'The data travels back out through the guard to Neha’s app.',
            focus: ['code', 'guard', 'cache'],
            activeEdges: ['g-c', 'c-g'],
            packets: [{ path: ['cache', 'guard', 'code'], label: 'bytes of fort.jpg', tone: 'response' }],
          },
          {
            title: 'The second download is a hit',
            caption: 'Neha swipes back to the same photo. This time the caching proxy finds it in its map and answers at once. The real library is not called.',
            focus: ['code', 'guard', 'cache'],
            activeEdges: ['c-g', 'g-c'],
            nodeState: { cache: { tone: 'ok', badge: 'hit' } },
            packets: [
              { path: ['code', 'guard', 'cache'], label: 'download(fort.jpg)' },
              { path: ['cache', 'guard', 'code'], label: 'bytes of fort.jpg', tone: 'response', delay: 2 },
            ],
            inspect: [{ label: 'Console', content: 'Cache: hit fort.jpg', language: 'text' }],
          },
          {
            title: 'A delete request',
            caption: 'Neha taps Delete. The app calls `delete("fort.jpg")`, and again the guard sees it first.',
            focus: ['code', 'guard'],
            activeEdges: ['c-g'],
            packets: [{ path: ['code', 'guard'], label: 'delete(fort.jpg)' }],
          },
          {
            title: 'The guard refuses',
            caption: 'The role is `VIEWER`, not `ADMIN`. The guard throws `AccessDeniedException`. The cache and the real library never see the request, so the photo and the cached copy are both untouched.',
            focus: ['code', 'guard'],
            activeEdges: ['c-g'],
            nodeState: { guard: { tone: 'error', badge: 'denied' } },
            packets: [{ path: ['guard', 'code'], label: 'AccessDenied', tone: 'error' }],
            inspect: [{ label: 'Console', content: 'Denied: VIEWER cannot delete fort.jpg', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Kabir owns the album, so his app builds the same stack with a guard created with `Role.ADMIN`. His delete takes the other branch of the guard’s `if`, and shows why the cache must forget.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'An admin’s delete goes through, and the cache forgets',
        width: 800,
        height: 370,
        nodes: [
          { ...sCode, sublabel: 'Kabir’s app', info: 'The app on Kabir’s phone. He owns the album, so his guard was created with the role `ADMIN`.' },
          { ...sGuard, info: 'Kabir’s guard: the same class as Neha’s, created with the role `ADMIN`, so deletes pass.' },
          sCache,
          sCloud,
        ],
        edges: [
          { id: 'c-g', from: 'code', to: 'guard' },
          { id: 'g-c', from: 'guard', to: 'cache' },
          { id: 'c-cl', from: 'cache', to: 'cloud' },
        ],
        steps: [
          {
            title: 'Kabir’s own guard',
            caption: 'Kabir’s app holds the same three kinds of object. His guard has the role `ADMIN`, and his cache already holds the fort photo.',
            focus: ['guard', 'cache', 'cloud'],
            inspect: [{ label: 'State', content: 'guard.role  = ADMIN\ncache.cache = { "fort.jpg" = "bytes of fort.jpg" }', language: 'text' }],
          },
          {
            title: 'Kabir deletes the fort photo',
            caption: 'Kabir taps Delete, and his app calls `delete("fort.jpg")`. The guard sees it first, as always.',
            focus: ['code', 'guard'],
            activeEdges: ['c-g'],
            packets: [{ path: ['code', 'guard'], label: 'delete(fort.jpg)' }],
          },
          {
            title: 'The guard lets an admin through',
            caption: 'The role is `ADMIN`, so the `if` does not throw. The guard forwards the delete to the caching proxy.',
            focus: ['guard', 'cache'],
            activeEdges: ['g-c'],
            nodeState: { guard: { tone: 'ok', badge: 'ADMIN: allowed' } },
            packets: [{ path: ['guard', 'cache'], label: 'delete(fort.jpg)' }],
          },
          {
            title: 'The real delete runs first',
            caption: 'The caching proxy passes the delete on to the real library, which removes the photo.',
            focus: ['cache', 'cloud'],
            activeEdges: ['c-cl'],
            nodeState: { cloud: { tone: 'ok', badge: 'deleted' } },
            packets: [{ path: ['cache', 'cloud'], label: 'delete(fort.jpg)' }],
            inspect: [{ label: 'Console', content: 'Cloud: deleted fort.jpg', language: 'text' }],
          },
          {
            title: 'Then the cache forgets',
            caption: 'Next, the caching proxy removes `fort.jpg` from its map. Without this line, it would keep handing out a photo that no longer exists. This is cache invalidation.',
            focus: ['cache'],
            nodeState: { cache: { tone: 'busy', badge: 'invalidated' } },
            inspect: [{ label: 'cache.cache', content: '{ }', language: 'text' }],
          },
          {
            title: 'The delete returns',
            caption: 'The call returns out through both proxies. The guard allowed it, the real library did it, and the cache can no longer serve the deleted photo.',
            focus: ['code', 'guard', 'cache'],
            activeEdges: ['g-c', 'c-g'],
            packets: [{ path: ['cache', 'guard', 'code'], label: 'done', tone: 'response' }],
          },
        ],
      },
    },
    {
      kind: 'think',
      question: 'What would go wrong if the caching proxy were the outer layer and the guard the inner one?',
      answer: 'Downloads would still work, and so would the delete check, because a delete passes through the cache to the guard. But any rule on *downloads* would be skipped for cached photos. Suppose private photos may only be downloaded by their owner. Once anyone has downloaded one, the cache would hand it to every later caller without asking the guard.\n\nIt is like a society that puts its guard behind the parcel room instead of at the gate: anyone could walk in and pick up parcels already delivered. Put access checks outside caches, so every request is checked.',
    },
    { kind: 'heading', text: 'Proxy or decorator?' },
    {
      kind: 'text',
      text: 'The caching and protection proxies look exactly like the add-ons in the [Decorator](lesson:decorator) lesson: same interface, one wrapped object, work before forwarding. In code, the two patterns can be identical. The difference is the reason for the wrapper.',
    },
    {
      kind: 'table',
      columns: ['', 'Proxy', 'Decorator'],
      rows: [
        ['Purpose', 'Controls access to the real object: when it is created, whether a call is allowed, whether it is needed at all', 'Adds behavior to the object: extra butter on a dosa, buffering on a stream'],
        ['Who creates the wrapped object', 'Often the proxy itself (a virtual proxy creates the real image)', 'The client, which stacks the layers it wants'],
        ['Does the call always reach the real object?', 'Not always: a cache hit or a denied request stops at the proxy', 'Yes: a decorator always passes the call on'],
        ['Typical type of the reference', 'Sometimes the concrete class, as `ImageProxy` holds a `RealImage`', 'The interface, so any component can be wrapped'],
      ],
    },
    {
      kind: 'text',
      text: 'There is a fourth classic kind. A **remote proxy** represents an object that lives in another process or on another machine. Calling it looks like a normal method call, but the proxy turns it into a network request. The gRPC documentation describes this for its clients: "On the client side, the client has a local object known as stub (for some languages, the preferred term is client)" that offers the same methods as the remote service.\n\n**A decorator adds something on the way through. A proxy decides whether, when and for whom there is a way through at all.**',
    },
    { kind: 'heading', text: 'Proxies built for you' },
    {
      kind: 'text',
      text: 'Writing a proxy class by hand for every interface gets repetitive. Both languages can create proxies while the program runs.\n\nIn Java, `java.lang.reflect.Proxy` "provides static methods for creating objects that act like instances of interfaces but allow for customized method invocation." Every call on such an object goes to one handler method, which can log, check or cache before calling the real object. In JavaScript and TypeScript, the built-in `Proxy` object wraps another object, and its handler can intercept operations such as reading and writing properties.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Spring and the self-call trap',
      text: 'The Spring framework uses proxies for features such as declarative transactions. Its documentation says this support "is enabled via AOP proxies", built with JDK dynamic proxies or a library called CGLIB. The same documentation warns about a catch that applies to every proxy. Once a call reaches the real object, any call it makes on itself, through `this`, does not go through the proxy, so the proxy’s extra behavior does not run for that inner call.',
    },
    {
      kind: 'text',
      text: 'Think of the guard again: he checks everyone at the gate, but a resident walking from one room of the flat to another never passes the gate at all.\n\nThe word *proxy* is also used for network servers that stand between clients and other servers. The idea is the same at a larger scale: a stand-in that forwards requests and can cache, check or route them on the way ([Reverse proxies and API gateways](lesson:system-design/reverse-proxies-and-api-gateways)).',
    },
    { kind: 'heading', text: 'When to use a proxy, and when not' },
    {
      kind: 'list',
      items: [
        '**Use a virtual proxy** when an object is expensive to create and often not needed, such as large images, documents or reports.',
        '**Use a caching proxy** when the same slow requests repeat and slightly old answers are acceptable, or can be invalidated reliably.',
        '**Use a protection proxy** to keep access checks out of the real class, so it can be reused in places with different rules.',
        '**Skip it** when the real object is cheap and always used. A lazy proxy would add a class and a `null` check for nothing.',
        '**Watch the costs:** an extra object on every call, delays that appear at surprising moments (the first `display` is slow), and the self-call trap above.',
      ],
    },
    { kind: 'heading', text: 'Related patterns' },
    {
      kind: 'table',
      columns: ['Pattern', 'How it compares'],
      rows: [
        ['[Decorator](lesson:decorator)', 'Same structure. A decorator adds behavior and always forwards. A proxy controls access and may not forward at all.'],
        ['[Adapter](lesson:adapter)', 'An adapter gives an object a *different* interface. A proxy keeps the *same* one, so it can be swapped in without the client noticing.'],
        ['[Facade](lesson:facade)', 'A facade has its own simpler interface over many objects. A proxy has the same interface as one object.'],
      ],
    },
  ],
  takeaways: [
    'A **proxy** has the same interface as a real object and controls access to it, like a guard at the gate, so the client cannot tell them apart.',
    'A **virtual proxy** creates an expensive object only on first use. A **caching proxy** remembers results. A **protection proxy** checks permissions before forwarding.',
    'Because proxies share the interface, they can wrap each other. Put access checks outside caches so every request is checked.',
    'Proxy and Decorator can look identical in code. A proxy controls access and may stop a call. A decorator adds behavior and always passes the call on.',
    'Java’s `java.lang.reflect.Proxy` and JavaScript’s `Proxy` create proxies at run time. Calls an object makes on itself through `this` bypass its proxy.',
  ],
  explainIt:
    'A proxy is a stand-in object with the same interface as the real object, which controls access to it, like a security guard at a society gate. For example, an `ImageProxy` implements `Image` and stores only the file name. It creates the expensive `RealImage` the first time `display` is called, so an album of 200 photos loads only the photos that scroll into view, and the album code does not change. The same shape gives a caching proxy, which keeps downloaded results in a map, and a protection proxy, which checks the user’s role before forwarding a delete. A proxy looks like a decorator, but its purpose is control, and it may answer or refuse without calling the real object. Frameworks such as Spring generate proxies at run time.',
  references: [
    {
      title: 'Proxy',
      url: 'https://refactoring.guru/design-patterns/proxy',
      source: 'Refactoring.Guru',
      note: 'The pattern with diagrams, the main kinds of proxy, and comparisons with Adapter, Decorator and Facade.',
    },
    {
      title: 'Proxy (Java SE 21)',
      url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/reflect/Proxy.html',
      source: 'Oracle JDK documentation',
      note: 'How Java creates proxy classes at run time and routes every call to an invocation handler. Advanced.',
    },
    {
      title: 'Proxy',
      url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Proxy',
      source: 'MDN Web Docs',
      note: 'JavaScript’s built-in Proxy object, its handler and traps, with examples.',
    },
    {
      title: 'Proxying Mechanisms',
      url: 'https://docs.spring.io/spring-framework/reference/core/aop/proxying.html',
      source: 'Spring Framework documentation',
      note: 'How Spring builds proxies, and a clear explanation of why self-calls bypass them.',
    },
  ],
});
