You lock the front door, but the kitchen window is open. A burglar does not need a clever trick. They walk around the house and look for what was **forgotten**. Almost all break-ins into web apps happen like this. So this lesson is a list: walk around your own house.

## The round

| Window | How to close it |
| everything that comes in is believed | check with a schema (zod), refuse the rest |
| SQL put together from texts | placeholders, see [[data]] |
| guess passwords without end | limit the number of attempts |
| errors with file names go to the user | general message outside, details in the log |
| old packages with known holes | `npm audit`, update regularly |
| passwords in the code | environment variables |
| no protective headers | `helmet()` |

!diagram

> Never trust anything that comes from outside.

Not the body, not the query, not the headers, not even your own frontend. Anybody can write a request by hand.

## Is this really yours?

The most common hole today is not a trick at all. You are user 7 and open `/orders/100`. It is your order. Now you type `/orders/101`. Do you see somebody else's order?

```js
const orders = [{ id: 100, userId: 7 }, { id: 101, userId: 8 }];
const bad = (id) => orders.find((o) => o.id === id);
const good = (id, me) => orders.find((o) => o.id === id && o.userId === me);

console.log(bad(101));
console.log(good(101, 7));
```
```out
{ id: 101, userId: 8 }
undefined
```

Being logged in is not enough. With **every** access ask: does it belong to this user? And if not, answer 404, so that one does not even learn that it exists.

## Slowing down: the rate limit

A robot tries out 1,000 passwords per second. Allow only 5 attempts per minute.

```js
function limiter(max, ms) {
  const seen = new Map();
  return (key, now) => {
    const recent = (seen.get(key) ?? []).filter((t) => now - t < ms);
    if (recent.length >= max) return false;
    seen.set(key, [...recent, now]);
    return true;
  };
}
const allow = limiter(2, 1000);
console.log(allow("ip1", 0), allow("ip1", 100), allow("ip1", 200), allow("ip1", 1100));
```
```out
true true false true
```

Two per second. The third is refused with **429**. At 1100 the first has expired, and it is allowed again. With several servers the counter must be in a shared place, Redis for example.

## CORS: the great misunderstanding

You open evil.com. A script there wants to read your mails from mail.com, with your cookies. The **browser** stops it: a page may not simply read the answers of another. With the CORS headers mail.com can say: "app.mail.com may".

So what does CORS protect? The **user**, in the browser. It does not protect your API at all: a script outside of a browser does not care about it.

- `cors({ origin: "https://app.example.com" })`: good.
- `origin: "*"` : only for data that everybody may read anyway.

?? CORS allows only your page. Can somebody call the API with curl all the same?
* Yes, only browsers respect CORS
- No, the server refuses
- Only with a VPN
= That is why you still need login and permissions on the server.

## Ready for the real world

- **Several processes**: one Node process uses one core. Start one per core, or several containers with a load balancer in front.
- **No memory in the process**: sessions belong in Redis, otherwise the second process does not know the user.
- **Health check**: an address `/health` that says "I am alive".
- **Stop politely**: at `SIGTERM` take no new guests, serve those who are there, then close.
- **Write a log** that a machine can read, with a number per request. Never passwords in it.

## Simply remember

- Check everything that comes in.
- Logged in does not mean allowed. Check the owner.
- CORS protects the user, not the API.
- No secrets in the code and none in the errors.
