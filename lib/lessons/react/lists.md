A teacher calls the class. "You at the front, third from the left!" It works, until somebody changes seats. With **names** it always works. In React every element of a list needs such a name, and it is called **key**.

## From data to rows

```tsx
type Todo = { id: number; text: string; done: boolean };

export default function Todos({ todos }: { todos: Todo[] }) {
  if (todos.length === 0) return <p>Nothing to do.</p>;
  return (
    <ul>
      {todos.map((t) => (
        <li key={t.id}>{t.done ? <s>{t.text}</s> : t.text}</li>
      ))}
    </ul>
  );
}
```

`map` makes a row out of each todo. In the curly brackets there can be a whole list of elements, and React shows them one after the other.

And do not forget the empty case. An empty page looks like a mistake.

## What is the key for?

After each change React compares the old list with the new one. Old: A, B, C. New: B, C. What happened?

:::
#### Without names
Place 1 was A, now it is B: change the text. Place 2 was B, now C: change. Place 3 is gone: delete. **Three** changes.
#### With names
A is missing: delete. B and C are the same as before. **One** change.
:::

!flow

## Why the number of the place is a bad key

`todos.map((t, i) => <li key={i}>...)` looks practical and makes the warning go away. But the place is no name.

Imagine each row has an input field. In the first (A) you have typed "hello". Now you delete A.

1. Before: key 0 is A, key 1 is B.
2. After: key 0 is B.
3. React thinks: key 0 is still there, only its text has changed. So it keeps the row, **with "hello" in the field**.

Now your "hello" stands next to B. A really nasty bug, because it only shows up when deleting or sorting.

!diagram

> The key says **who** it is, not where it stands.

Good keys come from the data: an id from the database. Not `Math.random()`: then everybody has a new name with each drawing, and React throws everything away and builds it again.

The place is only all right if the list is never sorted, never filtered, and nothing is inserted.

### Two details

- The key belongs on the **outermost** element in the map, not further inside.
- The component itself does not see its key. If it needs the id, give it in a second time as a prop.

## Filter without a second state

You have a list and a search field. Many people store the filtered list in a state as well. Then you must always keep both the same, and you will forget it once.

```tsx
import { useState } from "react";

export default function Search({ names }: { names: string[] }) {
  const [text, setText] = useState("");
  const shown = names.filter((n) => n.toLowerCase().includes(text.toLowerCase()));
  return (
    <>
      <input value={text} onChange={(e) => setText(e.target.value)} aria-label="Search" />
      <ul>{shown.map((n) => <li key={n}>{n}</li>)}</ul>
    </>
  );
}
```

Only `text` is state. `shown` is calculated at each drawing. It can never be wrong.

?? A chat puts new messages at the top. Key is the index. What happens?
* Every message gets a new key, and state in rows moves to the wrong message
- Nothing, index is fine
- The messages are shown twice
= Yesterday's key 0 is now key 1. All names have moved by one.

## A trick with the key

If you **change** the key on purpose, React throws the component away and builds a new one. Practical for resetting a form: `<Form key={userId} />`. Other user, fresh form.

## Simply remember

- key = name, from the data.
- The index moves the wrong things when deleting and sorting.
- Do not store what you can filter.
