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
# takes (CAP below) and is never shown on the site.
POINTS = {k: 1 for k in """string:3 string:1 string:4 array:9 array:5 logic-to-code:1 logic-to-code:2 logic-to-code:3
  bit-and-math:1 bit-and-math:2 bit-and-math:4 bit-and-math:9 bit-and-math:6 bit-and-math:7 bit-and-math:8 bit-and-math:10
  linkedlist:5 linkedlist:2 linkedlist:1 stack:2 recursion-backtracking:1 recursion-backtracking:2 binary-tree:3
  heap:1 heap:2 intervals:1 intervals:3 intervals:4 greedy:3 greedy:4 greedy:1 trie:5 graph:8 array:13 array:6""".split()}
POINTS |= {k: 3 for k in """stack:4 stack:3 recursion-backtracking:5 recursion-backtracking:6 heap:4 heap:6 greedy:6
  graph:5 graph:6 graph:11 graph:12 graph:14 dp:2 dp:3 dp:4 dp:6 dp:8 dp:9 dp:10 dp:11 string:5 string:7 string:9 array:11
  array:12 array:14 array:15 binary-tree:7 binary-tree:8 trie:3 trie:4 bit-and-math:11 bit-and-math:12""".split()}
NEEDS = json.load(open(H/"needs.json"))
# already scheduled on 11 and 12 Dec, before the order changed: kept first so those days stay as they were
FROZEN = ["array:3", "array:7", "array:4", "array:9", "array:5", "array:10"]
NAMES = {key: name for key, _, name in d1["path"]}
STUDY = [key for key, _, _ in d1["path"]]
assert set(TIER) | set(POINTS) <= set(STUDY), (set(TIER) | set(POINTS)) - set(STUDY)
order = []
def take(key):
    if key in order or key in DONE: return
    for n in NEEDS.get(key, []): take(n)
    order.append(key)
for key in FROZEN: take(key)
for tier in (1, 2, 3):
    for key in STUDY:
        if TIER.get(key, 2) == tier: take(key)
assert sorted(order) == sorted(k for k in STUDY if k not in DONE)
# queues of [label, hours, url, group, tick key in the app's patterns store or ""]
P, seen = [], set()
for key in order:
    t, n = key.split(":")
    if t not in seen:
        seen.add(t)
        if f"{t}:0" not in DONE: P.append([f"{TOP[t]}: overview", 1.5, f"{BASE}/patterns/{t}", TOP[t], "", 1])
    P.append([NAMES[key], 2.0 if t in ("dp", "graph") else 1.5, f"{BASE}/patterns/{t}#p-{n}", TOP[t], f"pattern:{key}", POINTS.get(key, 2)])
LABS = {l[0]: l for l in d2["labs"]}
AFTER = {"transformer-block": "transformer", "rl-verifiable": "lora", "rag-evals": "rag", "security-guardrails": "evals",
         "agent-frameworks": "agent", "observability-rollouts": "serving"}
G = []
for s in d1["stages"]:
    for m in s["modules"]:
        # Gen AI was already studied once: each module is a revision pass (read, rerun code, answer its questions aloud)
        G.append([m["title"], 0.75, f"{BASE}/genai/{m['id']}", s["title"], f"genai2:{m['id']}"])
        if m["id"] in AFTER:
            l = LABS[AFTER[m["id"]]]
            G.append([f"Lab: {l[1]}", 1.5 if l[0] == "transformer" else 1.0, f"{BASE}/genai/lab/{l[0]}", s["title"], ""])
# System Design from this day on: one whole chapter every study day, starting at DAILY_FROM. The chapters before it end by
# 16 Dec; the days between hold none, so idle days there (AUTO_FROM in lib/planLater.ts) cannot push the start back.
DAILY, DAILY_FROM, DAILY_H = dt.date(2026, 12, 21), "caching", 1.25
early = {"approach": 1.0, "estimation": 1.0, "growth": 1.5, "scaling": 1.0}
parts = {cid: name for name, cid in d2["parts"]}
D, part = [], ""
for cid, title in d2["design"]:
    part = parts.get(cid, part)
    D.append([title, early.get(cid, DAILY_H), f"{BASE}/other/design/{cid}", part, f"other:design:{cid}"])
assert [c for c, _ in d2["design"]][:len(early) + 1] == [*early, DAILY_FROM]
# Gen AI the same way: one whole module or lab every study day, starting at G_FROM (where the revision had got to).
G_FROM = f"{BASE}/genai/optimisers"
gi = next(i for i, x in enumerate(G) if x[2] == G_FROM)
G_EARLY = sum(x[1] for x in G[:gi])
Q = {"P": P, "G": G, "D": D}
# Patterns from the same day on: at most cap(h) points a day, from P_FROM. A pattern starts only on a day it fits in,
# so a hard one gets a full day to itself; where the day itself is smaller (class days) it carries on alone the next
# day. lib/planLater.ts (cap, pack) repacks with the same rule when work is moved. As above, 17 to 20 Dec hold none.
P_FROM = f"{BASE}/patterns/linkedlist"
cap = lambda h: 4 if h >= 5 else max(1, min(3, int(h)))   # 5 h Saturdays fit two medium ones
pi = next(i for i, x in enumerate(P) if x[2] == P_FROM)
P_EARLY, points = sum(x[1] for x in P[:pi]), [x[5] for x in P[pi:]]
def ready(x):   # may x come before P[pi]? same tier, its topic already open, everything it builds on already learned
    before, key = P[:pi], x[4][8:]
    return bool(key) and TIER.get(key, 2) == TIER.get(P[pi][4][8:], 2) and any(y[3] == x[3] and not y[4] for y in before) \
        and all(n in DONE or any(y[4] == f"pattern:{n}" for y in before) for n in NEEDS.get(key, []))
