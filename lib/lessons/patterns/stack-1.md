Temperatures: `2 1 2 4 3`. For each day: when does it get **warmer** for the first time? You can look from each day to the right until you find something. For falling temperatures this is $O(n^2)$. But look at it from the other side: a warm day arrives, and answers **several** waiting days at once.

## People waiting

Imagine all days without an answer stand in a stack and wait. Now a new day comes, with 4 degrees.

- On top waits a 2. Is 4 more than 2? Yes: that is its answer! It goes home.
- Below waits another 2. Also answered.
- The stack is empty. The 4 sits down and waits itself.

!viz

Why does it suffice to ask only the **top**? Because below it are only larger or equal ones. (If someone smaller had been below, the one above would have answered it already.) So if the top one is not answered, no one is. That is why it is called **monotonic**.

```cpp
vector<int> daysUntilWarmer(const vector<int>& t) {
    vector<int> out(t.size(), 0);
    stack<int> wait;                                    // positions
    for (int i = 0; i < (int)t.size(); i++) {
        while (!wait.empty() && t[i] > t[wait.top()]) {
            out[wait.top()] = i - wait.top();           // i is the answer for the top one
            wait.pop();
        }
        wait.push(i);
    }
    return out;                                         // who still waits keeps 0
}
int main() {
    for (int x : daysUntilWarmer({73, 74, 75, 71, 69, 72, 76, 73})) cout << x << " ";
    cout << "\n";
}
```
```out
1 1 4 2 1 1 0 0 
```

## By hand: 73 74 75 71 69 72 76 73

| New | Goes home | Still waiting |
| 73 | | 73 |
| 74 | 73 | 74 |
| 75 | 74 | 75 |
| 71 | | 75 71 |
| 69 | | 75 71 69 |
| 72 | 69, 71 | 75 72 |
| 76 | 72, 75 | 76 |
| 73 | | 76 73 |

### Why positions?

"How many days" is a **distance**, so you need the position. You get the value from it with `t[...]`. So nearly always push positions.

### Why O(n)?

Each day is pushed once and popped at most once. 2n operations. The while loop looks dangerous, but it can only take out what was put in.

## Four questions, one stack

| Looking for | Pop while the new one is |
| next **greater** | greater than the top |
| next **smaller** | smaller than the top |
| **previous** greater | after popping: who remains on top? |
| previous smaller | the same, turned around |

The last two are an important second look: when a new one sits down, the one **below** it is its previous greater one. So one pass gives you both, left and right.

?? t = 5, 4, 3, 2, 1. What does the stack look like at the end?
* All five are still in it
- Empty
- Only the 1
= Nothing warmer ever comes, so nobody is answered. All answers stay 0.

## Variations

- **In a circle:** go through the array twice, with `i % n`. In the second round only answer, nobody new sits down (or it does not matter).
- **Stock span:** "how many days in a row was it at most as high?" The previous greater one.
- **Asteroids:** they fly against each other, the smaller explodes. The stack holds those who fly right.
- **Equal values?** `<` or `<=`? "Warmer" means really warmer, so equal ones stay. Read it exactly.

## In which order to practise

1. **Next Greater Element I (496)**
2. **Daily Temperatures (739)**
3. **Online Stock Span (901)**
4. **Asteroid Collision (735)**
5. **Remove K Digits (402)**

## What to remember

"The next larger, the next smaller": think of waiting people. The new one answers all it beats, then sits down. $O(n)$ time and space. Positions on the stack, not values.
