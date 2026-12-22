A text is a chain of letters. You could think there is nothing to learn here. But one question divides the languages: can you exchange **one** link of the chain, or do you have to make a new chain?

## Fixed or changeable?

:::
#### Fixed (immutable)
Java, Python, JavaScript. Every "change" makes a **new** text. The old one stays as it is.
#### Changeable (mutable)
C++. `s[0] = 'H'` changes the text itself.
:::

```python
s = "hello"
t = s.upper()
print(s, t)
```
```out
hello HELLO
```

`s` has not changed. A common beginner mistake: writing `s.upper()` and wondering why nothing happens. The result must be **caught**: `s = s.upper()`.

## The slow loop

Put together 5 pieces with `s += piece`. Each time, a new text is made and everything so far is copied:

- 1st round: 1 letter
- 2nd round: 2
- 3rd round: 3 ...

1 + 2 + 3 + 4 + 5 = 15 copies for 5 letters. With 100,000 letters it is about 5 billion. That is O(n²).

!flow

The solution: collect the pieces and put them together **once** at the end.

```python
parts = []
for i in range(5):
    parts.append(str(i))
print("".join(parts))
```
```out
01234
```

| Language | How |
| Java | `StringBuilder sb; sb.append(x); sb.toString()` |
| Python | a list, then `"".join(list)` |
| JavaScript | an array, then `arr.join("")` |
| C++ | `s += x` is fine, the text grows in place |

> In a loop: collect first, then join.

## The favourite trap in Java

```java
public class Main {
    public static void main(String[] args) {
        String a = "hi";
        String b = "hi";
        String c = new String("hi");
        System.out.println(a == b);
        System.out.println(a == c);
        System.out.println(a.equals(c));
    }
}
```
```out
true
false
true
```

`==` asks: is it the **same object**? `equals` asks: is the **same thing written** there?

But why is `a == b` true? Java stores each fixed text in the program only once, in the **string pool**. Both variables point there. With `new` you force a new one. So `==` sometimes works by accident, and that is the dangerous part. Always `equals`.

!diagram

In Python, C++ and JavaScript you may compare texts with `==` (in JavaScript `===`).

## Tools for every day

| Task | C++ | Java | Python | JavaScript |
| Length | `s.size()` | `s.length()` | `len(s)` | `s.length` |
| Letter | `s[i]` | `s.charAt(i)` | `s[i]` | `s[i]` |
| Part from i to before j | `s.substr(i, j-i)` | `s.substring(i, j)` | `s[i:j]` | `s.slice(i, j)` |
| Split | by hand | `s.split(" ")` | `s.split()` | `s.split(" ")` |
| Turn around | `reverse(s.begin(), s.end())` | `sb.reverse()` | `s[::-1]` | `[...s].reverse().join("")` |

Careful in C++: the second number of `substr` is the **length**, not the end.

## Letters are numbers

```cpp
int main() {
    string s = "banana";
    vector<int> count(26, 0);
    for (char c : s) count[c - 'a']++;
    cout << count[0] << " " << count['n' - 'a'] << "\n";
}
```
```out
3 2
```

`c - 'a'` turns a into 0, b into 1, and so on. So 26 boxes replace a whole map. You need this trick in half of all string questions.

?? In Python: `s = "abc"`, then `s[0] = "x"`. What happens?
* An error, texts are fixed
- s is "xbc"
- s stays "abc" without an error
= You need a new text: `"x" + s[1:]`.

## Simply remember

- Java, Python, JavaScript: a text never changes.
- Collect, then join.
- Java: `equals`, never `==`.