P_EARLY_END = dt.date(2026, 12, 16)

START, HOL_END, STUDY_END, END = dt.date(2026, 12, 11), dt.date(2027, 1, 10), dt.date(2027, 4, 18), dt.date(2027, 4, 30)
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

HOURS = {"holiday": {"P": 4, "G": 1.25, "D": 0.75}, "light": {"P": 2, "G": 0.5, "D": 0},
         **{d: {"P": 1, "G": 0.75, "D": 1.25} for d in ("mon", "tue", "wed", "thu", "fri")},   # 3 h on class days, all three
         "sat": {"P": 3, "G": 0.75, "D": 1.25}, "catch": {}, "revise": {}}
total = {k: sum(i[1] for i in q) for k, q in Q.items()}
total["P"] = P_EARLY + sum(points)
used = {k: 0.0 for k in Q}
days = []
day = START
while day <= END:
    k = kind(day)
    h = dict(HOURS.get(k, {}))
    # a finished stream hands its time to the stream with the most left
    for s in list(h):
        if used[s] >= total[s]:
            left = {x: total[x] - used[x] for x in Q if x != "D" and total[x] > used[x]}
            if left: t = max(left, key=left.get); h[t] = h.get(t, 0) + h[s]
            del h[s]
    if used["D"] >= total["D"] or used["D"] >= sum(early.values()) and day < DAILY: h.pop("D", None)
    elif day >= DAILY and k not in ("catch", "revise"): h["D"] = DAILY_H
    if used["G"] >= total["G"] or used["G"] >= G_EARLY and day < DAILY: h.pop("G", None)
    elif day >= DAILY and k not in ("catch", "revise"): h["G"] = G[gi][1]; gi += 1
    elif "G" in h: h["G"] = min(h["G"], G_EARLY - used["G"])
    if "P" in h and day < DAILY:
        if day > P_EARLY_END: del h["P"]
        elif day == P_EARLY_END: h["P"] = P_EARLY - used["P"]
    items = {}
    for s, hh in h.items():
        if s == "P" and day >= DAILY:
            room, got = cap(hh), []
            while pi < len(P) and room:
                it, full = P[pi], P[pi][5]
                left = points[0]
                if got and (left > room or left == 3):   # it does not fit: the next pattern of the same tier that does, if it is ready
                    j = next((j for j in range(pi + 1, len(P)) if P[j][5] <= min(room, 2) and ready(P[j])), 0)
                    if not j: break
                    P.insert(pi, P.pop(j)); points.insert(0, points.pop(j - pi)); continue
                n = min(left, room); points[0] -= n; room -= n; used["P"] += n
                got.append({"t": it[0], "u": it[2], "g": it[3], "k": it[4], "cont": left < full, "fin": n == left, "w": n})
                if n == left: points.pop(0); pi += 1
                if n == 3: break   # nothing beside a hard one
            items[s] = {"h": hh, "list": got}
            continue
        a, b, acc, got = used[s], used[s] + hh, 0.0, []
        for it in Q[s]:
            lo, hi = acc, acc + it[1]; acc = hi
            if hi > a + 1e-9 and lo < b - 1e-9:
                got.append({"t": it[0], "u": it[2], "g": it[3], "k": it[4], "cont": lo < a - 1e-9, "fin": hi <= b + 1e-9})
                if s == "P": got[-1]["w"] = it[5] if got[-1]["fin"] else 0
        used[s] = min(b, total[s]); items[s] = {"h": hh, "list": got}
    rec = {"d": day.isoformat(), "k": k, "items": items}
    if k == "revise": rec["rev"] = REVISE[day.isoformat()]
    days.append(rec); day += dt.timedelta(1)

# when each stream finishes
fin = {}
for r in days:
    for s, v in r["items"].items():
        if v["list"] and s not in fin and used[s] >= total[s] and v["list"][-1]["t"] == Q[s][-1][0] and v["list"][-1]["fin"]: fin[s] = r["d"]
assert all(used[s] >= total[s] - 1e-9 for s in Q), (used, total)
assert all(fin[s] <= STUDY_END.isoformat() for s in Q), fin
assert fin["G"] <= "2027-02-14", fin   # Gen AI revision done by the middle of February
assert fin["D"] <= "2027-02-28", fin   # System Design by the end of February
assert fin["P"] <= "2027-04-11", fin   # patterns with a week of buffer left
for r in days:
    if r["d"] >= DAILY.isoformat() and "P" in r["items"]: assert 0 < sum(x["w"] for x in r["items"]["P"]["list"]) <= cap(r["items"]["P"]["h"]), r
for s, first in (("D", f"{BASE}/other/design/{DAILY_FROM}"), ("G", G_FROM)):
    perday = [r["items"][s]["list"] for r in days if r["d"] >= DAILY.isoformat() and s in r["items"]]
    assert perday[0][0]["u"] == first and all(len(x) == 1 and x[0]["fin"] and not x[0]["cont"] for x in perday)
out = {"days": days, "fin": fin, "count": {s: len(q) for s, q in Q.items()}, "hours": total}
if APP: (H/"../../lib/plan.json").write_text(json.dumps(out, separators=(",", ":")))
print(fin, {s: len(q) for s, q in Q.items()}, total)
if not APP: (H/"index.html").write_text((H/"template.html").read_text().replace("/*PLAN*/", json.dumps(out, separators=(",", ":"))))
