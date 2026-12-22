Your app runs on one server and becomes popular. It gets slow, and then it dies. How do we serve more people than one machine can handle? The answer needs two ideas, and the second one is the one people forget: many servers, and servers that **remember nothing**.

## Bigger or more?

:::
#### Vertical: a bigger machine
Easy, no code changes.

But there is a biggest machine. And it is still **one**: when it dies, you are offline.
#### Horizontal: more machines
No ceiling. One dies, the others go on.

But now somebody must share out the work.
:::

Start vertical, it is cheap in thinking. Go horizontal when you need more, or when you may not be offline.

## The load balancer

That somebody is the load balancer. Users see one address, its address. Behind it:

1. A request arrives.
2. It picks a healthy server.
3. The server answers, through it, back to the user.

How does it know who is healthy? It asks every few seconds: "are you there?" This is a **health check**. No answer three times, and the server gets no more visitors.

!flow

## How does it choose?

| Method | Rule | Good when | Weak when |
| Round robin | A, B, C, A, B, C | requests are similar | one request is 100 times heavier |
| Least connections | whoever has the fewest open | requests differ in length | all are very short |
| Weighted | A gets twice as many | machines differ in size | weights get old |
| Hash of a key | the same user, the same server | that server has your cache | one user is very active |

By hand: servers have 12, 3 and 7 open connections. Round robin might pick the first. Least connections picks the second, the one with 3.

### Layer 4 and layer 7

Asked in every interview:

- **Layer 4** sees only address and port. Very fast. It does not know what is inside.
- **Layer 7** reads the HTTP request. It can send `/images` to one group and `/api` to another, and it can end TLS.

## Why servers must be stateless

You log in. Server A writes "Harpreet is logged in" into its own memory. The next click goes to server B. B asks: who are you?

A quick fix are **sticky sessions**: always send you to A. But when A dies, you are logged out, and A may be full while B sleeps.

The good fix: keep nothing on the server. Put the session into a shared store such as Redis, or into a signed token that the user carries.

> A stateless server can be killed at any moment and nobody notices. That is the goal.

## How many servers?

$$ N = \left\lceil \frac{\text{peak requests per second}}{\text{one server can take}} \right\rceil + 1 $$

30,000 at peak, 5,000 per server: 30000 / 5000 = 6. Then one more: 7. Why? If one dies at the peak and you had exactly 6, the other 5 get 6,000 each, more than they can take. They die too, one after the other. We call it **N + 1**.

## And if the load balancer dies?

Good question, and they will ask it. Run **two**. One works, one waits, and they share one floating address. If the first is silent, the second takes the address over in a second or two.

?? Users are logged out whenever you release a new version. Why?
* The sessions are in the memory of the servers
- The load balancer uses round robin
- There are too few servers
= A restart empties the memory. Move the sessions to a shared store.

## What to remember for interviews

"The service is stateless, sessions live in Redis. So I scale by adding servers behind a pair of load balancers with health checks. I size for the peak plus one spare." Then the chain: more users, then more servers, then a load balancer, then stateless, then two load balancers.
