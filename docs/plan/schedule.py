# Builds the day-by-day plan (11 Dec 2026 to 30 Apr 2027) from the real content lists in dump*.json.
import json, datetime as dt
from pathlib import Path
H = Path(__file__).parent
d1, d2 = json.load(open(H/"dump.json")), json.load(open(H/"dump2.json"))
TOP = dict(d2["topics"])
import sys
APP = "--app" in sys.argv
BASE = "" if APP else "https://dsa-visualizer-ashy-omega.vercel.app"

# already studied before the plan starts (topic overview + patterns up to Two pointers)
DONE = {"array:0", "array:8", "array:1", "array:2"}
# How often each pattern comes up in placement OAs and interviews: 1 asked all the time, 2 sometimes, 3 rarely
# (advanced or contest-only). Patterns are learned tier by tier, each tier in the study order, and a pattern's
# prerequisites (needs.json, from lib/patterns/order.ts) are always pulled in before it.
TIER = {k: 1 for k in """array:8 array:1 array:2 array:3 array:7 array:4 array:5 string:3 string:1 string:4 string:2
  logic-to-code:1 logic-to-code:2 bit-and-math:1 bit-and-math:2 linkedlist:5 linkedlist:2 linkedlist:1 linkedlist:3
  linkedlist:6 stack:2 stack:1 stack:5 stack:4 recursion-backtracking:1 recursion-backtracking:4 recursion-backtracking:5
  binary-tree:1 binary-tree:2 binary-tree:3 binary-tree:4 binary-tree:6 heap:1 heap:2 heap:3 heap:4 intervals:1
  intervals:3 intervals:6 greedy:3 greedy:2 greedy:6 trie:1 graph:1 graph:2 graph:8 graph:10 graph:3 graph:4 graph:5
  dp:1 dp:5 dp:2 dp:3 dp:4""".split()}
TIER |= {k: 3 for k in """string:7 string:9 string:8 array:14 array:15 bit-and-math:5 bit-and-math:12 bit-and-math:11
  recursion-backtracking:6 binary-tree:9 binary-tree:8 heap:6 intervals:5 trie:4 graph:13 graph:11 graph:12 graph:14
  dp:8 dp:9""".split()}
# How hard each pattern is to understand: 1 easy, 2 medium (the default), 3 hard. It sets how much of a day a pattern
# takes (cap below) and is never shown on the site.
POINTS = {k: 1 for k in """string:3 string:1 string:4 array:9 array:5 logic-to-code:1 logic-to-code:2 logic-to-code:3
  bit-and-math:1 bit-and-math:2 bit-and-math:4 bit-and-math:9 bit-and-math:6 bit-and-math:7 bit-and-math:8 bit-and-math:10
  linkedlist:5 linkedlist:2 linkedlist:1 stack:2 recursion-backtracking:1 recursion-backtracking:2 binary-tree:3
  heap:1 heap:2 intervals:1 intervals:3 intervals:4 greedy:3 greedy:4 greedy:1 trie:5 graph:8 array:13 array:6""".split()}
POINTS |= {k: 3 for k in """stack:4 stack:3 recursion-backtracking:5 recursion-backtracking:6 heap:4 heap:6 greedy:6
  graph:5 graph:6 graph:11 graph:12 graph:14 dp:2 dp:3 dp:4 dp:6 dp:8 dp:9 dp:10 dp:11 string:5 string:7 string:9 array:11
  array:12 array:14 array:15 binary-tree:7 binary-tree:8 trie:3 trie:4 bit-and-math:11 bit-and-math:12""".split()}
