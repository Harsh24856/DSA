A component calculates a picture. But sometimes something must happen **outside** the picture: fetch data, start a timer, change the title of the tab. That does not belong in the calculating. For this there is `useEffect`: "when you have finished drawing, then please do this as well".

## The basic form

```tsx
import { useEffect, useState } from "react";

export default function Clock() {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, []);
  return <p>{seconds} seconds</p>;
}
```

It has three parts:

| Part | Question |
| the function | **what** should happen? |
| `return () => ...` | how do I **tidy up**? |
| `[]` at the end | **when** again? |

Whoever switches on the light, switches it off again. If the clearing up were missing, the timer would go on running after the component has long gone.

## The list at the end

- `[]`: only once, after the first drawing.
- `[userId]`: again whenever userId has changed.
- nothing at all: after **every** drawing. Almost always a mistake.

Rule: everything from the component that you use inside belongs in the list. Do not cheat. If you leave something out, the effect works with an old value.

### In which order?

If `userId` changes from 1 to 2:

1. React draws with 2.
2. Tidy up from the **old** effect (1).
3. Start the new effect (2).

!flow

!diagram

## Fetching data

```tsx
import { useEffect, useState } from "react";

export default function User({ id }: { id: number }) {
  const [name, setName] = useState<string | null>(null);
  useEffect(() => {
    let old = false;
    fetch(`/api/users/${id}`)
      .then((r) => r.json())
      .then((u: { name: string }) => { if (!old) setName(u.name); });
    return () => { old = true; };
  }, [id]);
  return <p>{name ?? "Loading"}</p>;
}
```

What is `old` for? You click on user 1 and quickly on user 2. Both requests are on the way. The answer for 2 comes first, then the slow one for 1. Without `old`, the page would show **user 1**, although 2 was chosen!

With `old`: when switching to 2, the effect of 1 is tidied up, `old` becomes true, and its late answer is ignored. This is called a **race**, and interviewers like to ask about it.

In real projects you rather take a library (TanStack Query) or your framework. They also do caching and errors.

## Why does it run twice?

In development, React's Strict Mode starts every effect, tidies up, and starts it again. On purpose! This way you notice at once if the tidying up is missing. In the finished app it runs once.

> If running twice breaks something, the clean-up is missing.

## You often do not need it

| You want | Not with an effect, but |
| calculate something from state | simply calculate it while drawing |
| react to a click | in the click handler |
| reset when another user comes | `key={userId}` |

Ask: is there something **outside** of React? Network, timer, browser? If not, it is no job for an effect.

?? You have firstName and lastName as state. Where does fullName come from?
* const fullName = firstName + " " + lastName, while drawing
- from an effect that sets a third state
- from a ref
= The effect would draw twice, and for a moment the old name would be there.

## Simply remember

- What, tidy up, when.
- Everything that is used belongs in the list.
- Old answers must be ignored.
- Only for things outside of React.
