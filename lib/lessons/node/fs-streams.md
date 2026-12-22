You want to move the water of a swimming pool into the garden. Either you find a bucket as large as the pool. Or you take a **hose**. With the hose only a little water is in it at any moment, no matter how big the pool is. In Node, the hose is called a **stream**.

## Small files: all at once

```js
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

const dir = await mkdtemp(path.join(tmpdir(), "demo-"));
const file = path.join(dir, "note.txt");
await writeFile(file, "milk\nbread\n");
const text = await readFile(file, "utf8");
console.log(text.trim().split("\n"));
await rm(dir, { recursive: true });
```
```out
[ 'milk', 'bread' ]
```

Without `"utf8"` you do not get a text but a **buffer**: the raw bytes. For pictures that is right, for texts it is not.

## Large files: the hose

A 4 GB log file. `readFile` wants 4 GB of memory. If ten users do it at the same time, the server is dead.

With a stream there are always only about 64 KB in memory. It does not matter whether the file has 4 MB or 4 TB.

```js
import { Readable, Transform, Writable } from "node:stream";
import { pipeline } from "node:stream/promises";

const upper = new Transform({
  transform(chunk, _encoding, done) { done(null, chunk.toString().toUpperCase()); },
});
let out = "";
const sink = new Writable({
  write(chunk, _encoding, done) { out += chunk; done(); },
});
await pipeline(Readable.from(["hel", "lo ", "stream"]), upper, sink);
console.log(out);
```
```out
HELLO STREAM
```

| Kind | Role | Example |
| Readable | the tap | a file, a request |
| Transform | something in the middle | compress, encrypt |
| Writable | the watering can | a file, the answer |

`pipeline` joins the hoses. In practice: `pipeline(createReadStream("a.log"), createGzip(), createWriteStream("a.gz"))`. Three hoses, and a file of any size is compressed.

> The data flows through. It never lies there all at once.

## Backpressure: when the watering can is full

The tap gives 100 litres per second, the garden takes in 10. Without a brake there is a flood: the data piles up in memory.

So the slow one must be able to say "stop!" to the fast one. This is **backpressure**.

1. `write()` returns `false`: I am full.
2. The source pauses.
3. The event `drain`: empty again, go on.

!flow

You rarely have to do this yourself. `pipeline` does it for you, and it also closes everything properly if there is an error in the middle. The old `.pipe()` does not do that: after an error, files stay open. So always `pipeline`.

!diagram

## Line by line

```js
import { createInterface } from "node:readline";
import { Readable } from "node:stream";

let errors = 0;
for await (const line of createInterface({ input: Readable.from(["ok\nERR", "OR x\nok\n"]) })) {
  if (line.startsWith("ERROR")) errors++;
}
console.log(errors);
```
```out
1
```

Look at the pieces: "ERR" and "OR x" came separately! The border between two pieces lies anywhere, also in the middle of a word. `readline` puts it together again. If you cut it yourself, you must think of that.

## Is readFileSync always bad?

When **starting**, no: read the settings once, nobody is waiting yet. In a handler, yes: the one waiter stands at the disk and everybody waits ([[runtime]]).

?? You send a 2 GB video to the user. What fits?
* pipeline(createReadStream(file), res)
- res.send(await readFile(file))
- readFileSync
= Only a small piece is in memory, and if the user is slow, the disk waits by itself.

## Simply remember

- Small: readFile. Large: stream.
- pipeline instead of pipe.
- Backpressure: the slow one brakes the fast one.
