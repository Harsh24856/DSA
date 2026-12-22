You send a parcel to a friend in Mumbai. You write the letter. The packing person puts it into a box. The post writes the postcode on it. The driver puts it into the truck. Everybody does **one** job and does not care about the others. A network is built in the same way, in **layers**.

## Why layers at all?

Your browser does not know if you are on Wi-Fi or on a cable. It does not want to know. And the Wi-Fi does not know if it is carrying a web page or a video call.

So each layer can be exchanged without touching the others. When Wi-Fi came, nobody had to rewrite the browser.

> Each layer uses the one below and serves the one above. Nothing more.

## The four layers that really run

| Layer | Its question | Example | The unit is called |
| Application | what do we want to say? | HTTP, DNS | message |
| Transport | which **program** gets it? | TCP, UDP | segment |
| Internet | which **computer** gets it? | IP | packet |
| Link | how to the **next** device? | Ethernet, Wi-Fi | frame |

!diagram

### And the seven?

The **OSI model** has seven layers. It is a textbook model. It divides the top one into three (application, presentation, session) and the bottom one into two (data link, physical).

From bottom to top: Physical, Data link, Network, Transport, Session, Presentation, Application. A sentence to remember it: "Please Do Not Throw Sausage Pizza Away".

When somebody says "a layer 4 load balancer", they mean the OSI numbers: 4 is transport, 7 is application.

## Putting things into envelopes

You send 1,200 bytes. On the way down each layer packs it into its own envelope:

1. TCP adds 20 bytes: from which port, to which port, which number.
2. IP adds 20 bytes: from which address, to which address.
3. Ethernet adds 14 bytes at the front and 4 at the end: 18.

So on the cable there are 1200 + 20 + 20 + 18 = 1258 bytes.

!flow

At the other end everything is unpacked in the reverse order. This is **encapsulation**.

?? A router on the way looks at a packet. Up to which layer must it unpack?
* Up to IP, to see the destination address
- Up to HTTP, to see the web page
- It does not unpack anything
= The router only wants to know: which computer? What is inside does not concern it.

## Three boxes with blinking lights

| Device | Layer | What it does |
| Hub | 1 | shouts everything to everybody |
| Switch | 2 | knows who is on which socket (MAC address) |
| Router | 3 | connects different networks (IP address) |

At home one box does it all, that is why it is confusing.

## Two addresses for one computer?

- The **MAC address** is burnt into the network card. It stays the same, like your fingerprint.
- The **IP address** tells where you are now, like your postal address. In the café you get another one.

Why do we need both? IP brings the packet through the world to the right network. MAC brings it over the last metre to the right device. On the way, the MAC addresses change at every router, but the IP addresses stay the same.

## Simply remember

- Four layers: what, which program, which computer, next device.
- Each one packs its own envelope around it.
- IP for the long way, MAC for the next step.
