Which are the 2 most frequent words in a text? In the heap pattern before, we compared the numbers themselves. Now something else counts: **how often**. So it is two questions, one after another, and you can solve both already.

## Two steps

1. **Count.** A hash map: value to frequency.
2. **The k best** by this frequency: a heap of size k.

`1 1 1 2 2 3 3 3 3 4`: 1 three times, 2 twice, 3 four times, 4 once.

!viz

Only the **different** values go into the heap: 4 and not 10. With a text of a million words, perhaps 20,000.

```cpp
vector<int> topK(const vector<int>& a, int k) {
    unordered_map<int, int> count;
    for (int x : a) count[x]++;
    priority_queue<pair<int, int>, vector<pair<int, int>>, greater<>> heap;
    for (auto [x, c] : count) { heap.push({c, x}); if ((int)heap.size() > k) heap.pop(); }
    vector<int> out;
    for (; !heap.empty(); heap.pop()) out.push_back(heap.top().second);
    reverse(out.begin(), out.end());                          // the most frequent first
    return out;
}
vector<int> topKBuckets(const vector<int>& a, int k) {
    unordered_map<int, int> count;
    for (int x : a) count[x]++;
    vector<vector<int>> box(a.size() + 1);
    for (auto [x, c] : count) box[c].push_back(x);            // box number = frequency
    vector<int> out;
    for (int c = (int)a.size(); c > 0 && (int)out.size() < k; c--)
        for (int x : box[c]) if ((int)out.size() < k) out.push_back(x);
    return out;
}
int main() {
    vector<int> a{1, 1, 1, 2, 2, 3, 3, 3, 3, 4};
    for (int x : topK(a, 2)) cout << x << " ";
    cout << "| ";
    for (int x : topKBuckets(a, 2)) cout << x << " ";
    cout << "\n";
}
```
```out
3 1 | 3 1 
```

### Why first c and then x in the pair?

Pairs are compared by the **first** one. We want to order by frequency, so it stands in front.

## Without a heap: boxes

How often can a value occur? At most n times. So make n + 1 boxes, and put each value into the box of its frequency. Then from behind to the front, until you have k.

| Box | 1 | 2 | 3 | 4 | 5 and more |
| Values | 4 | 2 | 1 | 3 | |

$O(n)$, no logarithm. This is **bucket sort**, and it works because the frequency has a small, known limit. That is the good second answer to the question "can it be faster?".

## Equal frequency: who wins?

"Same frequency: alphabetical order." This makes it nasty. In the heap the **weakest** is on top. Who is weaker, with equal frequency? The one **later** in the alphabet. So the order in the heap is the opposite of that in the answer.

If your head is spinning: sort everything by "frequency falling, then word rising". $O(m \log m)$ with m different words. Simple, right, and in an interview usually enough. Say that a heap would save the log m.

> First the clean solution, then the fast one. A wrong fast solution helps nobody.

?? 1,000,000 numbers, but only 50 different ones, k = 5. How many elements go into the heap altogether?
* 50
- 1,000,000
- 5
= Each different value is pushed once, together with its count. The heap never holds more than 6.

## Order a string by frequency

`tree` becomes `eert` or `eetr`: count, boxes, and each letter as often as counted. The same with a different output.

## And if the stream is too large to count?

A billion different search words, all day long. The map no longer fits. Then you count approximately, with a Count-Min Sketch, and keep a heap of the k best beside it. That is the bridge to system design, and a good last sentence.

## In which order to practise

1. **Top K Frequent Elements (347)**: both ways
2. **Sort Characters By Frequency (451)**
3. **Top K Frequent Words (692)**: ties

## What to remember

Count, then the k best. Heap: $O(n + m \log k)$ with m different values. Boxes: $O(n)$. The frequency stands first in the pair. Ask about ties.
