Grandmother wants to give her grandchild a letter. She gives it to the mother, who gives it to the father, who gives it to the child. The mother and the father do not need the letter at all, they only pass it on. In React this is called **prop drilling**. It would be easier with a notice board in the hallway: whoever needs it, reads it. The notice board is the **context**.

## Three steps

```tsx
import { createContext, useContext, useState } from "react";

const ThemeContext = createContext("light");

function Button() {
  const theme = useContext(ThemeContext);
  return <button className={theme}>I am {theme}</button>;
}

function Toolbar() {
  return <div><Button /></div>;
}

export default function App() {
  const [theme, setTheme] = useState("dark");
  return (
    <ThemeContext value={theme}>
      <Toolbar />
      <button onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>Switch</button>
    </ThemeContext>
  );
}
```

1. **Hang up the board**: `createContext("light")`. The "light" counts only if nobody writes anything on it.
2. **Write on it**: `<ThemeContext value={theme}>`. Holds for everything inside.
3. **Read it**: `useContext(ThemeContext)`, no matter how deep.

`Toolbar` knows nothing about the theme. That is the profit.

!flow

If there are several boards one inside the other, the **nearest** one above counts.

!diagram

## What does it cost?

If the value changes, **every** component that reads it draws again. For a theme, no problem: it changes once a day. For the position of the mouse: a catastrophe.

> Context is for things that many need and that rarely change: theme, language, logged-in user.

Two tricks if it gets too much:

- Divide it: one context for the user, one for the theme. Not one large one for everything.
- If the value is an object, `value={{ user, logout }}`, it is **new** at each drawing. So everybody draws. Keep it stable with `useMemo`.

And before you take a context: perhaps it is enough to hand a finished component down as `children`. Then nobody in between has to know anything.

## The reducer: one place for all changes

A shopping basket: add, remove, empty, change the number. With `setItems` in ten places, soon nobody knows who changes what.

A **reducer** is a single function: old state and wish in, new state out.

```tsx
import { useReducer } from "react";

type Action = { type: "add"; name: string } | { type: "clear" };

function basket(items: string[], action: Action): string[] {
  switch (action.type) {
    case "add": return [...items, action.name];
    case "clear": return [];
  }
}

export default function Shop() {
  const [items, dispatch] = useReducer(basket, []);
  return (
    <>
      <button onClick={() => dispatch({ type: "add", name: "pen" })}>Pen</button>
      <button onClick={() => dispatch({ type: "clear" })}>Empty</button>
      <p>{items.length} in the basket</p>
    </>
  );
}
```

It is like at a counter: you do not go into the store room yourself. You hand in a slip, "add, pen" (`dispatch`), and the person behind the counter does it.

Advantages:

- All rules stand in one place.
- The function is **pure**: same input, same result. So you can test it without React.

The reducer must not fetch anything, not change the old list and not roll dice. Only calculate.

## Both together

State with `useReducer`, handed out with a context: that is a small store that is enough for many apps.

When do you need more, Redux or Zustand? If much changes **often** and each component needs only a small part of it. These libraries let a component listen to its part only. Data from the server belongs in neither of them, for that there is TanStack Query.

?? The mouse position is in a context that 200 components read. What happens?
* All 200 draw again with every movement
- Only the top one draws
- Nothing, context is free
= Whoever reads the board is called with every change.

## Simply remember

- Context: a notice board instead of passing on.
- For rare changes.
- Reducer: old state plus wish gives new state, in one place.
