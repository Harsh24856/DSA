Turn `"   -42abc"` into the number -42. No clever algorithm, no trick. And still half of the people fail, because they forget a case. These questions test something else: can you read **carefully**, and turn rules into code one after another?

## First collect the cases, then write

For "string to number":

1. Spaces in front: skip.
2. Perhaps one sign, plus or minus.
3. Digits, as long as they come.
4. Something else: stop.
5. No digit at all: 0.
6. Too large: the largest possible value.

Each rule becomes one line, in this order. That is the entire method.

!viz

### From letters to a number

You have 4 and read a 2. 4 × 10 + 2 = 42. So for each digit:

$$ x = 10x + d $$

And `c - '0'` makes the digit 7 out of the character '7'.

```cpp
int toInt(const string& s) {
    size_t i = 0;
    while (i < s.size() && s[i] == ' ') i++;                       // 1
    int sign = 1;
    if (i < s.size() && (s[i] == '-' || s[i] == '+')) sign = s[i++] == '-' ? -1 : 1;   // 2
    long long x = 0;
    while (i < s.size() && isdigit((unsigned char)s[i])) {         // 3 and 4
        x = x * 10 + (s[i++] - '0');
        if (x > INT_MAX) return sign == 1 ? INT_MAX : INT_MIN;     // 6
    }
    return (int)(sign * x);
}
int main() {
    for (string s : {"   -42abc", "+7", "abc", "+-3", "99999999999", ""}) cout << toInt(s) << " ";
    cout << "\n";
}
```
```out
-42 7 0 0 2147483647 0 
```

### The check for overflow

It stands **inside** the loop. If you check at the end, even the `long long` can overflow with 30 digits. After each digit x is at most ten times the largest int, and that still fits.

If they forbid `long long`: ask **before** multiplying whether x is already larger than INT_MAX / 10.

## The pointer habit

You see `i < s.size()` four times. Before each `s[i]`. It is boring, and it is right. An empty string, only spaces, only a minus: all three would otherwise crash.

## Numbers as strings: multiply and add

Adding long numbers is like in school: from behind, with a carry. The loop:

```text
while (i >= 0 || j >= 0 || carry)
```

You know it from the linked list. And for multiplying: digit i times digit j lands at the places i + j and i + j + 1.

## Small rules, big effect

- **Roman:** a smaller one before a larger one is subtracted. IV = 4. So compare each letter with the next.
- **Versions:** `1.0` and `1` are equal. Missing parts are 0. And compare as numbers: 10 is more than 9, but as a string "10" comes before "9".
- **Paths** with `..`: that is a stack.
- **Longest common prefix:** compare all at position 0, then at position 1. Stop at the first difference.

?? Compare the versions "1.10" and "1.9". Which is higher?
* 1.10
- 1.9
- Equal
= Each part is a number: 10 is more than 9. Comparing as text would give the wrong answer.

## What to do in the interview

Before you write, ask for **examples** of difficult inputs: empty? spaces in the middle? signs? leading zeros? Write them as a list. After the code, go through this list aloud. That is exactly what they want to see with this kind of question.

## In which order to practise

1. **Length of Last Word (58)**
2. **Longest Common Prefix (14)**
3. **Roman to Integer (13)**
4. **String to Integer (8)**
5. **Compare Version Numbers (165)**
6. **Multiply Strings (43)**

## What to remember

One pointer, one rule per step, check the end before each read. $x = 10x + d$. The overflow check is in the loop. Collect the cases first.