NEEDS = json.load(open(H/"needs.json"))
NAMES = {key: name for key, _, name in d1["path"]}
STUDY = [key for key, _, _ in d1["path"]]
assert set(TIER) | set(POINTS) <= set(STUDY), (set(TIER) | set(POINTS)) - set(STUDY)
# Learned first, topic by topic, chosen on 26 Dec 2026: the end of stacks, then DP, graphs and trees. Their rare patterns (tier 3)
# wait for the end like every other, and so does dp:12, which needs one of those. DP on trees (dp:10) comes after trees.
FIRST = [["stack:4"], ["dp:1", "dp:5", "dp:2", "dp:3", "dp:4", "dp:7", "dp:6", "dp:11"],
         ["graph:1", "graph:2", "graph:8", "graph:10", "graph:3", "graph:4", "graph:5", "graph:9", "graph:7", "graph:6"],
         ["binary-tree:1", "binary-tree:2", "binary-tree:3", "binary-tree:4", "binary-tree:6", "binary-tree:5", "binary-tree:7", "dp:10"]]
order, GROUP = [], {}   # GROUP: the block of FIRST or the tier a pattern is learned in
def take(key, group):
    if key in order or key in DONE: return
    for n in NEEDS.get(key, []): take(n, group)
    order.append(key); GROUP[key] = group
for i, block in enumerate(FIRST):
    for key in block: take(key, f"first {i}")
for tier in (1, 2, 3):
    for key in STUDY:
        if TIER.get(key, 2) == tier: take(key, tier)
order.sort(key=lambda k: k == "linkedlist:6")   # moved to the end on 23 Dec
assert sorted(order) == sorted(k for k in STUDY if k not in DONE)
# queues of [label, url, group, tick key in the app's patterns store or "", size]: points for patterns, share of a day for the rest
P, seen = [], set()
for key in order:
    t, n = key.split(":")
    if t not in seen:
        seen.add(t)
        if f"{t}:0" not in DONE: P.append([f"{TOP[t]}: overview", f"/patterns/{t}", TOP[t], "", 1])
    P.append([NAMES[key], f"/patterns/{t}#p-{n}", TOP[t], f"pattern:{key}", POINTS.get(key, 2)])
LABS = {l[0]: l for l in d2["labs"]}
AFTER = {"decoding": "transformer", "rl-verifiable": "lora", "rag-evals": "rag", "security-guardrails": "evals",
         "agent-frameworks": "agent", "observability-rollouts": "serving"}
# Gen AI topics asked less or quick to revise: half a day each, so two neighbours share a class day. Every other topic has a
# class day's Gen AI time to itself, and every project has a day's, holidays too.
LIGHT = set("""cnn text-as-numbers data-pipelines encoder-decoder api-roles-streaming prompting-patterns structured-output
  context-caching rag-ingest embedding-models state-graphs mcp-a2a agent-memory agent-frameworks speculative-decoding
  observability-rollouts mixture-of-experts vision-language""".split())
assert LIGHT <= {m["id"] for s in d1["stages"] for m in s["modules"]}
G = []
for s in d1["stages"]:
    for m in s["modules"]:
        G.append([m["title"], f"/genai/{m['id']}", s["title"], f"genai2:{m['id']}", 0.5 if m["id"] in LIGHT else 1])
        if m["id"] in AFTER:
            l = LABS[AFTER[m["id"]]]
            G.append([f"Project: {l[1]}", f"/genai/lab/{l[0]}", s["title"], "", 1])
# The same for System Design: chapters asked less, or close to the one beside them.
LIGHT_D = set("""crawler notifications nearby maps metrics adclick hotel email objectstore leaderboard wallet exchange live
  delivery tricky production mlsearch mlads""".split())
assert LIGHT_D <= {cid for cid, _ in d2["design"]}
parts = {cid: name for name, cid in d2["parts"]}
D, part = [], ""
for cid, title in d2["design"]:
    part = parts.get(cid, part)
    D.append([title, f"/other/design/{cid}", part, f"other:design:{cid}", 0.5 if cid in LIGHT_D else 1])
Q = {"P": P, "G": G, "D": D}

