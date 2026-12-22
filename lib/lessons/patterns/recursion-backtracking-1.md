You stand in a queue and want to know your place. You cannot see the front. So you ask the person before you: "What is **your** place?", and add 1. That one asks the next. The first says "1", and the answer travels back. Nobody saw the whole queue, and still everyone knows their place. This is recursion.

## Two questions are enough

1. **When do I know the answer without asking?** The base case. (I am the first.)
2. **If somebody gives me the answer to the smaller problem, what do I do with it?** (Plus 1.)

You do not need to follow the whole chain in your head. In fact you should not. Trust that the smaller call does its work.

> Assume it works for n - 1. Then make it work for n.

## Example: factorial

$$ n! = n \cdot (n-1)! \qquad\qquad 1! = 1 $$

The code is exactly the formula:

```cpp
long long fact(int n) {
    if (n <= 1) return 1;                 // known without asking
    return n * fact(n - 1);               // ask, then use the answer
}
void down(int n) { if (n == 0) return; cout << n << " "; down(n - 1); }
void up(int n)   { if (n == 0) return; up(n - 1); cout << n << " "; }
int main() {
    cout << fact(4) << "\n";
    down(4); cout << "\n";
    up(4); cout << "\n";
}
```
```out
24
4 3 2 1 
1 2 3 4 
```

!viz

## What happens inside

Each call waits until its question has been answered. Its variables lie on a pile, the **call stack**.

| Step | Pile (top on the right) |
| fact(4) asks | 4 |
| fact(3) asks | 4 3 |
| fact(2) asks | 4 3 2 |
| fact(1) knows: 1 | 4 3 2 1 |
| 2 × 1 = 2 | 4 3 2 |
| 3 × 2 = 6 | 4 3 |
| 4 × 6 = 24 | 4 |

Four waiting calls, so $O(n)$ **memory**, although you have not created an array. Interviewers like to ask that. With n = 1 million the pile can overflow: **stack overflow**.

## Before or after the call?

Look at `down` and `up`. The only difference is the **order** of two lines, and one prints 4 3 2 1, the other 1 2 3 4.

- Before the call: work on the way **in**.
- After the call: work on the way **back**.

With this small observation you can print a linked list backwards. And in trees the same thing is called preorder and postorder.

?? What does the program print if the base case is missing?
* It crashes with a stack overflow
- 0
- Nothing at all
= Nobody ever answers. Each call asks the next one, until the memory for the pile is used up.

## Climbing stairs

One or two steps at a time. How many ways to step n? The **last** jump came from n - 1 or from n - 2:

$$ f(n) = f(n-1) + f(n-2) $$

Now each call asks **two** others, and they ask two again. That becomes $O(2^n)$, and most of it is calculated many times. Remember this problem: the lesson on memoisation solves it with two extra lines.

## Recursion or loop?

A chain like factorial is better as a loop: no pile, no danger. Recursion becomes worth it where one call makes **several**: trees, divide and conquer, trying out.

## In which order to practise

1. **Climbing Stairs (70)**
2. **Tribonacci (1137)**
3. **Count and Say (38)**
4. **K-th Symbol in Grammar (779)**: which parent does place k have?

## What to remember

Base case, then trust in the smaller. Work before the call goes forwards, after the call backwards. Depth n costs $O(n)$ memory.
