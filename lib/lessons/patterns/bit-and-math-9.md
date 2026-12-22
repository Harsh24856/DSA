Turn 1234 around: 4321. With a string it is one line. "Without a string," says the interviewer. Then you must take a number apart digit by digit. You need only two moves, and with them you can solve a whole family of questions.

## Two moves

$$ \text{last digit} = n \bmod 10 \qquad\qquad \text{the rest} = n / 10 $$

1234 mod 10 = 4, and 1234 / 10 = 123 in whole numbers. Again: 3 and 12. Until 0.

And building up: `r = r * 10 + digit`. It moves everything one place to the left and puts the new one behind it.

!viz

| n | Digit | r |
| 1234 | 4 | 4 |
| 123 | 3 | 43 |
| 12 | 2 | 432 |
| 1 | 1 | 4321 |

It is a stack: the last digit comes out first.

```cpp
int reverseInt(int x) {
    int r = 0;
    while (x) {
        int d = x % 10;                                   // in C++ also negative
        if (r > INT_MAX / 10 || r < INT_MIN / 10) return 0;   // the next step would overflow
        r = r * 10 + d;
        x /= 10;
    }
    return r;
}
string columnTitle(int n) {
    string s;
    while (n) { n--; s += char('A' + n % 26); n /= 26; }
    reverse(s.begin(), s.end());
    return s;
}
string addStrings(const string& a, const string& b) {
    string s;
    int i = (int)a.size() - 1, j = (int)b.size() - 1, carry = 0;
    while (i >= 0 || j >= 0 || carry) {
        int v = carry + (i >= 0 ? a[i--] - '0' : 0) + (j >= 0 ? b[j--] - '0' : 0);
        s += char('0' + v % 10); carry = v / 10;
    }
    reverse(s.begin(), s.end());
    return s;
}
int main() {
    cout << reverseInt(1234) << " " << reverseInt(-120) << " " << reverseInt(1534236469) << "\n";
    cout << columnTitle(1) << " " << columnTitle(26) << " " << columnTitle(27) << " " << columnTitle(701) << "\n";
    cout << addStrings("999", "1") << "\n";
}
```
```out
4321 -21 0
A Z AA ZY
1000
```

### The overflow

1534236469 turned around is more than an int can hold. Ask **before** multiplying: is r already larger than INT_MAX / 10? If you ask afterwards, it has already happened, and in C++ this is undefined.

(What about r exactly equal to INT_MAX / 10? The last digit would have to be more than 7. But then x would have begun with 8 or 9 and ten digits: no int is that large. So the check is enough.)

## Other bases

"Write 100 in base 7": the same moves with 7 in place of 10. And 62 for short links, 16 for colours. mod gives the digit, divide gives the rest.

### Excel columns, the strange case

A = 1, Z = 26, AA = 27. It looks like base 26. But in base 26 the digits go from **0** to 25, and here from **1** to 26. There is no zero!

So: subtract 1 first, then the digit is right. 26 - 1 = 25: `Z`. And 25 / 26 = 0: finished. Without the minus 1, 26 mod 26 would be 0, and the Z would come out as an A or @.

The other direction is easy: `r = r * 26 + (c - 'A' + 1)`.

## Negative numbers: ask your language

| | C++, Java | Python |
| -7 % 10 | -7 | 3 |
| -7 / 10 | 0 | -1 |

In C++ reversing negative numbers works by itself. In Python not. Say it, and work with the absolute value.

?? What do you get with n % 10 and n / 10 for n = 7?
* 7 and 0
- 0 and 7
- 7 and 1
= The last digit of 7 is 7 and nothing is left, so the loop stops.

## In which order to practise

1. **Palindrome Number (9)**: turn around only half
2. **Reverse Integer (7)**
3. **Excel Column Number (171)**
4. **Excel Column Title (168)**
5. **Add Strings (415)**

## What to remember

mod takes the last digit, divide the rest, `r * 10 + d` builds. Check for overflow before multiplying. Counting from 1? Then first minus 1. $O(\text{number of digits})$.
