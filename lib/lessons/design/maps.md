Google Maps looks like one app. In truth it is three systems that hardly know each other: one **shows** the map, one **collects** where people are, one **finds** the way. If you say that sentence at the beginning, the frightening question is suddenly three normal ones.

## Part 1: show the map

You cannot send the whole earth. So the map is cut into small square pictures, **tiles**.

- Zoom 0: the earth on 1 tile.
- Zoom 1: 4 tiles.
- Zoom 2: 16. Each step times 4.

$$ \text{tiles at zoom } z = 4^z $$

At zoom 21 that is over 4 trillion. Your phone shows about 12 at once.

From your position and the zoom, the app **calculates** which tiles it needs, and asks for `/tiles/14/11725/6832.png`. No database, no search. The same address always means the same picture, so everything comes from the CDN.

> A map is a static website with very many pictures.

New apps send **vector tiles**: not pixels, but lines and names. Smaller, and sharp while zooming.

## Part 2: where are the people?

10 million drive. A position each second would be 10 million requests per second. So the phone collects and sends every 15 seconds a packet: 667,000 per second. Still many, but only writing.

They go into Kafka ([[mq]]), and several systems read the same stream:

- **Traffic:** 50 phones creep along at 5 km/h? A jam.
- **New roads:** 100 cars drive where the map shows a field?
- History.

!flow

## Part 3: find the way

Crossings are nodes, roads are edges, the travel time is the weight. You know the algorithm: **Dijkstra**. Or better **A\***, which prefers nodes in the direction of the goal.

But the road network of India has hundreds of millions of nodes. From Kashmir to Kerala, Dijkstra would look at nearly all of them.

How do **you** do it? You do not think about small village roads in the middle. You take small streets to the highway, then only highway, then small streets again.

So we cut the graph into tiles too, in three levels:

| Level | Contains |
| Small tiles | every street |
| Middle | larger roads |
| Large tiles | only highways |

Near the start and the end we use the small ones, in between only the large. Suddenly there are a few thousand nodes instead of millions.

?? Why is plain Dijkstra too slow for a trip across the country?
* It explores nearly all small streets on the way
- It gives wrong results
- It cannot handle weights
= The answer would be right, but it looks at hundreds of millions of crossings that nobody would use.

## How long will it take?

The length divided by the speed limit is a bad guess. Use live traffic **and** history: "this road on a Monday at 8". A model predicts the time of each piece, and we add them up.

And during the trip a jam appears. Who must be told? For each road tile we remember which active trips go through it. Then only those are calculated again.

## What to remember for interviews

"Three services. Tiles are pre-made and come from the CDN. Positions are batched into Kafka and give live traffic. Routing is A* on a graph in levels, with travel times from a model." Then ask: "Which one shall we go deeper into?" That is a strong move.
