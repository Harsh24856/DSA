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
# queues of [label, hours, url, group, tick key in the app's patterns store or ""]
P, seen = [], set()
for key, _, name in d1["path"]:
    t, n = key.split(":")
    hard = t in ("dp", "graph")
    if t not in seen:
        seen.add(t)
        if f"{t}:0" not in DONE: P.append([f"{TOP[t]}: overview", 1.5, f"{BASE}/patterns/{t}", TOP[t], ""])
    if key not in DONE: P.append([name, 2.0 if hard else 1.5, f"{BASE}/patterns/{t}#p-{n}", TOP[t], f"pattern:{key}"])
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
parts = {cid: name for name, cid in d2["parts"]}
D, part = [], ""
for cid, title in d2["design"]:
    part = parts.get(cid, part)
    D.append([title, 1.0 if cid in ("approach", "estimation") else 1.5, f"{BASE}/other/design/{cid}", part, f"other:design:{cid}"])
Q = {"P": P, "G": G, "D": D}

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
         "mon": {"P": 1, "G": 1}, "tue": {"P": 1, "D": 1}, "wed": {"P": 1, "G": 1}, "thu": {"P": 1, "D": 1},
         "sat": {"P": 2, "G": 1.5, "D": 1.5}, "catch": {}, "revise": {}}
total = {k: sum(i[1] for i in q) for k, q in Q.items()}
used = {k: 0.0 for k in Q}
days, fri = [], 0
day = START
while day <= END:
    k = kind(day)
    h = dict(HOURS.get(k, {}))
    if k == "fri":
        fri += 1; h = {"P": 1, ("G" if fri % 2 else "D"): 1}
    # a finished stream hands its time to the stream with the most left
    for s in list(h):
        if used[s] >= total[s]:
            left = {x: total[x] - used[x] for x in Q if total[x] > used[x]}
            if left: t = max(left, key=left.get); h[t] = h.get(t, 0) + h[s]
            del h[s]
    items = {}
    for s, hh in h.items():
        a, b, acc, got = used[s], used[s] + hh, 0.0, []
        for it in Q[s]:
            lo, hi = acc, acc + it[1]; acc = hi
            if hi > a + 1e-9 and lo < b - 1e-9:
                got.append({"t": it[0], "u": it[2], "g": it[3], "k": it[4], "cont": lo < a - 1e-9, "fin": hi <= b + 1e-9})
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
assert fin["G"] <= "2027-01-31", fin   # Gen AI revision done by the end of January
out = {"days": days, "fin": fin, "count": {s: len(q) for s, q in Q.items()}, "hours": total}
if APP: (H/"../../lib/plan.json").write_text(json.dumps(out, separators=(",", ":")))
print(fin, {s: len(q) for s, q in Q.items()}, total)
if not APP: (H/"index.html").write_text((H/"template.html").read_text().replace("/*PLAN*/", json.dumps(out, separators=(",", ":"))))