HOL_END, STUDY_END, END = dt.date(2027, 1, 10), dt.date(2027, 4, 18), dt.date(2027, 4, 30)
REVISE = {
 "2027-04-19": ["DSA revise sheet: Arrays to Stacks, redo 6 missed questions", f"{BASE}/other/revise/dsa"],
 "2027-04-20": ["DSA revise sheet: Recursion to Greedy, C++ templates by hand", f"{BASE}/other/revise/dsa"],
 "2027-04-21": ["DSA revise sheet: Tries, Graphs, DP, then a /drill round", f"{BASE}/drill"],
 "2027-04-22": ["Gen AI revise sheet: Part 1 (Build GPT), say answers aloud", f"{BASE}/other/revise/genai"],
 "2027-04-23": ["Gen AI revise sheet: Part 2 + interview page", f"{BASE}/other/revise/genai"],
 "2027-04-24": ["System Design revise sheet: basics and building blocks", f"{BASE}/other/revise/design"],
 "2027-04-25": ["System Design: 3 full designs on paper (45 min each), ML round", f"{BASE}/other/revise/design"],
 "2027-04-26": ["Mock test 1 (90 min) and review every miss", f"{BASE}/mock"],
 "2027-04-27": ["Drill + timed OA test, Analytics weak spots", f"{BASE}/other/oa"],
 "2027-04-28": ["Mock test 2, then one Gen AI and one design question aloud", f"{BASE}/mock"],
 "2027-04-29": ["Weak spots only: lowest solo-rate tags from Analytics", f"{BASE}/analytics"],
 "2027-04-30": ["Light day: skim all three sheets, sleep early", f"{BASE}/other/revise"],
}

def kind(day):
    if day <= HOL_END: return "catch" if day == HOL_END else ("light" if day.strftime("%m-%d") in ("12-31", "01-01") else "holiday")
    if day > STUDY_END: return "revise"
    return ["mon", "tue", "wed", "thu", "fri", "sat", "catch"][day.weekday()]

# Patterns and X: System Design alone until its stage 2 is finished, then one System Design chapter and one Gen AI topic,
# which share X's time, and whichever is left once the other is finished.
HOURS = {"holiday": {"P": 4, "X": 3}, "light": {"P": 2, "X": 2}, **{d: {"P": 1.5, "X": 1.5} for d in ("mon", "tue", "wed", "thu", "fri")},
         "sat": {"P": 3, "X": 3}, "catch": {}, "revise": {}}
# A point of patterns is 45 minutes, at most 3 a day (4 from 5 hours). A pattern starts only on a day it fits in, so a hard one
# gets a full day to itself; where the day itself is smaller (class days) it carries on the next day.
# lib/planLater.ts (cap, pack) repacks with the same rule when work is moved.
cap = lambda h: 4 if h >= 5 else max(1, min(3, int(h * 4 / 3)))

# The days up to the last replanning (2 Jan 2027) stay as they were; everything not on them is planned from the next day.
days = json.load(open(H/"past.json"))
had = {x["u"] for r in days for v in r["items"].values() for x in v["list"] if x["fin"]}
left = {s: [x for x in q if x[1] not in had] for s, q in Q.items()}
order_done = {x[3][8:] for x in P if x[1] in had} | DONE
item = lambda it, **kw: {"t": it[0], "u": it[1], "g": it[2], "k": it[3], "cont": False, "fin": True, **kw}

def ready(x, nxt):   # may x come before nxt? same group, its topic already open, everything it builds on already learned
    key = x[3][8:]
    return bool(key) and GROUP[key] == GROUP.get(nxt[3][8:]) and f"/patterns/{key.split(':')[0]}" in had \
        and all(n in order_done for n in NEEDS.get(key, []))

def patterns(h):
    todo, room, got = left["P"], cap(h), []
    while todo and room:
        it = todo[0]; rest = it[5] if len(it) > 5 else it[4]
        if got and (rest > room or rest == 3):   # it does not fit: the next pattern of the same group that does, if it is ready
            j = next((j for j in range(1, len(todo)) if todo[j][4] <= min(room, 2) and ready(todo[j], it)), 0)
            if not j: break
            todo.insert(0, todo.pop(j)); continue
        n = min(rest, room); room -= n
        got.append(item(it, cont=rest < it[4], fin=n == rest, w=n))
        if n == rest: todo.pop(0); had.add(it[1]); order_done.add(it[3][8:])
        else: todo[0] = it[:5] + [rest - n]
        if n == 3: break   # nothing beside a hard one
    return got

