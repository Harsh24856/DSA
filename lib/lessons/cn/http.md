A waiter comes to your table. You say: "One coffee, please." The waiter says: "Here you are," or "We have none," or "The kitchen is on fire." Request and answer. That is **HTTP**. And this waiter has a very bad memory: at the next order they do not know you any more.

## What does it look like?

It is only text:

```http
GET /users/42 HTTP/1.1
Host: example.com
Accept: application/json

HTTP/1.1 200 OK
Content-Type: application/json

{"id": 42, "name": "Asha"}
```

First line of the question: what do you want to do, and with what. First line of the answer: how did it go. Then headers, an empty line, and the content.

## The verbs

| Method | Means | Repeat it safely? |
| GET | give me | yes |
| POST | create something new | **no** |
| PUT | replace it completely | yes |
| PATCH | change a part | not sure |
| DELETE | remove it | yes |

"Repeat it safely" is called **idempotent**: doing it twice has the same effect as doing it once. Setting the light to "off" twice is fine. Pressing a toggle switch twice is not.

Why is this important? The answer gets lost, and you do not know if it worked. With PUT simply send it again. With POST you may have ordered two coffees.

## The numbers

The first digit says almost everything:

- **2xx**: worked. 200 OK, 201 created.
- **3xx**: somewhere else. 301 moved for ever, 304 nothing new, take yours.
- **4xx**: **you** made a mistake. 400 nonsense, 401 who are you?, 403 I know you, but no, 404 does not exist, 429 too many.
- **5xx**: **we** made a mistake. 500 crashed, 503 overloaded.

> 401: I do not know who you are. 403: I know, and you may not.

?? You are logged in as a normal user and open the admin page. Which number fits?
* 403
- 401
- 500
= The server knows who you are. You just do not have the right.

## Remembering in spite of everything

HTTP forgets. But you want to stay logged in. Two ways:

:::
#### Session
The server writes your data in its own book and gives you a number, in a **cookie**. Like a cloakroom ticket. Logging out is easy: throw the entry away.
#### Token (JWT)
The server gives you a signed pass with your data in it. It stores nothing. Any server can check it. But you can hardly take it back before it expires.
:::

## HTTPS: with a sealed envelope

Without the S, everybody on the way can read along. **TLS** gives three things: nobody can read it, nobody can change it, and you are talking to the right one.

1. Browser: "Hello, here is my half for a common secret."
2. Server: "Here is my half, and here is my **certificate**." It proves who it is.
3. Browser checks the certificate: signed by somebody I trust? Is the name right?
4. Both calculate the same key from the two halves. Everything from now on is encrypted.

!flow

The trick with the halves: somebody who hears both of them still cannot calculate the key.

!diagram

## Three versions

- **HTTP/1.1**: one after the other on a line. One slow answer holds up all behind it.
- **HTTP/2**: many at the same time over one line. But if one TCP packet is lost, all wait.
- **HTTP/3**: over UDP (QUIC). A lost packet only stops its own stream.

## Simply remember

- Question and answer, and no memory.
- GET, PUT, DELETE can be repeated. POST cannot.
- 4xx is your fault, 5xx is ours.
- TLS: secret, unchanged, the right partner.
