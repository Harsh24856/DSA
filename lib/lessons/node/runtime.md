A fish lives in water. JavaScript used to live only in the browser. In 2009 somebody took the engine out of Chrome (**V8**), and built a body around it: with hands for files, ears for the network. That is **Node**. The same language, another world.

## What is different from the browser?

| | Browser | Node |
| Page, buttons, `document` | yes | no |
| Files, network ports | no | yes |
| Who uses it | your user | your server |
| JavaScript itself | the same | the same |

```js
import os from "node:os";
import path from "node:path";
console.log(typeof document, typeof process);
console.log(path.join("home", "asha", "notes.txt"));
console.log(os.cpus().length > 0);
```
```out
undefined object
home/asha/notes.txt
true
```

`node:os` and `node:path` are built in. The word `node:` in front says: this comes from Node itself and not from the Internet.

## One waiter

In many servers each guest gets their own waiter (a thread). 1,000 guests, 1,000 waiters, most of whom are standing around waiting for the kitchen.

Node has **one** waiter. They take the order, shout it into the kitchen and go straight to the next table. When a dish is ready, the bell rings, and they bring it.

How can one be enough? Because a web server almost only **waits**: for the database, for files, for other servers. The waiter himself has little to do.

!diagram

The kitchen is called **libuv**. It waits for the network through the operating system, and for files and passwords it has a few helpers (4 threads).

> Node is good at waiting and bad at calculating.

### What the waiter must never do

If they peel potatoes for five seconds themselves, **all** guests wait for five seconds. In code: a large calculation, a loop over millions. Then nobody gets an answer any more.

If you do have to calculate: a **worker thread** (a helper in the back room), or hand it over to another service.

?? A handler calculates for 2 seconds. Meanwhile 50 others ask. What happens?
* All 50 wait
- They are served by other threads
- Node starts 50 new processes
= There is only one waiter for your code.

## Modules: divide into files

```text
// math.js
export function add(a, b) { return a + b; }

// main.js
import { add } from "./math.js";
```

:::
#### ES modules
`import` and `export`. The standard, also in the browser. Set `"type": "module"` in package.json.
#### CommonJS
`require` and `module.exports`. The old way. You will still see it in many projects.
:::

With ES modules you must write the ending: `"./math.js"`, not `"./math"`.

## process: the program about itself

- `process.argv`: what stood behind the command
- `process.env.PORT`: settings from outside, for passwords and addresses
- `process.exit(1)`: end, and 1 means "with an error"

## package.json and npm

`package.json` is the list of ingredients: which packages, which commands. `npm install` fetches them. In `package-lock.json` stands exactly **which** version, so that it is the same on every computer. Both go into Git, `node_modules` does not.

## Simply remember

- Node: V8 plus files and network.
- One waiter who never waits.
- Never calculate for a long time in the handler.
