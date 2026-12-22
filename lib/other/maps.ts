// The map behind a walk-through: the real parts, the wires between them, and where each step happens. The words and
// numbers of each step stay in the flow (`FLOWS[id].steps`); this file only says where to draw them, one entry per step.
// Checked by other.check.ts: same number of steps, every part exists, every message travels along a wire.

export type MapIcon = "user" | "phone" | "browser" | "server" | "db" | "cache" | "queue" | "globe" | "split" | "file" | "cpu" | "clock" | "bell" | "lock" | "card" | "car" | "box" | "gear" | "brain" | "chart" | "list" | "search" | "shop" | "class" | "image";
/** [icon, name, column 0 to 2, row, first step it appears at]. */
export type MapNode = [MapIcon, string, number, number, number?];
/** [where, what each part now holds]: "a" at a part, "a>b" a message from a to b, "a>b a>c" several at once. "" clears a state. */
export type MapStep = [string, Record<string, string>?];
export type FlowMap = { nodes: Record<string, MapNode>; wires: string; steps: MapStep[] };

export const MAPS: Record<string, FlowMap> = {
  /* ---------- operating systems ---------- */
  "os-switch": {
    nodes: { a: ["box", "Process A", 0, 0], cpu: ["cpu", "CPU", 1, 0], b: ["box", "Process B", 2, 0], pa: ["file", "A's control block", 0, 1], k: ["gear", "Kernel scheduler", 1, 1], pb: ["file", "B's control block", 2, 1] },
    wires: "a-cpu cpu-b cpu-k cpu-pa k-pa k-pb pb-cpu",
    steps: [["cpu>k", { a: "stopped", cpu: "in the kernel", b: "ready", pb: "saved earlier" }], ["cpu>pa", { pa: "PC, SP, registers" }], ["k>pb", { k: "picked B" }], ["cpu", { cpu: "B's address space" }], ["pb>cpu", { cpu: "B's registers" }], ["cpu>b", { b: "running", k: "", a: "ready" }]],
  },
  "os-states": {
    nodes: { new: ["file", "New", 0, 0], ready: ["queue", "Ready", 1, 0], run: ["cpu", "Running", 2, 0], wait: ["clock", "Waiting", 1.5, 1.2], end: ["box", "Terminated", 2, 2.2] },
    wires: "new-ready ready-run run-wait wait-ready run-end",
    steps: [["new"], ["new>ready"], ["ready>run"], ["run>ready"], ["run>wait"], ["wait>ready"], ["run>end"]],
  },
  /* ---------- databases ---------- */
  "dbms-wal": {
    nodes: { c: ["user", "Your transaction", 0, 0], m: ["cpu", "Pages in memory", 1.5, 0], log: ["list", "Log on disk", 0.5, 1.2], t: ["db", "Tables on disk", 2, 1.2] },
    wires: "c-m c-log m-log m-t log-t",
    steps: [["c", { m: "A 500, B 200", t: "A 500, B 200", log: "empty" }], ["c>log", { log: "A 500 to 400, B 200 to 300" }], ["c>m", { m: "A 400, B 300" }], ["c>log", { log: "changes + COMMIT" }], ["m", { m: "lost" }], ["log>t", { m: "", t: "A 400, B 300" }]],
  },
  "dbms-er": {
    nodes: { s: ["db", "Student", 0, 0], c: ["db", "Course", 2, 0, 1], e: ["db", "Enrollment", 1, 0.9, 2], d: ["db", "Dept", 0, 1.9, 4], p: ["db", "Phone", 1, 1.9, 5] },
    wires: "s-e e-c d-s s-p",
    steps: [["s", { s: "roll, name" }], ["c", { c: "code, title" }], ["s>e c>e", { e: "many to many" }], ["e", { e: "roll, code, grade" }], ["d>s", { d: "dept_id", s: "roll, name, dept_id" }], ["s>p", { p: "roll, phone" }]],
  },
  /* ---------- networks ---------- */
  "cn-url": {
    nodes: { b: ["browser", "Browser", 0.5, 1], d: ["search", "DNS resolver", 2, 0], s: ["server", "Web server", 2, 2] },
    wires: "b-d b-s",
    steps: [["b", { b: "https, example.com, /" }], ["b>d", { d: "93.184.215.14" }], ["b>s", { s: "connected" }], ["b>s", { s: "keys agreed" }], ["s>b", { s: "sent the HTML", b: "has the HTML" }], ["b", { b: "page painted" }]],
  },
  /* ---------- object-oriented programming ---------- */
  "oop-ctor": {
    nodes: { m: ["box", "new Dog()", 0, 0.5], a: ["class", "Animal part", 1.5, 0], d: ["class", "Dog part", 1.5, 1] },
    wires: "m-a a-d",
    steps: [["m", { a: "raw memory", d: "raw memory" }], ["m>a", { a: "built" }], ["a>d", { d: "fields set" }], ["d", { d: "built" }], ["m", { m: "ready to use" }], ["d>a", { d: "1st destroyed", a: "2nd destroyed", m: "" }]],
  },
  "oop-object": {
    nodes: { c: ["class", "class Account", 1, 0], r: ["file", "a (on the stack)", 0, 1.1, 3], o: ["box", "Object 1 (heap)", 1, 1.1, 1], q: ["box", "Object 2 (heap)", 2, 1.1, 4] },
    wires: "c-o c-q r-o",
    steps: [["c", { c: "fields and methods" }], ["c>o", { o: "null, 0" }], ["o", { o: "Asha, 500" }], ["r>o", { r: "points at object 1" }], ["c>q", { q: "Ben, 0" }]],
  },
  "oop-lookup": {
    nodes: { o: ["box", "The call", 0, 1.1], d: ["class", "Dog", 1.2, 1.1], a: ["class", "Animal", 1.2, 0] },
    wires: "o-d d-a",
    steps: [["o>d", { o: "describe()", d: "has speak()", a: "has both" }], ["d>a"], ["a", { o: "still the Dog" }], ["a>d", { o: "Woof" }], ["d>a", { a: "2 copies, or 1 if virtual" }]],
  },
  "oop-interface": {
    nodes: { i: ["class", "Payment", 1, 0], c: ["class", "Card payment", 0.4, 1, 1], v: ["class", "Visa", 0, 2, 2], u: ["class", "UPI", 1, 2, 2], w: ["class", "Wallet", 2, 2, 4], k: ["shop", "checkout()", 2, 0, 3] },
    wires: "c-i v-c u-i w-i k-i",
    steps: [["i", { i: "pay(amount)" }], ["c>i", { c: "charge() still abstract" }], ["v>c u>i", { v: "charge()", u: "pay()" }], ["k>i", { k: "knows only Payment" }], ["w>i", { w: "pay(), new", k: "unchanged" }]],
  },
  "oop-relations": {
    nodes: { p: ["user", "Person", 0, 0], c: ["car", "Car", 0, 1.1], t: ["class", "Team", 1, 0, 1], q: ["user", "Players", 1, 1.1, 1], h: ["shop", "House", 2, 0, 2], r: ["box", "Rooms", 2, 1.1, 2] },
    wires: "p-c t-q h-r",
    steps: [["p>c", { p: "uses" }], ["t>q", { t: "has" }], ["h>r", { h: "owns" }], ["t", { t: "deleted", q: "still here" }], ["h>r", { h: "deleted", r: "gone too" }]],
  },
  "oop-solid": {
    nodes: { t: ["gear", "total area", 0, 0], s: ["class", "Shape", 1.2, 0, 1], c: ["class", "Circle", 0.2, 1.1, 2], q: ["class", "Square", 1.2, 1.1, 2], r: ["class", "Triangle", 2.1, 1.1, 3] },
    wires: "t-s c-s q-s r-s",
    steps: [["t", { t: "if circle, else if square" }], ["t>s", { s: "area()", t: "asks each shape" }], ["c>s q>s", { c: "area()", q: "area()" }], ["r>s", { r: "area(), new", t: "unchanged" }], ["t>s", { t: "sees only Shape" }]],
  },
  /* ---------- programming languages ---------- */
  "syn-dispatch": {
    nodes: { l: ["gear", "s.area()", 0, 0.6], c: ["class", "Circle", 1.4, 0], q: ["class", "Square", 1.4, 1.1], t: ["class", "Triangle", 1.4, 2.2, 4] },
    wires: "l-c l-q l-t",
    steps: [["l", { l: "List<Shape>" }], ["l>c", { l: "s is a Circle" }], ["c", { c: "pi r squared" }], ["l>q", { l: "s is a Square", q: "side times side" }], ["l>t", { t: "its own area()", l: "loop unchanged" }]],
  },
  "syn-finally": {
    nodes: { t: ["gear", "try", 0, 0], r: ["box", "rest of try", 0, 1.1], i: ["class", "catch IOException", 1.1, 0], p: ["class", "catch ParseError", 2.1, 0], f: ["lock", "finally", 2.1, 1.1] },
    wires: "t-r t-i i-p p-f",
    steps: [["t", { t: "parse() throws" }], ["t>r", { r: "skipped" }], ["t>i", { i: "no match" }], ["i>p", { p: "handles it" }], ["p>f", { f: "close() always runs" }]],
  },
  /* ---------- React and Node ---------- */
  "react-render": {
    nodes: { s: ["box", "State", 0, 0], c: ["gear", "Your component", 1, 0], v: ["file", "New description", 2, 0], r: ["search", "React compares", 2, 1.1], d: ["browser", "The page", 1, 1.1], e: ["clock", "useEffect", 0, 1.1] },
    wires: "s-c c-v v-r r-d d-e e-s",
    steps: [["s", { s: "count = 1 asked for", d: "shows 0" }], ["s>c c>v", { c: "called again", v: "\"Clicked 1\"" }], ["v>r", { r: "one text differs" }], ["r>d", { d: "text node patched" }], ["d", { d: "shows 1" }], ["d>e", { e: "runs last" }]],
  },
  "node-mw": {
    nodes: { q: ["user", "Client", 0, 0], l: ["list", "logger", 1, 0], j: ["file", "JSON parser", 2, 0], a: ["lock", "requireAuth", 2, 1.1], h: ["gear", "Route handler", 1, 1.1] },
    wires: "q-l l-j j-a a-h h-q",
    steps: [["q>l"], ["l>j", { l: "timer started" }], ["j>a", { j: "req.body ready" }], ["a>h", { a: "token is valid" }], ["h", { h: "your code runs" }], ["h>q", { q: "200, JSON", l: "logged 200" }]],
  },
  /* ---------- Gen AI ---------- */
  "s1-loop": {
    nodes: { x: ["file", "Examples", 0, 0], m: ["brain", "Model", 1, 0], p: ["chart", "Predictions", 2, 0], l: ["search", "Loss", 2, 1.1], k: ["gear", "Turn the knobs", 1, 1.1], t: ["file", "Unseen examples", 0, 1.1, 5] },
    wires: "x-m m-p p-l l-k k-m t-m",
    steps: [["x", { x: "input and answer" }], ["x>m", { m: "knobs w and b" }], ["m>p"], ["p>l", { l: "one number" }], ["l>k k>m", { m: "slightly better knobs" }], ["t>m", { t: "never trained on" }]],
  },
  "s1-split": {
    nodes: { d: ["db", "All the data", 1, 0], a: ["file", "Train", 0, 1.1], v: ["file", "Validation", 1, 1.1], t: ["lock", "Test", 2, 1.1], m: ["brain", "Model", 0.5, 2.2], s: ["chart", "Final score", 2, 2.2, 3] },
    wires: "d-a d-v d-t a-m v-m t-s",
    steps: [["d>a d>v d>t", { a: "80%", v: "10%", t: "10%, sealed" }], ["a>m", { m: "fits the parameters" }], ["v>m", { m: "settings chosen" }], ["t>s", { s: "honest", t: "opened once" }], ["s", { s: "too good to trust", t: "used up" }]],
  },
  "s6-chain": {
    nodes: { q: ["user", "Request", 0, 0], r: ["split", "Router", 1, 0], f: ["file", "Simple answer", 2, 0], a: ["search", "Extract facts", 0, 1.1], b: ["brain", "Analyse", 1, 1.1], c: ["file", "Write", 2, 1.1], e: ["lock", "Evaluator", 2, 2.2] },
    wires: "q-r r-f r-a a-b b-c c-e",
    steps: [["q>r"], ["r>a", { r: "needs analysis" }], ["a>b", { a: "the facts" }], ["b>c", { b: "the findings" }], ["c>e", { e: "fails, with a critique" }], ["e>c c>e", { c: "revised", e: "passes" }]],
  },
  "g-rag": {
    nodes: { d: ["file", "Documents", 0, 0], c: ["box", "Chunks", 1, 0], i: ["db", "Index", 2, 0], q: ["user", "Question", 0, 1.1], s: ["search", "Hybrid search", 1, 1.1], r: ["list", "Reranker", 2, 1.1], l: ["brain", "LLM", 1, 2.2] },
    wires: "d-c c-i q-s s-i s-r r-l q-l l-q",
    steps: [["d>c"], ["c>i", { i: "vectors + metadata" }], ["q>s"], ["s>i i>s", { s: "50 candidates" }], ["s>r", { r: "best 5" }], ["r>l l>q", { l: "answer with citations" }]],
  },
  "s8-react": {
    nodes: { u: ["user", "User", 0, 0], m: ["brain", "Model", 1, 0], c: ["gear", "Your code", 2, 0], o: ["db", "Orders", 2, 1.1], h: ["list", "History", 1, 1.1] },
    wires: "u-m m-c c-o c-h h-m m-h",
    steps: [["u>m", { h: "1,200 tokens" }], ["m", { m: "I need the order" }], ["m>c c>o", { o: "A-1042" }], ["o>c c>h h>m", { h: "1,500 tokens" }], ["m", { m: "a day early" }], ["m>u", { u: "yes, a day early" }]],
  },
  "g-interrupt": {
    nodes: { a: ["brain", "Agent", 0, 0], s: ["db", "Checkpoint", 1, 0.8], p: ["user", "Approver", 2, 0], r: ["card", "Refund tool", 0, 1.6] },
    wires: "a-s s-p a-p a-r p-s s-a",
    steps: [["a", { a: "plans 5,000 refund" }], ["a>s", { s: "whole state saved" }], ["a>p", { a: "stopped, uses nothing" }], ["p>s", { p: "approved", s: "state + approval" }], ["s>a", { a: "continues here" }], ["a>r", { r: "paid once" }]],
  },
  "g-vision": {
    nodes: { i: ["image", "Image", 0, 0], p: ["box", "Patches", 1, 0], v: ["brain", "Vision encoder", 2, 0], j: ["gear", "Projection", 2, 1.1], t: ["list", "Prompt tokens", 1, 1.1], l: ["brain", "LLM", 0, 1.1] },
    wires: "i-p p-v v-j j-t t-l",
    steps: [["i", { i: "448 x 448 pixels" }], ["i>p", { p: "784 patches" }], ["p>v", { v: "one vector each" }], ["v>j", { j: "text-sized vectors" }], ["j>t", { t: "image + text" }], ["t>l", { l: "reads both" }]],
  },
  "s9-canary": {
    nodes: { u: ["user", "Users", 0, 0.6], s: ["split", "Router", 1, 0.6], o: ["file", "Old prompt", 2, 0], n: ["file", "New prompt", 2, 1.2], e: ["list", "Eval set", 1, 1.9] },
    wires: "u-s s-o s-n n-e",
    steps: [["u>s s>o s>n", { o: "100% of answers", n: "0%, a silent copy" }], ["s>n", { o: "99%", n: "1%: 18 bad, 12 expected" }], ["s>n", { o: "90%", n: "10%: 180 bad, 120 expected" }], ["s>o", { o: "100%", n: "off" }], ["n>e", { e: "+ the flagged answers" }]],
  },
  /* ---------- system design ---------- */
  "sd-growth": {
    nodes: { u: ["user", "Users", 0, 0], cdn: ["globe", "CDN", 1, 0, 4], lb: ["split", "Load balancer", 1, 1, 2], w: ["server", "App server", 1, 2], ses: ["cache", "Session store", 0, 2, 5], c: ["cache", "Cache", 2, 2, 4], d: ["db", "Database", 1, 3, 1], r: ["db", "Read replicas", 2, 3, 3], dc: ["globe", "Second data centre", 0, 1, 6] },
    wires: "u-cdn u-lb lb-w w-d d-r w-c w-ses u-dc",
    steps: [["u", { w: "app + database" }], ["w>d", { w: "app only", d: "own machine" }], ["u>lb lb>w", { w: "3 servers" }], ["d>r", { d: "primary: writes", r: "reads" }], ["w>c u>cdn", { c: "hot rows", cdn: "images, JS, CSS" }], ["w>ses", { ses: "logins", w: "stateless" }], ["u>dc", { dc: "same stack again" }], ["w>d", { d: "split into shards" }]],
  },
  caching: {
    nodes: { a: ["server", "App", 0.4, 0.6], c: ["cache", "Cache", 1.8, 0], d: ["db", "Database", 1.8, 1.3] },
    wires: "a-c a-d",
    steps: [["a>c", { c: "empty", d: "user 42" }], ["c>a"], ["a>d d>a", { a: "has user 42" }], ["a>c", { c: "user 42, 5 min" }], ["a>c c>a"]],
  },
  url: {
    nodes: { b: ["browser", "Browser", 0, 1], l: ["split", "Load balancer", 1, 0], s: ["server", "Redirect server", 1, 1], c: ["cache", "Redis", 2, 0.4], d: ["db", "Database", 2, 1.5], t: ["globe", "Long URL", 0, 2.1] },
    wires: "b-l l-s s-c s-d s-b b-t",
    steps: [["b>l", { b: "/x7Kp2Qa" }], ["l>s"], ["s>c", { c: "popular codes" }], ["s>d d>s", { d: "every code" }], ["s>b b>t", { b: "302" }]],
  },
  "sd-crawler": {
    nodes: { f: ["queue", "Frontier", 0, 0], r: ["lock", "robots.txt cache", 1, 0], d: ["globe", "Downloader", 2, 0], h: ["search", "Seen this page?", 2, 1.1], x: ["gear", "Link extractor", 1, 1.1], b: ["cache", "Bloom filter", 0, 1.1] },
    wires: "f-r r-d d-h h-x x-b b-f",
    steps: [["f", { f: "a news URL" }], ["f>r", { r: "allowed" }], ["r>d", { d: "page fetched" }], ["d>h", { h: "a copy, not stored" }], ["h>x", { x: "42 links" }], ["x>b b>f", { b: "30 are new", f: "+ 30 URLs" }]],
  },
  "sd-metrics": {
    nodes: { a: ["server", "API servers", 0, 0], c: ["gear", "Collector", 1, 0], k: ["queue", "Kafka", 2, 0], t: ["db", "Time-series DB", 2, 1.1], r: ["clock", "Alert rules", 1, 1.1], m: ["bell", "Alert manager", 0, 1.1], e: ["user", "On-call engineer", 0, 2.2] },
    wires: "a-c c-k k-t t-r r-m m-e",
    steps: [["a", { a: "p99 is 1.8 s" }], ["c>a a>c", { c: "every 10 s" }], ["c>k k>t"], ["t>r", { r: "p99 > 1 s for 5 min" }], ["r>m", { m: "40 alerts, 1 page" }], ["m>e", { e: "paged" }]],
  },
  "sd-maps": {
    nodes: { p: ["phone", "Your phone", 0, 0.6], g: ["search", "Geocoder", 1, 0], r: ["gear", "Route planner", 1, 1.2], t: ["file", "Routing tiles", 2, 0.6], e: ["clock", "ETA and ranker", 0, 1.8], j: ["car", "Live traffic", 1, 2.4] },
    wires: "p-g g-r r-t r-e e-p j-e",
    steps: [["p", { p: "home to airport" }], ["p>g", { g: "2 points" }], ["g>r r>t", { t: "only the tiles needed" }], ["r", { r: "A*: 3 routes" }], ["r>e e>p", { e: "ranked", p: "best route" }], ["j>e e>p", { j: "jam ahead", p: "new route" }]],
  },
  "sd-objectstore": {
    nodes: { c: ["user", "Client", 0, 0], m: ["list", "Metadata", 1, 0], p: ["split", "Placement", 2, 0], a: ["server", "API service", 1, 1.15], x: ["db", "Zone 1", 0, 2.3], y: ["db", "Zone 2", 1, 2.3], z: ["db", "Zone 3", 2, 2.3] },
    wires: "c-a a-p a-x a-y a-z a-m",
    steps: [["c>a", { a: "may write" }], ["a>p", { p: "zones 1, 2, 3" }], ["a>x a>y a>z", { x: "appended", y: "appended", z: "appended" }], ["x y z", { x: "+ checksum", y: "+ checksum", z: "+ checksum" }], ["a>m", { m: "key to object ID" }]],
  },
  feed: {
    nodes: { a: ["phone", "Asha", 0, 0], p: ["db", "Posts", 1, 0], q: ["queue", "Queue", 2, 0], w: ["gear", "Fan-out worker", 2, 1.1], f: ["cache", "300 feed lists", 1, 1.1], b: ["phone", "Ben", 0, 1.1] },
    wires: "a-p p-q q-w w-f f-b",
    steps: [["a>p", { p: "stored once" }], ["p>q q>w", { q: "post id" }], ["w", { w: "push to 300" }], ["w>f", { f: "id added to each" }], ["f>b", { b: "one fast read" }]],
  },
  video: {
    nodes: { u: ["user", "Creator", 0, 0], s: ["db", "Object storage", 1, 0], q: ["queue", "Job queue", 2, 0], w: ["gear", "Transcoders", 2, 1.1], c: ["globe", "CDN", 1, 1.1], p: ["phone", "Player", 0, 1.1] },
    wires: "u-s s-q q-w w-c c-p",
    steps: [["u>s", { s: "original video" }], ["s>q", { q: "1 job" }], ["q>w", { w: "240p to 4K" }], ["w>c", { c: "segments + playlist" }], ["c>p", { p: "1080p" }], ["c>p", { p: "480p, no spinner" }]],
  },
  ride: {
    nodes: { d: ["car", "Drivers", 0, 0], g: ["cache", "Live geo index", 1, 0], r: ["phone", "Rider", 0, 1.1], m: ["gear", "Matcher", 1, 1.1], e: ["clock", "Road ETAs", 2, 1.1], s: ["db", "Driver states", 2, 0] },
    wires: "d-g r-m m-g m-e m-d m-s",
    steps: [["d>g", { g: "250,000 writes/s" }], ["r>m", { m: "pickup cell" }], ["m>g g>m", { m: "9 cells searched" }], ["m>e", { e: "5 candidates ranked" }], ["m>d", { d: "10 s to answer" }], ["d>m m>s", { s: "free to busy, once", m: "matched" }]],
  },
  tickets: {
    nodes: { f: ["user", "2 million fans", 0, 0], w: ["queue", "Waiting room", 1, 0], b: ["server", "Booking service", 2, 0], s: ["db", "Seat A1", 2, 1.2], p: ["card", "Payment", 1, 1.2] },
    wires: "f-w w-b b-s b-p p-s",
    steps: [["f", { s: "free" }], ["f>w", { w: "random places in line" }], ["w>b", { b: "2,000 fans a minute" }], ["b>s", { s: "held for one buyer" }], ["b>p", { p: "8 minutes to pay" }], ["p>s", { p: "paid", s: "sold" }]],
  },
  typeahead: {
    nodes: { u: ["browser", "User types", 0, 0], c: ["cache", "CDN cache", 1, 0], s: ["server", "Suggestions", 2, 0], t: ["list", "Trie in memory", 2, 1.2], l: ["file", "Query logs", 1, 1.2] },
    wires: "u-c c-s s-t s-u l-t",
    steps: [["u", { u: "how t" }], ["u>c", { c: "short prefixes" }], ["c>s", { c: "miss" }], ["s>t", { t: "h, o, w, space, t" }], ["t>s s>u", { u: "5 suggestions" }], ["l>t", { t: "new trie swapped in" }]],
  },
  docs: {
    nodes: { a: ["user", "Asha's copy", 0, 0], s: ["server", "Server order", 1, 1.1], b: ["user", "Ben's copy", 2, 0] },
    wires: "a-s b-s",
    steps: [["a", { a: "XABCD", b: "ABCD", s: "ABCD" }], ["b", { b: "ABC" }], ["a>s b>s", { s: "1. Asha, 2. Ben" }], ["s", { s: "XABC" }], ["s>a s>b", { a: "delete at 4", b: "insert X at 0" }], ["a b", { a: "XABC", b: "XABC" }]],
  },
  storage: {
    nodes: { l: ["phone", "Your laptop", 0, 0], h: ["gear", "Chunker", 1, 0], m: ["list", "Metadata", 2, 0], b: ["db", "Chunk store", 1, 1.15], n: ["bell", "Notifier", 2, 1.15], o: ["phone", "Other device", 1, 2.3] },
    wires: "l-h h-m h-b m-n n-o o-b",
    steps: [["l", { l: "100 MB, 1 edit", b: "24 of 25 chunks" }], ["l>h", { h: "25 hashes" }], ["h>m m>h", { h: "1 is new" }], ["h>b", { b: "all 25 chunks" }], ["h>m", { m: "v2 = 25 hashes" }], ["m>n n>o b>o", { o: "downloads 1 chunk" }]],
  },
  payments: {
    nodes: { c: ["phone", "Checkout", 0, 0], s: ["server", "Payment service", 1, 0], p: ["card", "Card provider", 2, 0], d: ["db", "Payments table", 1, 1.2], l: ["list", "Ledger", 2, 1.2] },
    wires: "c-s s-d s-p s-l",
    steps: [["c>s", { c: "500, key k-123" }], ["s>d", { d: "pending" }], ["s>p", { p: "k-123: charged" }], ["s", { s: "no answer" }], ["s>p p>s", { s: "same result", d: "paid" }], ["s>l", { l: "Asha -500, shop +500" }]],
  },
  hotkey: {
    nodes: { u: ["user", "Readers", 0, 0.6], a: ["server", "App servers", 1, 0.6], x: ["cache", "Cache 1", 2, 0], y: ["cache", "Cache 2", 2, 1.2], z: ["cache", "Caches 3 to 10", 2, 2.3] },
    wires: "u-a a-x a-y a-z",
    steps: [["u>a", { u: "500,000 a second" }], ["a>x", { x: "melting", y: "idle", z: "idle" }], ["a>x a>y a>z", { x: "post#0", y: "post#1", z: "post#2 to #9" }], ["a>y", { x: "50,000 a second", y: "50,000 a second", z: "50,000 each" }], ["a", { a: "keeps it 1 second" }]],
  },
  live: {
    nodes: { v: ["phone", "20 million viewers", 0, 0.6], c: ["globe", "CDN: video", 1.8, 0], a: ["server", "App APIs", 1, 1.4], r: ["list", "Suggested row", 2, 1.4], n: ["bell", "Push alerts", 0, 1.9] },
    wires: "v-c v-a a-r n-v",
    steps: [["c>v", { c: "steady", a: "warmed up" }], ["v>a", { a: "home page rush" }], ["n>v v>a", { n: "tens of millions", a: "second rush" }], ["a", { a: "over the limit" }], ["a>r", { r: "switched off", a: "coping" }], ["c>v", { c: "still playing" }]],
  },
  messaging: {
    nodes: { a: ["phone", "Asha", 0, 0], g: ["server", "Gateway", 1, 0], c: ["db", "Conversation shard", 1, 1.2], b: ["phone", "Ben", 2, 0], p: ["bell", "Push service", 2, 1.2] },
    wires: "a-g g-c g-b c-p p-b",
    steps: [["a>g", { a: "m-91 sent", b: "offline" }], ["g", { g: "connection held open" }], ["g>c", { c: "seq 502" }], ["g>a", { a: "one tick" }], ["c>p p>b", { p: "wakes the app" }], ["b>g g>b g>a", { b: "has 502", a: "two ticks" }]],
  },
  delivery: {
    nodes: { c: ["phone", "Customer", 0, 0], o: ["db", "Order service", 1, 0], k: ["shop", "Restaurant", 2, 0], q: ["queue", "Batch", 1, 1.1], m: ["brain", "Time model", 0, 1.1], z: ["split", "Optimizer", 1, 2.2], r: ["car", "Rider", 2, 1.6] },
    wires: "c-o o-k o-q q-m q-z m-z z-r r-k",
    steps: [["c>o", { o: "placed, paid" }], ["o>k k>o", { k: "accepted" }], ["o>q", { q: "a few seconds" }], ["q>m", { m: "every order and rider" }], ["m>z z>r", { z: "lowest total time", r: "gets the order" }], ["r>k", { k: "food ready", r: "just in time" }]],
  },
  notifications: {
    nodes: { c: ["bell", "Campaign", 0, 0], q: ["queue", "Batches", 1, 0], w: ["gear", "Workers", 2, 0], h: ["queue", "Queue per channel", 2, 1.1], p: ["globe", "APNs and FCM", 1, 1.1], f: ["phone", "4 million phones", 0, 1.1], b: ["server", "Your backend", 0, 2.2, 5] },
    wires: "c-q q-w w-h h-p p-f f-b",
    steps: [["c", { c: "one send, one id" }], ["c>q", { q: "duplicates dropped" }], ["q>w", { w: "preferences checked" }], ["w>h", { h: "push, email, SMS" }], ["h>p p>f", { p: "bulk calls" }], ["f>b", { b: "takes the wave" }]],
  },
  canary: {
    nodes: { t: ["gear", "CI tests", 0, 0], f: ["lock", "Flag", 1, 0], o: ["server", "Old code", 2, 0], n: ["server", "New code", 2, 1.2], u: ["user", "Users", 0, 1.2] },
    wires: "t-f f-o f-n u-f",
    steps: [["t", { t: "pass", o: "100% of users" }], ["t>f", { f: "off", n: "live but dark" }], ["f>n", { f: "1% on", n: "1%", o: "99%" }], ["f>o", { f: "off again", n: "errors up", o: "100%" }], ["f>n", { f: "1, 10, 50, 100%", n: "100%", o: "0%" }], ["f", { f: "deleted", o: "deleted" }]],
  },
};
