Put the numbers `3 30 34 5 9` next to each other so that the largest number is created. Sort falling: 34, 30, 9, 5, 3 gives 3430953. Bad. The 9 should be in front. By the first digit then? 9, 5, and then 3, 30, 34: all begin with 3. Which one first? Instead of thinking about a rule, simply **try both ways** for each pair.

## The rule comes from the goal

Two numbers a and b. There are only two possibilities:

- a before b: `3` and `30` gives 330
- b before a: `30` and `3` gives 303

330 is larger, so 3 comes before 30. That is the entire rule:

$$ a \text{ before } b \quad \text{if} \quad ab > ba $$

And you give exactly this comparison to the sort function.

!viz

```cpp
string largest(vector<int> a) {
    vector<string> s;
    for (int x : a) s.push_back(to_string(x));
    sort(s.begin(), s.end(), [](const string& x, const string& y) { return x + y > y + x; });
    if (s[0] == "0") return "0";
    string out;
    for (auto& x : s) out += x;
    return out;
}
long long waiting(vector<pair<int, int>> jobs) {                  // {time, weight}
    sort(jobs.begin(), jobs.end(), [](auto& a, auto& b) { return (long long)a.first * b.second < (long long)b.first * a.second; });
    long long now = 0, cost = 0;
    for (auto [t, w] : jobs) { now += t; cost += now * w; }
    return cost;
}
vector<pair<int, int>> queueByHeight(vector<pair<int, int>> p) {  // {height, how many in front are at least as tall}
    sort(p.begin(), p.end(), [](auto& a, auto& b) { return a.first != b.first ? a.first > b.first : a.second < b.second; });
    vector<pair<int, int>> out;
    for (auto& x : p) out.insert(out.begin() + x.second, x);
    return out;
}
int main() {
    cout << largest({3, 30, 34, 5, 9}) << " " << largest({0, 0}) << " " << waiting({{3, 1}, {1, 2}}) << "\n";
    for (auto [h, k] : queueByHeight({{7, 0}, {4, 4}, {7, 1}, {5, 0}, {6, 1}, {5, 2}})) cout << h << "," << k << " ";
    cout << "\n";
}
```
```out
9534330 0 6
5,0 7,0 5,2 6,1 4,4 7,1 
```

## Why is looking at pairs enough?

We compare only **two**, but the result has five. Why does that work?

Assume the best order had two **neighbours** in the wrong order. Swap these two. Everything before and after them stays as it is, only this small piece gets better. So it was not the best order. Contradiction.

> If swapping two neighbours tells you who comes first, you have found the sort key.

This is a **method**, not only a trick. Take two neighbours, calculate both orders, and compare. The rule falls out by itself.

## Example: deriving a rule

Jobs with a time t and a weight w (importance). The cost of a job is: moment when finished times w. In which order?

Two neighbours, before them the time T has passed.

- First 1, then 2: $(T + t_1) w_1 + (T + t_1 + t_2) w_2$
- First 2, then 1: $(T + t_2) w_2 + (T + t_1 + t_2) w_1$

Subtract: nearly everything disappears. What remains is

$$ t_1 w_2 < t_2 w_1 $$

So: sort by t / w. Short and important first. We did not guess the rule, we **calculated** it. And we compare with multiplication and not with division, so there are no rounding errors.

## Two traps

**All zeros:** `0 0` gives "00". The right answer is "0". If the largest one is 0, everything is 0.

**The comparison must be honest.** `>=` instead of `>` can make `sort` in C++ crash! For equal elements the answer must be "no" in **both** directions. That is called a strict order.

?? Which comes first in the largest number, 12 or 121?
* 12, since 12121 is larger than 12112
- 121, since it is larger
- It makes no difference
= 12 before 121 gives 12121, and 121 before 12 gives 12112. The first is larger.

## Which order makes the rest easy?

People in a queue: everyone knows their height and how many in front are **at least as tall**. Restore the queue.

Insert the **tall** ones first. Why? When a small one is inserted later, the tall ones do not see them, their number stays right. So for each person: at place k. If you began with the small ones, every later tall one would destroy everything.

That is also an exchange thought: "In which order does nobody disturb the ones before?"

## In which order to practise

1. **Largest Number (179)**
2. **Queue Reconstruction by Height (406)**
3. **Two City Scheduling (1029)**
4. **Minimum Cost to Hire K Workers (857)**

## What to remember

Compare two neighbours in both orders. The better one gives the sorting. Strict `>`, no division. $O(n \log n)$ comparisons.
