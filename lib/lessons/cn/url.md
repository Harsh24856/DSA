"What happens when you type a URL and press Enter?" The most famous question of all. Do not be afraid of it: you already know all the parts. You only have to tell them as a **story**, from top to bottom.

## The short version

Learn these six words by heart. They are your red thread:

1. **Read** the address
2. **DNS**: name to number
3. **TCP**: connect
4. **TLS**: encrypt
5. **HTTP**: ask and get the answer
6. **Draw** the page

!flow

## Now slowly

### Read

`https://shop.example.com/cart?id=7`

| Part | Meaning |
| https | the way of speaking, port 443 |
| shop.example.com | which server |
| /cart | what on it |
| ?id=7 | extra information |

And already the first shortcut: perhaps the browser still has the page in its **cache**. Then we are finished here.

### DNS

Browser, operating system, resolver, and if necessary root, .com, example.com. In the end: an IP address. Details in [[dns]].

### TCP

SYN, SYN-ACK, ACK. One round trip ([[transport]]). On the way, the packets go from router to router ([[routing]]). In your own network, ARP finds the MAC address of your router.

### TLS

Certificate, common key. One more round trip.

### HTTP

`GET /cart?id=7`. At the other side there is usually not one server but a chain: load balancer, web server, cache, database. The answer: 200 and an HTML text.

### Draw

1. HTML becomes a tree, the **DOM**.
2. CSS becomes a second one.
3. Together: what is visible, and how does it look?
4. **Layout**: where is what, how big?
5. **Paint**: colour the pixels.

On the way the browser finds pictures, CSS and scripts, and for each of them it asks again.

!diagram

## How long does that take?

Say one round trip is 50 ms.

| Step | Round trips | Time |
| DNS | 1 | 50 ms |
| TCP | 1 | 50 ms |
| TLS 1.3 | 1 | 50 ms |
| HTTP | 1 | 50 ms |

4 × 50 = 200 ms before the first byte arrives, and the server has not even thought yet. Now you see why companies put servers near you (**CDN**): with 10 ms per round trip it is only 40.

> Most of the waiting is not calculating. It is travelling.

?? You open a second page on the same server right afterwards. What falls away?
* DNS, TCP and TLS
- Only DNS
- Nothing
= The address is remembered and the connection is still open. Only the HTTP round trip remains.

## Where can it be answered earlier?

From near to far: browser cache, CDN, cache in front of the server, cache in front of the database. Each hit saves the rest of the way.

And the **load balancer**: a layer 4 one looks only at address and port, fast. A layer 7 one reads the URL and can say "/images over there".

## How to tell it in the interview

First the six words, in twenty seconds. Then ask: "Where shall I go deeper?" This shows that you have an overview. Whoever starts with the electrical signal of the keyboard often never arrives at the page.

## Simply remember

- Read, DNS, TCP, TLS, HTTP, draw.
- Overview first, details on request.
- Mention caches. There is one at every step.
