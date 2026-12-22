The IP layer brings a packet to the right computer, but it promises nothing. The packet may be lost, come twice, or in the wrong order. And in the computer there are twenty programs. Which one gets it? These two gaps are closed by the **transport layer**.

## Ports: the flat number

The IP address is the house, the **port** is the flat. Web servers live in 443, SSH in 22, DNS in 53. Your browser gets any free high number, 51000 for example.

A connection is known by four things: my address, my port, your address, your port. So a server can serve ten thousand browsers on the same port 443.

## Two postal services

:::
#### TCP: registered mail
With confirmation. Numbered. If something is lost, it is sent again. Arrives complete and in order.
#### UDP: a postcard
Throw it in, done. Fast, but nobody tells you if it arrived.
:::

Why would anybody want the postcard? Think of a video call. A picture from two seconds ago got lost. Send it again? Nobody wants it any more. Better go on.

> TCP if everything must arrive. UDP if **now** is more important.

## The greeting in three steps

Before TCP sends data, both agree on their starting numbers:

1. You: **SYN**, "my numbers start at 100"
2. Server: **SYN-ACK**, "good, I expect 101 next. Mine start at 300"
3. You: **ACK**, "good, I expect 301 next"

### Why not two?

After two steps, the server does not know if its number arrived. And an old lost SYN from yesterday could suddenly turn up, and the server would open a connection for nobody. The third step proves: there is really someone there who can hear me.

## How nothing gets lost

Each byte has a number. The receiver says: "I have everything up to 1499, send me 1500." That is `ACK 1500`.

- No ACK for some time? Send again.
- Three times the same ACK? Then one packet in the middle is missing, the others arrived. Send it again at once, without waiting.

And one does not wait after each packet. Several are on the way at the same time: the **window**.

$$ \text{speed} \approx \frac{\text{window}}{\text{round trip time}} $$

With a window of 64 KB and 100 ms round trip: 64 / 0.1 = 640 KB per second. No matter how thick the cable is! To a server far away you need a bigger window.

## Two brakes

:::
#### Flow control
The **receiver** cannot keep up. It says: "I have space for 10 KB only."
#### Congestion control
The **network in between** is full. Nobody tells you. You notice it because packets get lost.
:::

The second one works like driving in the fog. Start slowly: 1 packet, then 2, 4, 8 (**slow start**). From some point on more carefully, only 1 more per round. A packet lost? Cut to half, and carefully up again.

!lab

?? The server sends fast, but your old phone cannot process the data so quickly. Which brake works?
* Flow control
- Congestion control
- The three-way handshake
= The receiver is the problem, and it tells the sender through the window size.

## Saying goodbye

Four steps, because each side closes its own direction: FIN, ACK, and in the other direction FIN, ACK.

Whoever says goodbye first then waits a minute or so (**TIME_WAIT**). Why? The last ACK could have been lost. And old packets should die out before the same port is used again.

## Simply remember

- Port: which program. IP: which computer.
- TCP: greeting, numbers, confirmation, repetition. UDP: nothing of it, and 8 bytes of header.
- Flow control protects the receiver, congestion control protects the network.
