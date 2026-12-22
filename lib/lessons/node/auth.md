At a festival you show your ID once at the entrance and get a **wristband**. After that you only show the wristband. Nobody asks for your ID at every beer stand. On the web it is the same: log in once with the password, then only show the wristband.

## Two questions, two words

- **Authentication**: who are you? (ID)
- **Authorization**: are you allowed to do that? (VIP area)

First the one, then the other. Missing the first: 401. Missing the second: 403.

## Never store passwords

Sooner or later somebody steals your database. Then the passwords must not be in there. You store only a **hash**: a fingerprint from which you cannot get back to the password.

```js
import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

function hash(password, salt = randomBytes(16).toString("hex")) {
  return `${salt}:${scryptSync(password, salt, 32).toString("hex")}`;
}
function check(password, stored) {
  const [salt, key] = stored.split(":");
  return timingSafeEqual(Buffer.from(key, "hex"), scryptSync(password, salt, 32));
}

const a = hash("mango");
const b = hash("mango");
console.log(a === b);
console.log(check("mango", a), check("apple", a));
```
```out
false
true false
```

| Part | Why |
| `salt` | a random extra. So the same password looks different for each user (first line: false) |
| `scrypt` | is **slow** on purpose. For you 50 ms do not matter. For somebody who wants to try a billion, they do |
| `timingSafeEqual` | always takes equally long, so that one cannot guess from the time |

Never take SHA-256 alone for that: it is much too fast. scrypt, bcrypt or argon2.

## The wristband: two kinds

:::
#### Session
The wristband only has a **number** on it. The server looks it up in its book. Throwing somebody out: cross out the number.
#### JWT
Everything is written **on** the wristband, with a stamp that cannot be forged. The server needs no book. But whoever has it, has it until it expires.
:::

!flow

### What is in a JWT?

Three parts with dots in between: `header.content.signature`.

```js
import { createHmac } from "node:crypto";
const secret = "only-the-server-knows";
const b64 = (x) => Buffer.from(JSON.stringify(x)).toString("base64url");
const sign = (text) => createHmac("sha256", secret).update(text).digest("base64url");

const body = `${b64({ alg: "HS256" })}.${b64({ user: 7, role: "user" })}`;
const token = `${body}.${sign(body)}`;

const [head, content, signature] = token.split(".");
console.log(JSON.parse(Buffer.from(content, "base64url")));
const forged = `${head}.${b64({ user: 7, role: "admin" })}`;
console.log(sign(`${head}.${content}`) === signature, sign(forged) === signature);
```
```out
{ user: 7, role: 'user' }
true false
```

Two lessons from it:

1. **Everybody can read it.** The content is only packed differently, not encrypted. So no secrets in there.
2. **Nobody can change it.** Whoever makes themselves an admin does not have the right signature.

> Signed does not mean secret.

!diagram

(In a project take a tested library such as `jose`. The code here is for understanding.)

### Short and long

Because you cannot take a JWT back, it only lives for a short time, say 15 minutes. In addition there is a **refresh token** that lives longer and stands in the server's book. With it you fetch a new one. To throw somebody out, delete the refresh token.

For a normal website a session is usually the simpler and better choice.

## Where does the wristband go? Into a cookie

- `HttpOnly`: JavaScript cannot read it. Protects if somebody smuggles in a foreign script.
- `Secure`: only over HTTPS.
- `SameSite=Lax`: is not sent along when another page sends a form.

Not into `localStorage`: every script on the page can read it there.

?? A user changes "role":"user" to "admin" in their JWT. What happens?
* The signature no longer fits, the server refuses it
- They are admin
- The token becomes a session
= The signature belongs to exactly this content, and only the server can make a new one.

## Simply remember

- Hash with salt, and slowly.
- Session: number and book. JWT: written on it and signed.
- HttpOnly, Secure, SameSite.
