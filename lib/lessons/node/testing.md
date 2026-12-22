You repair the brakes of a car. Do you then just drive off onto the motorway? You first try them in the yard. A **test** is the yard. And because the computer drives, you can try a hundred things in two seconds after every change.

## The smallest test

```js
import assert from "node:assert/strict";

function price(amount, isStudent) {
  if (amount < 0) throw new Error("negative");
  return isStudent ? amount * 0.8 : amount;
}

assert.equal(price(100, false), 100);
assert.equal(price(100, true), 80);
assert.throws(() => price(-1, false), /negative/);
console.log("all fine");
```
```out
all fine
```

`assert.equal(what comes out, what should come out)`. If it is right, nothing happens. If not, it bangs. That is all there is to testing.

Look at what was tested: the normal case, the special case, and the **wrong** input. Most people forget the third.

> Normal, special, wrong.

## Three sizes

| Kind | Tests | How many |
| **Unit** | one function | many, they take milliseconds |
| **Integration** | several parts together: address, checks, database | some, the most valuable ones for an API |
| **End to end** | everything, with a browser | few, slow |

!diagram

## Test an API

The trick from [[http]] pays off now. `app.js` exports the app without starting it. So the test starts it itself, on a free port:

```text
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { app } from "../app.js";

let server, base;
before(() => new Promise((ready) => {
  server = app.listen(0, () => { base = `http://localhost:${server.address().port}`; ready(); });
}));
after(() => server.close());

test("creates a note", async () => {
  const res = await fetch(`${base}/notes`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title: "Milk" }),
  });
  assert.equal(res.status, 201);
  assert.equal((await res.json()).title, "Milk");
});

test("refuses an empty title", async () => {
  const res = await fetch(`${base}/notes`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "{}",
  });
  assert.equal(res.status, 400);
});
```

- `before`: set up once. `after`: tidy up.
- `listen(0)`: any free port, so that nothing gets in the way.
- Start it with `node --test`. No extra package needed.

You test like a real guest: from outside, over HTTP. You may rebuild everything inside, and the test still holds.

## What is worth testing?

For every route these questions:

1. Does it work with good input?
2. Bad input: 400?
3. Not logged in: 401? Not allowed: 403?
4. Not there: 404?
5. **Somebody else's** data: refused?

Number 5 is the most important and is most often missing ([[security]]).

What you do not test: Express itself, the database itself. Others have done that.

## Good tests

- **Independent**: each creates its own data. If test 3 only works after test 2, you will go crazy one day.
- **The name says what is expected**: "refuses an empty title", not "test 7".
- **No real outside world**: no real mails, no real payments. Put in a stand-in (**mock**).
- **A bug found?** First write a test that fails because of it. Then repair it. So it never comes back.

?? A test sometimes fails, sometimes it does not. What is the usual reason?
* It depends on time, order or data of other tests
- The computer is too slow
- Tests are random by nature
= Such "flaky" tests are poison: soon nobody believes any test any more. Repair or delete it.

## Simply remember

- Expected against actual, nothing more.
- Normal, special, wrong.
- Test the API from outside, on a free port.
- For each bug first a test.
