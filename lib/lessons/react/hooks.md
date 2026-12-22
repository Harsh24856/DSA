In three components you write the same thing: a state for on and off, and a function that switches. After the third time you want to take it out. For values and calculations you would write a function. For something with **state** too, only its name begins with `use`. This is a **custom hook**.

## The first one of your own

```tsx
import { useCallback, useState } from "react";

function useToggle(start = false) {
  const [on, setOn] = useState(start);
  const toggle = useCallback(() => setOn((x) => !x), []);
  return [on, toggle] as const;
}

export default function Settings() {
  const [dark, toggleDark] = useToggle();
  const [sound, toggleSound] = useToggle(true);
  return (
    <>
      <button onClick={toggleDark}>Dark: {dark ? "on" : "off"}</button>
      <button onClick={toggleSound}>Sound: {sound ? "on" : "off"}</button>
    </>
  );
}
```

`useToggle` is nothing new. It is a normal function that uses hooks. No magic.

### The most important misunderstanding

Do `dark` and `sound` share the same state? **No.** Every call gets its own box. The hook shares the **recipe**, not the cake.

!flow

If you really want to share the same state, you need a common parent or a context ([[context]]).

> A hook shares logic, not state.

## The two rules

1. Only at the **top** of the component. Not in `if`, not in loops, not after an early `return`.
2. Only in components or in other hooks.

Why so strict? Because React does not know the **names** of your states. It only counts: "the first useState, the second, the third".

!diagram

Imagine lockers without labels. You only remember: first locker wallet, second keys, third phone. One day you leave out the first one. Now you find the wallet where you expect the keys.

```text
if (loggedIn) {
  const [name, setName] = useState("");   // sometimes there, sometimes not
}
const [age, setAge] = useState(0);        // first or second locker?
```

The right way: the hook always at the top, the condition **afterwards** or inside:

```text
const [name, setName] = useState("");
const [age, setAge] = useState(0);
if (!loggedIn) return <Login />;
```

The only exception is `use` from React 19.

## A useful one: wait until somebody has finished typing

With every key a request to the server? Better wait until there has been silence for 300 ms:

```tsx
import { useEffect, useState } from "react";

export function useDebounced<T>(value: T, ms = 300): T {
  const [late, setLate] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setLate(value), ms);
    return () => clearTimeout(id);
  }, [value, ms]);
  return late;
}
```

1. You type "a". An alarm clock is set to 300 ms.
2. After 100 ms you type "ab". The tidying up stops the old alarm clock, a new one is set.
3. You stop. After 300 ms it rings, and `late` becomes "ab".

Used like this: `const search = useDebounced(text)`. One line, and the component stays readable. That is what good hooks do: they hide **how** and leave **what**.

?? Two components both call useToggle(). One switches. What happens with the other one?
* Nothing, it has its own state
- It switches too
- An error, a hook may be used only once
= Same recipe, two cakes.

## Hook or normal function?

Does it use `useState`, `useEffect` or another hook? Then it is a hook, with `use` in front. If it only calculates (`formatPrice(5)`), it is a normal function. Do not call it `useFormatPrice`, otherwise the strict rules hold for it for no reason.

## Simply remember

- A hook is a function that uses hooks.
- Every call has its own state.
- Always at the top: React counts the order.
