Your app needs an address and a password for the database. Where do you write them? Not into the code. The code goes to GitHub, and then everybody knows them. It is like writing your PIN on the bank card.

## Settings come from outside

```js
function loadConfig(env) {
  const missing = ["DATABASE_URL", "SESSION_SECRET"].filter((k) => !env[k]);
  if (missing.length) throw new Error(`Missing: ${missing.join(", ")}`);
  return { db: env.DATABASE_URL, secret: env.SESSION_SECRET, port: Number(env.PORT ?? 3000) };
}

console.log(loadConfig({ DATABASE_URL: "postgres://x", SESSION_SECRET: "s" }).port);
try {
  loadConfig({ SESSION_SECRET: "s" });
} catch (e) {
  console.log(e.message);
}
```
```out
3000
Missing: DATABASE_URL
```

In real life you call `loadConfig(process.env)`. While developing, the values are in a file `.env`, and it belongs in `.gitignore`.

Check **at the start**, all at once. Better the app does not start at all than that it crashes at night at the first payment.

## A pool of connections

Opening a connection to the database costs perhaps 20 to 50 ms: greeting, encryption, logging in. And a database can only take a limited number of them, often 100.

So you do not call a new taxi for each trip. You keep ten taxis waiting. Whoever needs one takes it and gives it back afterwards. This is a **pool**.

```text
const pool = new Pool({ connectionString: config.db, max: 10 });   // once, at the start
const { rows } = await pool.query("SELECT * FROM users WHERE id = $1", [id]);
```

All ten on their way? Then the eleventh waits a moment. This is good: it protects the database.

> One pool for the whole app, opened once. Never one per request.

## SQL injection: the most famous hole

```js
import { DatabaseSync } from "node:sqlite";
const db = new DatabaseSync(":memory:");
db.exec("CREATE TABLE users (name TEXT, secret TEXT); INSERT INTO users VALUES ('asha', 'A1'), ('ravi', 'R2')");

const input = "x' OR '1'='1";
console.log(db.prepare(`SELECT name FROM users WHERE name = '${input}'`).all().length);
console.log(db.prepare("SELECT name FROM users WHERE name = ?").all(input).length);
```
```out
2
0
```

What happened in the first line? The input has closed the quotation mark and written its own SQL. The question became: name is x **or** 1 equals 1. The latter is always true. So **all** users come.

In the second line there is a `?`. The text is handed over separately, as **data**. The database looks for somebody who is really called `x' OR '1'='1`. Nobody.

Never put a query together with `+` or `${}`. No exceptions.

## Three layers

| Layer | Knows about | Does not know |
| Route, controller | req, res, numbers | SQL |
| Service | the rules ("at most 3 orders") | HTTP |
| Repository | SQL | HTTP and rules |

!diagram

Why? You can test the rules without a server and without a database. And if you change the database, you change only one layer.

## The N+1 problem

You show 100 posts, and for each the name of the author.

```text
const posts = await getPosts();                          // 1 query
for (const p of posts) p.author = await getUser(p.userId);   // 100 more
```

101 queries of 5 ms each: about half a second. Better collect all the ids and ask **once**: `WHERE id = ANY($1)`, or a join right away. Then it is 2 queries, or just 1.

The tricky part: with 5 posts on your computer you do not notice. So look at the log: does the same query come again and again?

?? An admin page is slow: 1 query for the orders, then one per order for the customer. What helps?
* Fetch all customers in one query
- A larger pool
- A faster server
= The number of trips is the problem, not the speed of a single one.

## Simply remember

- Secrets come from the environment, checked at the start.
- One pool, opened once.
- Values always with placeholders.
- No query in a loop.
