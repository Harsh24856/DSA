A light switch remembers whether it is on or off. A normal variable in a component does not. Each time React draws, your function runs again **from the beginning**, and all its variables are new. For things that must be remembered there is a special box: **state**.

## Why a normal variable is not enough

```text
function Counter() {
  let count = 0;
  return <button onClick={() => { count++; }}>{count}</button>;
}
```

You click, and nothing happens. For two reasons:

1. React does not know that something has changed, so it does not draw.
2. Even if it did, `count` would start at 0 again.

## With state

```tsx
import { useState } from "react";

export default function Counter() {
  const [count, setCount] = useState(0);
  return <button onClick={() => setCount(count + 1)}>Clicked {count} times</button>;
}
```

| Part | Meaning |
| `useState(0)` | give me a box, at the start there is 0 in it |
| `count` | what is in it now |
| `setCount` | put something new in it **and draw again** |

What happens on a click? `setCount(1)`. React runs `Counter` again. This time `useState` gives back 1. The new description says "Clicked 1 times". React changes this one text on the page.

!diagram

## State is a photo

Here almost everybody stumbles:

```text
setCount(count + 1);
setCount(count + 1);
setCount(count + 1);
```

You would expect plus 3. You get plus **1**. Why?

In this one drawing, `count` is a fixed number, for example 0. A **photo**. So there it says three times `setCount(0 + 1)`. Three times "make it 1".

The solution: do not say what comes out, but **how** it changes:

```text
setCount((c) => c + 1);
setCount((c) => c + 1);
setCount((c) => c + 1);
```

Now each one gets the newest value: 0 to 1, 1 to 2, 2 to 3.

!flow

> If the new value depends on the old one, give setCount a function.

And React waits until your click handler is finished and draws only **once** for all three. This is called **batching**.

## Never change it, always replace it

```text
user.name = "Ravi";
setUser(user);
```

Nothing happens! React compares: is it a new object? No, the same one. So nothing to draw. You must make a new one:

| You want | You write |
| change a field | `setUser({ ...user, name: "Ravi" })` |
| add | `setItems([...items, x])` |
| remove | `setItems(items.filter((i) => i.id !== id))` |
| change one | `setItems(items.map((i) => i.id === id ? { ...i, done: true } : i))` |

`...` means: take everything over from the old one.

?? The items are a list. You call items.push(x) and then setItems(items). What do you see?
* Nothing changes, it is the same list
- The new item appears
- React reports an error
= React only looks at whether it is another list. Use [...items, x].

## Where does the state belong?

Two components need the same data? Then the state goes to the **nearest common parent**. The parent gives the value down as a prop, and a function for changing it. This is called **lifting state up**.

And do not store what you can **calculate**. If you have `items`, you do not need a state for the number: `items.length`. Two boxes for the same truth will sooner or later contradict each other.

## Simply remember

- State survives the drawing. `set...` draws again.
- In one drawing it is a photo.
- New object, new list, never change the old one.
