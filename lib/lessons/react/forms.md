Who is right: what stands in the input field, or what stands in your state? If there are two truths, there will be a quarrel. React's answer: the **state** is right. The field only shows it. This is called a **controlled** input.

## The circle

```tsx
import { useState } from "react";

export default function NameForm() {
  const [name, setName] = useState("");
  const tooShort = name.length > 0 && name.length < 3;
  return (
    <form onSubmit={(e) => { e.preventDefault(); alert(`Hello ${name}`); }}>
      <label>
        Name
        <input value={name} onChange={(e) => setName(e.target.value)} />
      </label>
      {tooShort && <p>At least 3 letters</p>}
      <button disabled={name.length < 3}>Send</button>
    </form>
  );
}
```

What happens when you type an A?

1. The browser reports: `onChange`.
2. You call `setName("A")`.
3. React draws again.
4. The field gets `value="A"`.

!flow

This looks roundabout. But now you have the text at **every** moment. You can check it, count it, block the button, turn everything into capital letters.

> value from the state, onChange into the state. Always both.

If you only write `value` without `onChange`, the field is frozen. You type and nothing happens.

`e.preventDefault()` stops the browser from loading the whole page anew, as it has done with forms since 1995.

## Controlled or not?

:::
#### Controlled
The state holds the text. For live checking, for fields that depend on each other.
#### Uncontrolled
The browser holds the text. You fetch it at the end. Less code, for simple forms.
:::

For the uncontrolled one you give a `name` and a `defaultValue`, and read everything with `FormData` when sending.

!diagram

## React 19: the form with an action

Every form needs the same: is it being sent right now? Was there an error? You used to need three states for that. Now one hook:

```tsx
import { useActionState } from "react";

async function save(_previous: string, form: FormData): Promise<string> {
  const email = String(form.get("email"));
  if (!email.includes("@")) return "This is not an email address";
  await new Promise((done) => setTimeout(done, 500));
  return `Saved ${email}`;
}

export default function Newsletter() {
  const [message, formAction, sending] = useActionState(save, "");
  return (
    <form action={formAction}>
      <label>Email <input name="email" /></label>
      <button disabled={sending}>{sending ? "Sending" : "Subscribe"}</button>
      <p role="status">{message}</p>
    </form>
  );
}
```

| Part | Meaning |
| `save` | what happens when sending. Gets all fields as `FormData` |
| `message` | what `save` returned last |
| `formAction` | goes into `action` of the form |
| `sending` | true as long as it runs |

No `preventDefault`, no state for each field, no `setLoading(true)` that you forget to set back.

?? A field has value={name} but no onChange. What happens when typing?
* Nothing, the text cannot be changed
- It works normally
- The state changes by itself
= The state says what is there, and nobody changes the state.

## Good manners in forms

- Every field gets a `<label>`. Not only a grey text in the field.
- The error next to the field, in plain words.
- Check in the browser for comfort, on the **server** for safety. Everybody can bypass the browser.

## Simply remember

- Controlled: value and onChange belong together.
- Simple forms: FormData and an action.
- useActionState: result, action, is it running?
