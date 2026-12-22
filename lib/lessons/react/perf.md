Somebody asks you: "What is 17 × 24?" You calculate: 408. Five seconds later the same question. Do you calculate again? No, you remember. React does calculate again, at every drawing. Mostly this does not matter, because it is fast. This lesson is about the cases where it does.

## When does a component draw again?

For three reasons only:

1. Its own state has changed.
2. Its **parent** draws again.
3. A context that it reads has changed.

Number 2 surprises many: the child is called even if its props are **exactly the same**.

Is this bad? Usually not. "Draw" only means: call the function and compare. The real page is only touched where something is different.

!diagram

## Remembering: three tools

| Tool | Remembers | For |
| `memo(Component)` | the whole picture | skip if the props are the same |
| `useMemo(() => ..., [a])` | a **result** | expensive calculating |
| `useCallback(fn, [a])` | a **function** | so that memo works |

```tsx
import { memo, useCallback, useMemo, useState } from "react";

const Row = memo(function Row({ name, onPick }: { name: string; onPick: (n: string) => void }) {
  return <li><button onClick={() => onPick(name)}>{name}</button></li>;
});

export default function List({ names }: { names: string[] }) {
  const [picked, setPicked] = useState("");
  const sorted = useMemo(() => [...names].sort(), [names]);
  const pick = useCallback((n: string) => setPicked(n), []);
  return (
    <>
      <p>Picked: {picked}</p>
      <ul>{sorted.map((n) => <Row key={n} name={n} onPick={pick} />)}</ul>
    </>
  );
}
```

### Why is memo alone not enough?

`memo` compares the props with `===`. A text is equal to the same text. But a function that you write in the component is **new** at each drawing:

```js
const make = () => () => {};
console.log("a" === "a", make() === make(), {} === {});
```
```out
true false false
```

Without `useCallback`, `onPick` would be different every time, and `memo` would never be able to skip. Two keys that look the same are still two keys.

!lab

> memo without stable props is useless.

## But please not everywhere

Remembering also costs: memory, comparing, and code that is harder to read. The order:

1. **Measure** with the React Profiler. What is really slow?
2. **Move the state down.** If only the search field needs the text, the state belongs in the search field. Then the rest does not draw at all. This costs nothing.
3. **Then** memo and useMemo at the slow place.

By the way: the **React Compiler** puts in this remembering by itself. With it you write almost none of these by hand.

## A list with 10,000 rows

Here no remembering helps. 10,000 elements on a page are slow in themselves. But on the screen there is only room for 20. So draw only these 20, plus a few above and below. This is called **virtualizing**, and there are ready-made libraries for it (TanStack Virtual).

## The ref: remember without drawing

```tsx
import { useRef } from "react";

export default function Search() {
  const field = useRef<HTMLInputElement>(null);
  return (
    <>
      <input ref={field} aria-label="Search" />
      <button onClick={() => field.current?.focus()}>Go to the field</button>
    </>
  );
}
```

| | State | Ref |
| Survives the drawing | yes | yes |
| Change draws again | **yes** | **no** |
| For | what you see | what you do not see: an element, the id of a timer |

A ref is a sheet of paper in the drawer. You can write on it as often as you like, and nobody looks at it. If the user is to see it, it must be state.

?? A child in memo gets style={{ color: "red" }}. Does memo help?
* No, the object is new every time
- Yes, the content is the same
- Only with useState
= {} === {} is false. Put the object outside of the component or use useMemo.

## Simply remember

- The parent draws, so the child draws.
- memo needs stable props.
- First measure, then move the state down, then remember.
- Ref: remembers without drawing.
