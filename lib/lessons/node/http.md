A pub. Somebody comes in and says: "GET me the menu." The landlord looks at what is wanted, fetches it and hands it over. A web server does nothing else: listen, look, answer.

## With nothing but Node

```js
import http from "node:http";

const server = http.createServer((req, res) => {
  if (req.method === "GET" && req.url === "/hello") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ message: "Hi" }));
  } else {
    res.writeHead(404).end("Not found");
  }
});

await new Promise((ready) => server.listen(0, ready));
const base = `http://localhost:${server.address().port}`;
const good = await fetch(`${base}/hello`);
console.log(good.status, await good.json());
console.log((await fetch(`${base}/nothing`)).status);
server.close();
```
```out
200 { message: 'Hi' }
404
```

- `req`: what the guest wants (method, address, headers, content).
- `res`: what you give (number, headers, content).
- `listen(0)`: "any free port", practical for trying out.

It works. But with 30 addresses it becomes a huge chain of `if`. And you would have to put together the content of a POST from pieces yourself.

## Express does the dull part

```text
import express from "express";

const app = express();
app.use(express.json());

app.get("/users/:id", (req, res) => {
  res.json({ id: Number(req.params.id) });
});

app.post("/users", (req, res) => {
  res.status(201).json({ id: 1, name: req.body.name });
});

app.listen(3000);
```

| Line | Meaning |
| `express.json()` | turns the JSON in the content into `req.body` |
| `app.get("/users/:id", ...)` | method and address. `:id` is a placeholder |
| `res.json(...)` | text, header and sending in one |
| `res.status(201)` | "created" |

!diagram

## Three places where data comes in

| Where | Example | For |
| `req.params` | `/users/42` | **which** thing |
| `req.query` | `/users?page=2` | filter, sort, turn pages |
| `req.body` | the JSON of a POST | the **content** |

Careful: params and query are always **texts**. `"42" === 42` is false. So convert and check.

?? DELETE /notes/7. Where does the 7 come from?
* req.params
- req.query
- req.body
= It is part of the path and says which note is meant.

## One file is not enough

After the tenth route you do not find anything any more. So everybody divides it like this:

| File | Its one job |
| `server.js` | only starts it: `app.listen(...)` |
| `app.js` | puts everything together |
| `routes/` | which address goes where |
| `controllers/` | reads the wish, sends the answer |
| `middleware/` | checks in between, see [[middleware]] |
| `models/` | talks to the database |

It is like a restaurant: the reception, the waiter, the cook. Each does one thing.

> server.js starts, app.js builds. Then a test can use the app without starting it.

## Express 5

If an `async` function throws an error, Express 5 passes it on to the error handler by itself. In Express 4 the request simply hung, and you needed `try/catch` everywhere.

## Simply remember

- req is the wish, res the answer.
- params: which one. query: filter. body: content.
- Separate server.js and app.js.
