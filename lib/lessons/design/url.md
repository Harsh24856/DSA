A long address goes in, `sho.rt/aZ3k9Qx` comes out. Whoever opens it lands on the long one. It is the most asked design question, because it is small and has everything in it. We go through it in the order of a real interview ([[approach]]).

## What must it do?

- Make a short code for a long URL.
- Redirect everybody who opens it, **fast**.
- Perhaps own names and an end date.

And ask the question that decides all: how many reads per write? People click much more than they create. Say **100 to 1**.

## Numbers

100 million new links a month.

- per second: 100 million / 2.6 million seconds, about 39
- reads: about 3,858 per second
- one year: 1.2 billion rows of 500 bytes, 600 GB

Not many writes. Many small reads. So: a **cache** will be the hero.

## How long is the code?

We use a to z, A to Z, 0 to 9: 26 + 26 + 10 = 62 characters. With 7 places:

$$ 62^7 \approx 3.5 \text{ trillion} $$

At 1.2 billion a year, that lasts almost 3,000 years. With 6 places it is 57 billion, about 47 years. Seven it is.

## How do we make the code?

This is the deep dive. Two ideas:

:::
#### Hash the URL
Take MD5, keep 7 characters.

Two different URLs can get the **same** code. So look first, and try again on a collision.
#### Count, then write in base 62
Give each URL a number. Write this number with 62 digits instead of 10.

Two numbers are never equal, so there is **never** a collision.
:::

By hand, the number 125: 125 = 2 × 62 + 1. So the digits are 2 and 1. The code is "21".

```js
const D = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
const encode = (n) => { let s = ""; do { s = D[n % 62] + s; n = Math.floor(n / 62); } while (n); return s; };
const decode = (s) => [...s].reduce((n, c) => n * 62 + D.indexOf(c), 0);

console.log(encode(125), decode("21"));
console.log(encode(1_200_000_000));
console.log((62 ** 7).toLocaleString("en"));
```
```out
21 125
1jd4OI
3,521,614,606,208
```

Where does the number come from when we have ten servers? From [[ids]]: a Snowflake id, or each server fetches a block of a million numbers in advance.

One problem remains. `21`, `22`, `23`: anybody can walk through all links. If that matters, mix the bits of the number first, or add random characters.

## The whole picture

!flow

**Writing:** get a number, encode, save `(code, long_url, user, expires)`.

**Reading:** look in Redis, on a miss in the database, then redirect. We only ever search by code. So a key-value store is enough, and sharding by code is easy.

## The small question with a big effect: 301 or 302?

| | 301 permanent | 302 temporary |
| The browser remembers it | yes | no |
| Load on us | less | every click comes |
| Can we count clicks? | no | yes |

If the company earns money with click statistics: 302. There is no "right" one. Say which, and **why**.

?? Why not simply use a random 7-character code and hope?
* You must check for collisions on each write
- Random codes are longer
- They cannot be cached
= With trillions of codes a collision is rare, but it will happen. Then somebody's link leads to the wrong page. So check, or use a counter.

## What breaks

- A link goes viral: one key gets everything. The cache takes it, or a CDN in front.
- Somebody shortens dangerous pages: check against a list, limit per user.
- The database is down: old links still work from the cache, new ones wait.

## What to remember for interviews

Read-heavy, so cache. A counter in base 62, so no collisions. 7 characters last for thousands of years. 302 if you want to count clicks. Four sentences, and the rest is explaining them.
