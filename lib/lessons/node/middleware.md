At the airport: check the ticket, scan the bag, show the passport, get on. At each station you are either let through or sent away. The order is fixed. In Express these stations are called **middleware**.

## One station

```text
function logger(req, res, next) {
  console.log(req.method, req.url);
  next();
}
```

Each station has three possibilities:

1. Look at something or add something, then `next()`: please go on.
2. Send an answer itself: end of the journey.
3. `next(error)`: straight to the first-aid station.

And what if it does **nothing** of that? Then the guest stands there for ever. The browser loads and loads. The most common mistake for beginners is a forgotten `next()`.

!flow

## Build it yourself

To understand it, we build the core of Express in ten lines:

```js
function run(stations, req) {
  const log = [];
  let i = 0;
  const next = () => {
    const station = stations[i++];
    if (station) station(req, log, next);
  };
  next();
  return log;
}

const logger = (req, log, next) => { log.push("log " + req.url); next(); };
const auth = (req, log, next) => { if (req.user) next(); else log.push("401"); };
const handler = (req, log) => { log.push("hello " + req.user); };

console.log(run([logger, auth, handler], { url: "/me", user: "Asha" }));
console.log(run([logger, auth, handler], { url: "/me" }));
```
```out
[ 'log /me', 'hello Asha' ]
[ 'log /me', '401' ]
```

The second one is stopped at `auth`. The handler never hears of them. That is the whole magic: a list and a counter.

## Where do you hang it up?

| Place | Holds for |
| `app.use(fn)` | every request |
| `router.use(fn)` | all routes of this file |
| `app.get("/admin", auth, handler)` | only this route |

> The order in the file is the order at the airport.

If the login check stands **after** the route, it does not protect it. If `express.json()` stands after the route, `req.body` is empty there.

!diagram

## A station with settings

Sometimes only admins may pass, sometimes editors too. So you write a function that **builds** a station:

```text
const requireRole = (role) => (req, res, next) =>
  req.user?.role === role ? next() : res.status(403).json({ error: "Not allowed" });

app.delete("/users/:id", requireRole("admin"), removeUser);
```

`requireRole("admin")` is called at once and gives back the real station. It is a closure: it remembers the "admin".

## The first-aid station

An error middleware has **four** parameters. That is how Express recognises it:

```text
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status ?? 500).json({ error: "Something went wrong" });
});
```

- It stands at the **very end**, after all routes.
- It writes the details into the log, for you.
- It tells the guest only something general. An error message with file names helps attackers.
- All four parameters must be there, even if you do not use `next`.

And directly before it: a normal middleware without a path that answers 404. Whoever gets there did not fit any route.

?? You put the error handler in front of the routes. What happens?
* It does not catch the errors of the routes behind it
- It catches everything all the same
- Express does not start
= An error only goes forward, to the next error station behind it.

## Simply remember

- (req, res, next): go on, answer, or report an error.
- The order decides.
- Four parameters is the error handler, and it stands last.
