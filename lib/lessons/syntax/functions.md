A coffee machine: you put in beans and water, press a button, and get coffee. You do not need to know what happens inside, and you can press the button a thousand times. A **function** is such a machine. Input, work, output.

## The simplest one

```python
def area(width, height=1):
    return width * height

print(area(3, 4))
print(area(5))
print(area(height=2, width=6))
```
```out
12
5
12
```

- `width`, `height`: the **parameters**, the slots of the machine.
- `height=1`: a **default**, if nothing is put in.
- `return`: the output. After it, the function is over.

C++ and JavaScript have defaults too. Java does not. There you write two functions with the same name.

### Trap: the shared default in Python

```python
def add(x, box=[]):
    box.append(x)
    return box

print(add(1))
print(add(2))
```
```out
[1]
[1, 2]
```

The 1 is still in there! The list is created only **once**, when the function is defined. So write `box=None` and then `if box is None: box = []`.

## What happens during a call?

Each call puts a sheet of paper on a pile: its own variables and the place to return to. When it is done, the top sheet is taken away. This pile is the **call stack**.

!flow

If a function calls itself without end, the pile gets too high: **stack overflow**.

## Is the original changed?

This is asked in every interview. You give a function a variable. If it changes it, do you see it outside?

```cpp
void byValue(int x) { x = 99; }
void byReference(int& x) { x = 99; }

int main() {
    int a = 1, b = 1;
    byValue(a);
    byReference(b);
    cout << a << " " << b << "\n";
}
```
```out
1 99
```

- **By value**: the function gets a photocopy. It can scribble on it as it likes.
- **By reference** (`&`): it gets the original.

And Java, Python, JavaScript? They hand over a **copy of the address**:

```python
def change(items):
    items.append(3)
    items = [0]

a = [1, 2]
change(a)
print(a)
```
```out
[1, 2, 3]
```

`append` goes to the address and changes the list there: visible outside. `items = [0]` only writes a new address on its own slip of paper: not visible outside.

> You can change the furniture in the flat, but you cannot give the owner another flat.

## Functions as values

You can put a function into a variable or hand it to another function. For that there is a short form without a name, the **lambda**:

| Language | Doubling |
| C++ | `[](int x) { return x * 2; }` |
| Java | `x -> x * 2` |
| Python | `lambda x: x * 2` |
| JavaScript | `x => x * 2` |

## The closure: a function with a rucksack

```js
function makeCounter() {
  let n = 0;
  return () => ++n;
}
const a = makeCounter();
const b = makeCounter();
console.log(a(), a(), a(), b());
```
```out
1 2 3 1
```

`makeCounter` has long finished. But the inner function still remembers `n`. It has packed it into its rucksack. And `b` has its own rucksack, so it begins with 1.

What is that good for? Private data without a class, event handlers, "remember this for later".

!diagram

?? In Java you pass a list to a method that calls `list.clear()`. Is your list empty afterwards?
* Yes, both know the same list
- No, Java copies everything
- Only if the list is static
= The address was copied, not the list.

## Simply remember

- By value: copy. Reference: original. Java and Python: copy of the address.
- A closure remembers the variables around it.
- In Python never a list as a default.
