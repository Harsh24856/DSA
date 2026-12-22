An editor gets the new version of a book. Do they print the whole book anew? No. They put the old and the new version side by side, mark the differences, and change only these three pages. React works in exactly this way with your page.

## Three phases

1. **Trigger**: somebody called a `set...`.
2. **Render**: React calls your components and gets a new description (a tree of objects). Nothing on the page changes yet.
3. **Commit**: the differences are written into the real page, all at once.

!flow

> Rendering is calculating. Only commit touches the page.

That is why your component must be **pure**: only calculate, change nothing outside. React may call it twice, or stop in the middle and throw the result away.

## Finding the differences

Comparing two trees exactly is horribly expensive. With 1,000 nodes about a billion steps. React takes two shortcuts, and this is called **reconciliation**:

- **Another kind? Then all new.** If a `<div>` becomes a `<section>`, React does not look inside at all. It throws everything below it away and builds it anew, including its state.
- **In lists the key counts** ([[lists]]).

So the comparison needs only one pass: 1,000 nodes, 1,000 steps.

A trap follows from the first point:

```text
function Page() {
  function Field() { return <input />; }   // new function at each drawing!
  return <Field />;
}
```

At every drawing `Field` is **another** function, so another kind. React throws the input away and builds a new one. While typing you lose the cursor after each letter. So never define components inside of components.

!diagram

## Is the "virtual DOM" the reason why React is fast?

A popular interview question, and the answer is: no. Changing directly the one right place is always faster than first calculating and comparing.

The benefit is a different one: you simply describe how it should look, and it is **still** fast enough. Without it you would have to remember yourself which places change when.

## Batching: drawing once

```text
setName("Asha");
setAge(20);
setCity("Pune");
```

Three changes, **one** drawing. React waits until your function is finished. Like a waiter who first takes all orders at the table and then goes to the kitchen once.

Since React 18 this also works after an `await` and in timers.

## Fiber: can be interrupted

You type in a search field, and below it 5,000 results are to be drawn. This takes 200 ms. Before, everything was frozen for that long, and your letters came late.

**Fiber** cuts the work into small pieces. After each piece React looks: is there something more urgent? A key press! Then the list waits, first the letter is drawn, then it goes on.

You only have to say what is **not** urgent:

```tsx
import { useState, useTransition } from "react";

export default function Search({ find }: { find: (t: string) => string[] }) {
  const [text, setText] = useState("");
  const [hits, setHits] = useState<string[]>([]);
  const [busy, startTransition] = useTransition();
  return (
    <>
      <input
        aria-label="Search"
        value={text}
        onChange={(e) => {
          const t = e.target.value;
          setText(t);
          startTransition(() => setHits(find(t)));
        }}
      />
      {busy && <p>Searching</p>}
      <ul>{hits.map((h) => <li key={h}>{h}</li>)}</ul>
    </>
  );
}
```

- `setText`: urgent, at once.
- `startTransition(...)`: may wait, and may even be thrown away if you type on.

`useDeferredValue` is the same idea if you only get the value and do not set it yourself.

?? A component is called ten times, but its result is always the same. How often does the page change?
* Not at all
- Ten times
- Once
= Rendering is only calculating. Without a difference there is nothing to commit.

## Simply remember

- Trigger, render, commit.
- Another kind: thrown away and built anew.
- Several sets, one drawing.
- Fiber: the urgent first.
