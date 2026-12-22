$f(50)$ in Fibonacci with simple recursion: your computer calculates for minutes. With **two** additional lines: at once. Not a better algorithm, not a faster language. It only remembers what it has already worked out. This is the friendliest entrance to dynamic programming.

## What goes wrong?

f(5) asks f(4) and f(3). f(4) asks f(3) again, and f(2). f(3) is calculated **twice**, f(2) three times. With 50 there are more than 20 billion calls, but only **50 different questions**.

> Many calls, few different questions: write the answers down.

!viz

```cpp
vector<long long> memo(100, -1);
long long fib(int n) {
    if (n <= 1) return n;
    if (memo[n] != -1) return memo[n];               // 1. already known?
    return memo[n] = fib(n - 1) + fib(n - 2);        // 2. write it down
}
int coins(const vector<int>& c, int amount) {
    vector<int> best(amount + 1, -2);                // -2: not yet asked
    function<int(int)> f = [&](int a) {
        if (a == 0) return 0;
        if (a < 0) return -1;
        if (best[a] != -2) return best[a];
        int r = INT_MAX;
        for (int x : c) { int sub = f(a - x); if (sub >= 0) r = min(r, sub + 1); }
        return best[a] = r == INT_MAX ? -1 : r;
    };
    return f(amount);
}
int main() {
    cout << fib(50) << " " << coins({1, 5, 11}, 15) << " " << coins({2}, 3) << "\n";
}
```
```out
12586269025 3 -1
```

15 with the coins 1, 5, 11: greedy would take 11 and four ones, 5 coins. The best is 5 + 5 + 5, three.

## The recipe

1. **Write the simple recursion.** Do not think of speed. What is the choice? What remains?
2. **What does the answer depend on?** These are the parameters that **change**. They are the key.
3. **Remember.** At the beginning look, at the end write.

Three steps, and you have a DP without ever having filled a table.

### Step 2 is the difficult one

In `coins` the coins never change, only the amount. So the key is one number. If you put the coins into the key too, it still works, only slowly. If you **forget** something that changes, the answers are wrong.

Test: "If I call the function twice with the same key, must the same come out?" If not, something is missing.

### "Not yet asked" is not "impossible"

-1 means here: this amount cannot be paid. That is an **answer**, worth remembering. So you need another value for "not yet asked", here -2. If you use the same for both, the impossible ones are calculated again and again, and it becomes slow without being wrong. A nasty bug.

## How fast is it now?

$$ \text{time} = \text{number of different keys} \times \text{work per key} $$

Coins: amount × number of coins. This formula works for **every** memoisation, and it is the answer to "what is the complexity?".

?? House robber: f(i) is the best from house i on, and there are 100 houses. How many different questions are there?
* About 100
- 2 to the power of 100
- 10,000
= Only the index changes, so one answer per house.

## Top-down or bottom-up?

:::
#### With memory (top-down)
As you think. Calculates only what is needed.

Pile: can overflow with n = 100,000.
#### With a table (bottom-up)
From small to large, a loop. No pile, and you can often save memory.

You must know the right order.
:::

In the interview: begin with the recursion, add the memory, and offer to turn it into a table. This path is easy to follow, and you never stand there with empty hands.

## In which order to practise

1. **Min Cost Climbing Stairs (746)**
2. **House Robber (198)**
3. **Unique Paths (62)**: two numbers as a key
4. **Coin Change (322)**
5. **Decode Ways (91)**
6. **Longest Common Subsequence (1143)**

## What to remember

Simple recursion first. Key = everything that changes. Look, calculate, write down. Keys times work per key.
