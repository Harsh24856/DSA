You drive to a small village. No sign on the motorway shows its name. You follow "Chandigarh", then "Sector 12", then the street. Each sign knows only the **next** step. Nobody knows the complete way. This is exactly how packets travel.

## The table in every router

Each router has a list: which address goes through which exit?

| Network | Exit |
| 0.0.0.0/0 | A |
| 10.0.0.0/8 | B |
| 10.1.0.0/16 | C |
| 10.1.2.0/24 | D |

A packet goes to 10.1.2.9. It fits **all four** lines! Which one wins?

> The longest prefix wins. The most exact description is the best one.

So /24, exit D. The sign "Sector 12" is better than the sign "Punjab".

Three more:

- 10.1.7.7 fits /0, /8, /16. The longest is /16: exit C.
- 10.9.9.9: exit B.
- 8.8.8.8: only /0 fits, exit A. This is the **default route**: "if you know nothing better, go there".

!play

?? Same table. Where does 10.1.3.5 go?
* C
- D
- B
= 10.1.2.0/24 needs a 2 in the third place. We have a 3. So the best one is 10.1.0.0/16.

## Who writes the table?

By hand at home, yes. In the big network the routers talk to each other. Two ways of gossiping:

:::
#### Distance vector
"I can reach Delhi in 3 steps." The neighbour thinks: then I can do it in 4. Simple, but rumours spread slowly. Example: **RIP**.
#### Link state
Everybody tells everybody only about their own streets. Then each has the complete map and calculates the shortest way with **Dijkstra**. Example: **OSPF**.
:::

!diagram

### The problem with rumours

Delhi is no longer reachable. Router A knows it, but B says: "I can do it in 3!" It does not say that its way leads through A. So A believes it: "then I have 4". B hears it and says 5. It counts up and up: **count to infinity**. RIP ends this by saying: 16 means unreachable.

### Between companies

The Internet consists of many networks: Jio, Airtel, Google. Between them **BGP** is spoken. There it is not about the shortest way but about contracts: who may pass through my network, and who pays?

## When something goes wrong

Every packet has a number, the **TTL** (time to live). Each router subtracts 1. At 0 it is thrown away, and the router sends a message back. So no packet runs in circles for ever.

Two tools use such messages (**ICMP**):

- **ping**: "Are you there?" "Yes!" And the time it took.
- **traceroute** has a wonderful trick. It sends a packet with TTL 1. The first router throws it away and complains, so we know its name. Then TTL 2, and the second one complains. And so on, until the whole way is known.

## Simply remember

- Each router knows only the next step.
- The longest prefix wins, /0 is the emergency exit.
- RIP: rumours. OSPF: map plus Dijkstra. BGP: contracts.
