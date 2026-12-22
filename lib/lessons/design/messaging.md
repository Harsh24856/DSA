"Hi!" You press send, and a second later it is on your friend's phone. HTTP cannot do that well: with HTTP only the **client** can start talking. Your friend's phone would have to ask every second "anything new?". So we need a new way to talk, and three promises: nothing lost, nothing twice, right order.

## An open line: WebSocket

:::
#### Asking all the time (polling)
"New?" "No." "New?" "No."

A billion useless questions.
#### WebSocket
One connection stays open. **Both** sides may speak at any time.
:::

The servers that hold these lines are the **gateways**. A line that is quiet costs little: one gateway holds about 500,000.

500 million users, 20% online: 100 million lines / 500,000 = 200 gateways.

## The way of one message

1. Ana's phone sends "Hi" to her gateway.
2. The chat service gives it the next number **in this chat**, say 502.
3. It is **saved**.
4. Ana gets one tick.
5. Where is Ben? A table says: gateway 7.
6. Gateway 7 sends it to Ben. His phone says "got it". Two ticks.

!flow

Look at the order of 3 and 4. First save, then confirm. Otherwise Ana sees a tick for a message that dies with the server.

If Ben is offline: a push message through Apple or Google ([[notifications]]). When he comes back, his phone gets the rest.

## Promise 1: nothing lost

Ana's phone keeps "Hi" until it gets the confirmation. None after 5 seconds? Send again.

## Promise 2: nothing twice

But perhaps only the **confirmation** was lost, and "Hi" was saved long ago. So the phone gives each message its own random id. The server sees the same id again: already there, just confirm.

## Promise 3: the right order

Can we use the time? No. Ana's clock may be 3 minutes slow. So the server counts, **per chat**: 501, 502, 503.

> No order for the whole world. Only inside each chat. Nobody can tell whether Ana wrote to Ben before Carla wrote to Dev, and nobody cares.

### And it solves another problem

Ben was in a tunnel. His phone says: "in this chat I have everything up to 501". The server sends 502 and later. A new laptop says: "I have 0". The same question, the same code. Elegant.

?? Why does the server count per chat and not globally?
* A global counter would be one bottleneck for all messages
- Global numbers are too long
- Clocks are more exact
= Only the order inside a chat matters, and one owner per chat can count without asking anybody.

## Where do 20 billion messages a day live?

About 231,000 per second. Almost only writing, and reading "the newest 50 of this chat". So a wide-column store such as Cassandra:

- partition key: chat id **and** time bucket (for example, the month)
- sorted by: message number

Why the time bucket? A busy group writes for years. Without it, one partition grows until its machine dies.

## Groups

10 people: send it 10 times. 100,000 people in a channel: save it once, and send only a hint "there is something new" to those who are online. It is push and pull again, as in [[feed]].

## End-to-end encryption

The phones encrypt, the server carries only sealed letters. That changes the design: no search on the server, no spam filter on the text. If you say "encrypted", say this as well.

## What to remember for interviews

"WebSocket gateways, a table of who is where, one counter per chat. Save first, then confirm. Client ids against doubles. After offline, the phone asks for everything after its last number."
