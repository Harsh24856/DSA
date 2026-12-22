You lift a heavy box, and your back says "ouch". This is not nice, but useful: you stop before something breaks. An **exception** is the "ouch" of a program.

## Try, catch, finally

```python
def read_age(text):
    try:
        age = int(text)
        print("ok")
        return age
    except ValueError:
        print("not a number")
        return -1
    finally:
        print("done")


print(read_age("20"))
print(read_age("abc"))
```
```out
ok
done
20
not a number
done
-1
```

1. `try`: try this.
2. `except` (elsewhere `catch`): if **this** mistake happens, do that.
3. `finally`: in any case, even after `return`.

!flow

## In each language

| | Try | Catch | Always | Throw |
| C++ | `try` | `catch (const exception& e)` | destructors | `throw` |
| Java | `try` | `catch (IOException e)` | `finally` | `throw new` |
| Python | `try` | `except ValueError as e` | `finally` | `raise` |
| JavaScript | `try` | `catch (e)` | `finally` | `throw new Error()` |

!diagram

C++ has no `finally`. It does not need one: what is cleaned up by a destructor is always cleaned up (RAII).

## Closing for sure

Files and connections must be closed, whatever happens. Instead of writing `finally` every time, there is a short form:

- Python: `with open("a.txt") as f:`
- Java: `try (var f = new FileReader("a.txt")) { ... }`
- C++: the object closes itself at the `}`.

> Never close by hand what the language can close for you.

## Catch precisely

```text
try:
    pay(order)
except:
    pass
```

This is the worst thing you can write. `except:` catches **everything**, even a typing mistake. And `pass` says nothing about it. The customer has not paid, and nobody knows.

- Catch only the kind you can **repair**.
- Otherwise let it go up.
- At the very top, one place that writes everything to a log.

## Java forces you

```text
String read() throws IOException { ... }
```

For things that can happen without your fault (file missing), Java demands: catch it or write `throws`. These are **checked** exceptions. No other of our languages has this.

## The special case: waiting

In JavaScript a promise can fail later. If nobody catches it, a normal `try` around it does not help, unless you write `await`:

```js
const fail = () => Promise.reject(new Error("no network"));

async function main() {
  try {
    await fail();
  } catch (e) {
    console.log("caught:", e.message);
  }
}
main();
```
```out
caught: no network
```

Without `await` the `try` would already be over before the mistake happens. Node ends the whole program at an uncaught promise error.

## Errors as values

Some prefer not to throw at all, but to return the error like a normal result:

```ts
type Result = { ok: true; value: number } | { ok: false; error: string };

function parse(text: string): Result {
  const n = Number(text);
  return Number.isNaN(n) ? { ok: false, error: "not a number" } : { ok: true, value: n };
}

const r = parse("abc");
console.log(r.ok ? r.value : r.error);
```
```out
not a number
```

The advantage: TypeScript does not let you at the `value` before you have checked `ok`. You cannot forget the mistake. Rust does it this way everywhere.

When what? Something **expected** (user types nonsense): a value. Something **unexpected** (database gone): throw.

?? In Python: `return 1` is in try, and `print("x")` in finally. Is x printed?
* Yes, before the function really returns
- No, return ends everything
- Only if there was an error
= finally always runs, that is its only job.

## Simply remember

- Catch precisely, never empty.
- finally, with, RAII: clean up for sure.
- With promises, do not forget `await`.
