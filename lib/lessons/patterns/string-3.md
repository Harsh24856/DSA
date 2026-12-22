"listen" and "silent": same letters, other order. How does the computer see that? Not by trying all orders, there are 720 of them. But by **counting**: one l, one i, one s, one t, one e, one n. If the counts are the same, they are anagrams. The order does not interest us at all.

## Counting letters

26 letters, so an array with 26 numbers. `c - 'a'` turns a letter into a position: a is 0, b is 1.

For the first word plus, for the second minus. If all are 0 at the end, it fits.

> The counts are like a fingerprint. Who has the same one is an anagram.

## Groups: the fingerprint as a key

`eat tea tan ate nat bat`. Which belong together? Comparing each with each is $O(n^2)$. Instead: calculate the fingerprint of each word, and use it as the **key** of a map. Same key, same drawer.

What is the fingerprint? The simplest: the sorted letters. `eat`, `tea` and `ate` all give `aet`.

```cpp
vector<vector<string>> groups(const vector<string>& words) {
    map<string, vector<string>> box;
    for (auto& w : words) { string k = w; sort(k.begin(), k.end()); box[k].push_back(w); }
    vector<vector<string>> out;
    for (auto& [k, v] : box) out.push_back(v);
    return out;
}
vector<int> findAnagrams(const string& s, const string& p) {
    vector<int> want(26, 0), have(26, 0), out;
    for (char c : p) want[c - 'a']++;
    int k = (int)p.size();
    for (int i = 0; i < (int)s.size(); i++) {
        have[s[i] - 'a']++;                        // in on the right
        if (i >= k) have[s[i - k] - 'a']--;        // out on the left
        if (have == want) out.push_back(i - k + 1);
    }
    return out;
}
int main() {
    for (auto& g : groups({"eat", "tea", "tan", "ate", "nat", "bat"})) { for (auto& w : g) cout << w << " "; cout << "| "; }
    cout << "\n";
    for (int i : findAnagrams("cbaebabacd", "abc")) cout << i << " ";
    cout << "\n";
}
```
```out
bat | eat tea ate | tan nat | 
0 6 
```

For long words the counts as a key are better: $O(k)$ instead of $O(k \log k)$. But for words with 10 letters nobody notices. Say it, and take the simple one.

## Find anagrams inside a text

Where in `cbaebabacd` is an anagram of `abc`? A window of length 3, and two counters: what we want, what we have. One in, one out, compare.

!viz

`have == want` compares 26 numbers. That is a constant. So $O(26 \cdot n)$, which is $O(n)$.

### The outgoing letter

With window length k, when i comes in, `i - k` goes out. Not `i - k + 1`, that is the new **first** one. Check it with small numbers: k = 3, i = 3. The window is 1, 2, 3. Position 0 goes out, 3 - 3 = 0. Right.

## The first letter that occurs only once

Two passes. In the first count all. In the second walk through the **text** again (not through the counter!), and return the first with count 1. Because the question is about the order in the text.

## Same pattern: isomorphic

`egg` and `add`: e becomes a, g becomes d. And `foo` and `bar`? o would have to be a and r at once. No.

You need **two** maps, one in each direction. With only one, `badc` and `baba` would pass: b to b, a to a, d to b, c to a. But two letters may not become the same one.

?? Which of these is a good key for grouping anagrams?
* The letter counts as a string
- The length of the word
- The sum of the letters
= Same length or same sum does not mean same letters: "ad" and "bc" have the same sum.

## In which order to practise

1. **Valid Anagram (242)**
2. **First Unique Character (387)**
3. **Group Anagrams (49)**
4. **Isomorphic Strings (205)**
5. **Find All Anagrams (438)**

## What to remember

If the order does not matter, count. 26 numbers are $O(1)$ space. And ask: "Only small letters, or Unicode?" With Unicode you need a map.
