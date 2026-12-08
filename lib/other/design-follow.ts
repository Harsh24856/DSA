// Traps and "They push back" follow-ups for the six core HLD chapters, merged into the cards by id in design.ts.
// No numbers are typed here: the follow-ups are about what you say next, not about estimates.
import type { Card } from "./types.ts";

type Push = Pick<Card, "trap" | "follow">;

export const PUSH: Record<string, Record<string, Push>> = {
  url: {
    ids: {
      trap: "Saying \"just hash it and cut it short\" and stopping. Two URLs can end up with the same short code, so you must say what happens on a collision.",
      follow: [
        { q: "Two users shorten the same long URL at the same moment. What happens?", a: "With a counter or ID range they just get two different codes, which is fine, or I look up the long URL first and return the existing code. With a hash, both compute the same code, so I put a unique constraint on the code column and let the second insert fail, then read the row that won. The database decides, not my application code." },
        { q: "The ID service goes down. Do writes stop?", a: "Each app server takes a range of IDs ahead of time, so it can keep issuing codes from its own range for a while. The ID service is only needed to hand out the next range, so a short outage hurts nobody. I would also run two of them so one can take over." },
      ],
    },
    "301-302": {
      trap: "Picking 301 because it is faster, and then not being able to count clicks or ever change or expire the link. Browsers remember a 301 for a long time.",
      follow: [{ q: "The product team now wants click analytics. What changes?", a: "I switch to 302 so every visit reaches my servers, and I log the click asynchronously: push an event to a queue and return the redirect at once. The redirect must never wait for the analytics write." }],
    },
    "hot-links": {
      trap: "Scaling the database for a viral link. The mapping never changes, so the answer is caching close to the user, not a bigger database.",
      follow: [
        { q: "Reads grow ten times overnight. What breaks first?", a: "The database would be the first thing to hurt, but the cache absorbs almost all of it because the same hot codes repeat. So I add cache nodes, put a short-lived in-process cache in front of them, and let a CDN serve the very hottest redirects. I would measure the cache hit rate to confirm." },
        { q: "The cache node holding the viral key dies. Now what?", a: "Every request for that key lands on the database at once. To protect it I use request coalescing, where only one request per key goes to the database and the rest wait for it, and I keep the hot keys in the in-process cache of every app server too, so one node dying does not remove them." },
      ],
    },
    "base62-vs-hash": {
      follow: [
        { q: "Users can guess the next code and scan other people's links. Is that a problem?", a: "For public links it is mostly harmless, but for private ones it is a leak. I would shuffle the ID bits before encoding, or add a random part, so neighbouring IDs give unrelated codes. Private links should also need a login check, not just an unguessable code." },
        { q: "Why not use a random string and retry on collision?", a: "It works at small scale. As the table fills, collisions get more frequent and each one costs an extra lookup. A counter never collides, so I prefer it, and use random codes only when guessability matters more than write cost." },
      ],
    },
  },
  feed: {
    chat: {
      trap: "Describing the WebSocket and forgetting the offline user. A message to someone who is not connected must be stored first and delivered on reconnect.",
      follow: [
        { q: "The gateway holding a user's connection crashes. What do they experience?", a: "Their connection drops, the app reconnects to another gateway, and the registry entry is overwritten. Nothing is lost because the message was stored before any push was tried. On reconnect the client asks for everything after its last cursor, so it catches up." },
        { q: "Both users are on different gateways. How does the message get across?", a: "The chat service writes the message, looks up the recipient's gateway in the registry, and sends it to that gateway over an internal channel such as a queue or pub-sub topic. The gateway then pushes it down the socket." },
      ],
    },
    ordering: {
      trap: "Sorting by the client's clock. Phones have wrong clocks, so the order must come from the server or a per-conversation sequence.",
      follow: [{ q: "Two people send at the same instant. Who is first?", a: "Whoever the conversation's shard writes first gets the lower sequence number, and everyone sees that same order. It does not matter who was really first as long as everybody agrees. Using a single writer per conversation makes this simple." }],
    },
    "feed-storage": {
      trap: "Storing full posts inside every follower's feed. An edit or delete then has to touch every copy, so store only post IDs.",
    },
    "feed-cache": {
      trap: "Caching only the feed and not the layers under it. The IDs are cheap, but building the page still needs posts, authors and counters, and each of those can be the slow one.",
      follow: [{ q: "Traffic grows ten times. Which cache do you scale first?", a: "I look at hit rates and latency per layer. Usually the content cache is the busiest, since each feed read turns into many post lookups, so I add nodes there and batch the lookups. Counters are next, and for them slightly stale numbers are fine, which lets me cache them for longer." }],
    },
    "publish-steps": {
      trap: "Fanning out in the request itself. A user with a huge audience would wait for all those writes, so the post is saved first and the fan-out happens through a queue.",
      follow: [
        { q: "A celebrity with a huge following posts. What happens?", a: "We do not push their post into every feed. Followers' feeds are built without it, and at read time we fetch the recent posts of the celebrities they follow and merge them in. That keeps the write cost flat and costs a few extra reads." },
        { q: "A fan-out worker crashes halfway through. Do some followers miss the post?", a: "The job stays in the queue until a worker finishes it, so another worker picks it up. Adding the same ID twice to a feed is harmless if I check before inserting, which makes the retry safe." },
      ],
    },
  },
  messaging: {
    e2e: {
      trap: "Promising server-side search and moderation with end-to-end encryption. The server only sees ciphertext, so those features move to the device or are given up.",
    },
    groups: {
      trap: "Saving one copy of the message per member. Without end-to-end encryption, store it once and track each member's read position instead (with it, the message is encrypted per member or with a shared sender key, as the encryption card says).",
      follow: [
        { q: "A member scrolls through a long backlog in one go. Do you send a receipt per message?", a: "No. The client sends one cursor update saying how far it has read, and the server updates that member's cursor. A group then shows a count or the last reader, not one receipt per message." },
        { q: "Someone is added to the group later. Do they see the old messages?", a: "That is a product choice, so I would ask. The simple version is that history starts when you join: the member's cursor starts at the current last message, and old messages stay hidden by that rule alone." },
      ],
    },
    presence: {
      trap: "Writing every heartbeat to the main database. Presence is throwaway data and belongs in a memory store with a short expiry.",
      follow: [{ q: "Someone with a huge contact list comes online. Do you tell all of them?", a: "No. I only notify people who currently have that chat or contact list open, and everyone else sees the status when they open it. That turns a big broadcast into a few targeted messages." }],
    },
    protocols: {
      trap: "Choosing WebSocket for everything, including login and profile pages. Only the message path needs a persistent connection; the rest stays ordinary stateless HTTP.",
      follow: [{ q: "A user is on a patchy mobile network and the socket keeps dropping. What do you do?", a: "The client reconnects with backoff and sends its last received cursor, and the server replays what it missed. Heartbeats let each side notice a dead connection quickly instead of waiting for a timeout. Messages are stored first, so a drop never loses one." }],
    },
    discovery: {
      trap: "Pinning each user to one fixed server with a plain hash. When a server is added or removed, users get remapped, so use discovery and a registry that can change.",
    },
  },
  ratelimit: {
    where: {
      trap: "Keeping the counters in each server's own memory. With several servers behind a load balancer, each one sees only part of the traffic and the real limit is several times higher.",
      follow: [{ q: "The Redis that holds the counters goes down. Do you block everyone or allow everyone?", a: "Usually allow, which is called failing open, because blocking all users for a counter outage is worse than a short period without limits. For a sensitive path like login I would fail closed or keep a small local limit as a backup. I would also alert, since open limits invite abuse." }],
    },
    pagination: {
      trap: "Offset pagination on a feed that keeps changing. New items shift everything, so a user sees repeats or misses items.",
    },
    idempotency: {
      trap: "Storing the key but not the response. A retry must get back the same result, and two retries that arrive together must not both run.",
      follow: [{ q: "Two retries with the same key arrive at the same moment. Both run?", a: "They must not. The first one inserts the key with a unique constraint or an atomic set-if-absent, and the second one sees it is taken, so it waits or returns the saved result. The check and the insert have to be one atomic step." }],
    },
    five: {
      trap: "Naming the five algorithms without saying which you would pick and why. The interviewer wants a choice with a reason, such as token bucket for bursts.",
      follow: [{ q: "Why not just count requests per minute?", a: "A fixed window lets a client send a full limit just before a window ends and another full limit just after it starts, so for a moment they get double. Token bucket or a sliding window avoids that spike at the edge." }],
    },
    headers: {
      trap: "Returning a bare 429 with no hint. Clients then retry immediately and make things worse, so tell them when to come back.",
    },
    race: {
      trap: "Reading the count and writing it back as two steps. Two servers can both read before either writes, which is exactly how the limit leaks.",
      follow: [
        { q: "One user sends a flood of requests a second. Is one Redis key a hot spot?", a: "It can be, since all of them hit the same key on one node. I can split the user's budget across a few keys and sum them, or keep a small local allowance on each server and sync with Redis in batches. This trades exact accuracy for lower load." },
        { q: "How do you stop the counter keys from piling up forever?", a: "Set an expiry on each key equal to the window, so Redis removes it by itself. An idle user then costs nothing." },
      ],
    },
    placement: {
      trap: "Relying on a limit in the app or browser. Anyone can skip the client, so the real limit must sit on the server side.",
    },
  },
  tickets: {
    "double-book": {
      trap: "Reading the seat, checking it is free, then writing. Two buyers read at the same time and both see it free, so the check and the write must be one conditional statement.",
      follow: [
        { q: "The payment times out after the seat is held. What happens to the seat?", a: "The hold has an expiry, so if no confirmation arrives the seat becomes free again by itself. If the payment actually went through late, the payment callback checks the hold: if it is still valid, it confirms; if not, it refunds. Money and seat are never left half done." },
        { q: "A huge crowd wants the same seat. Does the database survive?", a: "The conditional write is cheap, but that many requests on one row will queue up. A waiting room limits how many users reach the booking step, and anything that loses the race gets an instant answer and picks another seat." },
      ],
    },
    fairness: {
      trap: "Saying first come first served. The fastest clients are bots, so a random position among those who arrived before the start is fairer.",
      follow: [{ q: "A bot farm makes a huge number of accounts. How do you spot them?", a: "No single check works, so I stack signals: verified phone or payment method, limits per card and per device, rate limits per IP range, and a CAPTCHA before entering the queue. Suspicious accounts are slowed or removed, and I would watch for many accounts sharing one card or device." }],
    },
    inventory: {
      trap: "Treating seats like a plain stock counter. Seats are distinct, so a number cannot say which seat the buyer gets.",
      follow: [{ q: "A flash sale for one popular item. How do you handle that hot row?", a: "I split the stock into a few buckets and decrement any bucket that still has stock, so writes spread across rows instead of queueing on one. The total is the sum of the buckets. Near the end, when the buckets run low, I let the last few requests check all of them." }],
    },
  },
  typeahead: {
    "update-trie": {
      trap: "Updating the live trie on every search. Writes would slow the reads that must answer in milliseconds, so rebuild offline and swap.",
      follow: [{ q: "A new event happens and people suddenly search a brand new word. How soon does it show?", a: "The offline rebuild would be too slow, so a small streaming layer counts recent queries over a short window and its top results are merged into the suggestions. The new word shows up within minutes, and the next rebuild folds it into the main data." }],
    },
    bloom: {
      trap: "Saying a Bloom filter never lies. It never misses an item that was added, but it can say yes for one that was not, so you cannot use it where a false yes is costly.",
    },
    politeness: {
      trap: "Spreading one site's pages across many fetchers with no shared limit. Each machine is polite alone, but together they hammer the host.",
    },
    "trie-fast": {
      trap: "Walking the whole subtree to find the best completions on each keystroke. Store the top results in each node so a lookup is a walk plus a read.",
      follow: [{ q: "Traffic grows ten times. Where do you add capacity?", a: "The trie is read only between rebuilds, so I add replicas of each shard behind a load balancer, and cache the most common prefixes at the edge. Short prefixes are the hottest, and they are few, so a small cache catches most of the traffic." }],
    },
    "trie-store": {
      trap: "Sharding by first letter. Some letters have far more words than others, so one shard is overloaded while others sit idle.",
      follow: [{ q: "One shard node dies. Do suggestions stop?", a: "Each shard has replicas, so the load balancer sends requests to another copy. The data is a snapshot that can be reloaded, so a replacement node loads it and rejoins. Suggestions are not critical, so for a short time we can also return nothing instead of an error." }],
    },
    extras: {
      trap: "Waiting for the next rebuild to remove an offensive suggestion. Put a filter in front of the cache so a blocked term disappears immediately.",
    },
  },
};