STAGE_1_2 = [name for name, _ in d2["parts"]][:2]
day = dt.date.fromisoformat(days[-1]["d"]) + dt.timedelta(1)
while day <= END:
    k = kind(day); h = HOURS.get(k, {}); items = {}
    basics = any(it[2] in STAGE_1_2 for it in left["D"])
    both = not basics and left["D"] and left["G"]
    x = next((s for s in "DG" if left[s]), "")
    if h and left["P"]:
        ph = h["P"] + (0 if x else h["X"])   # once both are finished, patterns take their time
        items["P"] = {"h": ph, "list": patterns(ph)}
    if h and both:
        for s in "DG": items[s] = {"h": h["X"] / 2, "list": [item(left[s].pop(0))]}
    elif h and x:
        q, got = left[x], []
        project = lambda it: it[1].startswith("/genai/lab/")
        topic = lambda: next((i for i, it in enumerate(q) if not project(it)), None)   # the next one that is not a project
        got.append(q.pop(0))
        if not project(got[0]):
            # long days take two topics, or three when they fit in 3 hours (size 2), reaching past a project if
            # need be; other days one, or two light neighbours
            if k in ("holiday", "light", "sat"):
                while (i := topic()) is not None and (len(got) < 2 or len(got) < 3 and k != "light" and sum(it[4] for it in got) + q[i][4] <= 2): got.append(q.pop(i))
            elif q and got[0][4] < 1 and topic() == 0 and q[0][4] < 1: got.append(q.pop(0))
        items[x] = {"h": h["X"], "list": [item(it) for it in got]}
    rec = {"d": day.isoformat(), "k": k, "items": items}
    if k == "revise": rec["rev"] = REVISE[day.isoformat()]
    days.append(rec); day += dt.timedelta(1)

# when each stream finishes
assert not any(left.values()), left
fin = {s: max(r["d"] for r in days if s in r["items"]) for s in Q}
assert fin["D"] <= "2027-02-14", fin   # System Design by the middle of February
assert fin["G"] <= "2027-03-07", fin   # Gen AI by early March
assert fin["P"] <= "2027-04-11", fin   # patterns with a week of buffer left
for s, q in Q.items():   # every item is finished exactly once
    assert sorted(x["u"] for r in days if s in r["items"] for x in r["items"][s]["list"] if x["fin"]) == sorted(x[1] for x in q), s
for r in days[len(json.load(open(H/"past.json"))):]:
    if "G" in r["items"] and "D" in r["items"]:   # three subjects: one topic of each
        assert len(r["items"]["G"]["list"]) == len(r["items"]["D"]["list"]) == 1 and r["items"]["D"]["list"][0]["g"] not in STAGE_1_2, r
    if "P" in r["items"]: assert 0 < sum(x["w"] for x in r["items"]["P"]["list"]) <= cap(r["items"]["P"]["h"]), r
    g = r["items"].get("G", {"list": []})["list"]
    two = g + r["items"].get("D", {"list": []})["list"]
    if two and not ("G" in r["items"] and "D" in r["items"]) and r["k"] in ("holiday", "light", "sat") and r["d"] not in fin.values():   # long days: two topics at least, or a project
        assert len(two) >= 2 or two[0]["u"].startswith("/genai/lab/"), r
    if any(x["u"].startswith("/genai/lab/") for x in g): assert len(g) == 1, r
out = {"days": days, "fin": fin, "count": {s: len(q) for s, q in Q.items()}}
common = max(r["d"] for r in days for x in r["items"].get("P", {"list": []})["list"] if TIER.get(x["k"][8:]) == 1 and x["k"] != "pattern:linkedlist:6")
print(fin, out["count"], "common patterns by", common)
if APP: (H/"../../lib/plan.json").write_text(json.dumps(out, separators=(",", ":")))
else:
    for r in days:
        for v in r["items"].values():
            for x in v["list"]: x["u"] = BASE + x["u"]
    (H/"index.html").write_text((H/"template.html").read_text().replace("/*PLAN*/", json.dumps(out, separators=(",", ":"))))
