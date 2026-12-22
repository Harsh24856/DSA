In a restaurant you order, and the waiter writes at once "coming" on your table, although the cook has not even started. You feel served. If something goes wrong, they come back and apologise. Many of the new things in React 19 are about exactly this: what do we show **while** something is still on its way?

## An action: "this takes a moment"

An **action** is an asynchronous function that you hand over to React. React then takes care of the "is it still running?". You have met one: `useActionState` in [[forms]]. Here are its relatives:

| Hook | Its question |
| `useActionState` | what came out, and is it still running? |
| `useFormStatus` | is **my** form being sent right now? |
| `useOptimistic` | what do we show in advance? |
| `useTransition` | the same without a form |
| `use` | is the data there yet? |

!diagram

## useOptimistic: act as if

A like. The server needs 300 ms. Nobody wants to wait so long for a heart. So we show it at once:

```tsx
import { useOptimistic, useState, startTransition } from "react";

export default function Like({ send }: { send: () => Promise<void> }) {
  const [likes, setLikes] = useState(10);
  const [shown, addOne] = useOptimistic(likes, (now: number) => now + 1);

  const click = () => startTransition(async () => {
    addOne(undefined);
    await send();
    startTransition(() => setLikes((n) => n + 1));
  });

  return <button onClick={click}>{shown} likes</button>;
}
```

1. Click. `addOne` shows 11 at once.
2. `send` is on its way.
3. It worked? `likes` becomes 11, the real one. Nobody notices a change.
4. It failed? `likes` stays 10, and the display goes back to 10 **by itself**.

!flow

The number 4 is the beautiful part. You do not have to write anything for going back. The optimistic value only lives as long as the action runs.

> Show the hope, keep the truth separate.

Only for things that almost always work and are harmless. A like yes, a bank transfer no.

## useFormStatus: the button knows it

```tsx
import { useFormStatus } from "react-dom";

export function SendButton() {
  const { pending } = useFormStatus();
  return <button disabled={pending}>{pending ? "Sending" : "Send"}</button>;
}
```

You put this button into **any** form, and it knows by itself whether the form is being sent. No prop necessary.

The trap: it must be a component of its own **inside** the form. In the component that draws the `<form>` itself it does not work, because it looks upwards for the form.

## use: read a promise

```tsx
import { Suspense, use } from "react";

function Name({ user }: { user: Promise<{ name: string }> }) {
  const { name } = use(user);
  return <h2>{name}</h2>;
}

export default function Page({ user }: { user: Promise<{ name: string }> }) {
  return (
    <Suspense fallback={<p>Loading</p>}>
      <Name user={user} />
    </Suspense>
  );
}
```

`use(user)` says: give me the content. Not there yet? Then the component **pauses**, and the nearest `<Suspense>` shows its replacement. When it is there, it goes on.

If it fails, the nearest error boundary takes over. So the component itself only describes the good case.

Two rules:

- The promise must come from **outside**. If you create it while drawing, there is a new one at each drawing, and it loads for ever.
- `use` may stand in an `if`. No other hook may do that ([[hooks]]).

## Small things

- `ref` is now a normal prop, `forwardRef` is no longer needed.
- `<ThemeContext value={...}>` is enough, without `.Provider`.
- `useDeferredValue(text, "")`: a copy that may lag behind, for slow lists behind a fast search field.
- `useId()`: a unique id that is the same on the server and in the browser.

?? The server refuses the like. What must you do so that the 11 becomes a 10 again?
* Nothing, it goes back by itself
- Call setLikes(10)
- Reload the page
= After the action, useOptimistic shows the real value again, and that one never changed.

## Simply remember

- Action: React watches whether it is still running.
- useOptimistic: show at once, goes back by itself.
- use: read a promise, Suspense shows the waiting.
