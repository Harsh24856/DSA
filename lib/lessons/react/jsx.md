Lego. From a few kinds of bricks you build a wall, from walls a house. In React a brick is called a **component**, and your page is a house of such bricks: a Header, a List, in it twenty Items. Each brick you build once and use as often as you like.

## A component is a function

```tsx
type Props = { name: string; marks: number };

function Student({ name, marks }: Props) {
  return (
    <li className="student">
      <b>{name}</b> has {marks} marks
    </li>
  );
}

export default function App() {
  return (
    <ul>
      <Student name="Asha" marks={92} />
      <Student name="Ravi" marks={85} />
    </ul>
  );
}
```

| Part | Meaning |
| `function Student` | the brick. The **capital letter** is a must |
| `{ name, marks }` | the **props**: what is given in from outside |
| `<li>...</li>` | the **JSX**: what it shall look like |
| `{marks}` | in curly brackets stands normal JavaScript |
| `<Student name="Asha" />` | use the brick, with these values |

Function in, picture out. Same props, same picture. That is the most important idea in React:

> UI = f(data)

You do not say "now write 93 into the third line". You say "with this data it looks like this", and React changes what has to be changed.

!diagram

## What is JSX?

It looks like HTML in JavaScript, but it is neither. Before it runs, it is translated into function calls:

```text
<b className="x">Hi</b>      becomes      jsx("b", { className: "x", children: "Hi" })
```

The result is a simple object: a **description** of a `b`, not a real `b` on the page. React takes these descriptions and builds the page from them.

This explains the differences from HTML:

- `className` instead of `class`, because `class` is already a word in JavaScript.
- Every element must be closed: `<img />`.
- Only **one** thing can be returned, like with every function. Two things? Put a `<>...</>` around them, an empty wrapper that does not appear on the page.
- `style={{ color: "red" }}`: the outer brackets mean JavaScript, the inner ones are an object.

Why the capital letter? `<student>` would be taken for an HTML tag, `<Student>` for your function.

## Showing something only sometimes

```tsx
export default function Inbox({ count }: { count: number }) {
  return (
    <p>
      {count > 0 ? `${count} new messages` : "Nothing new"}
      {count > 9 && <b> Busy day!</b>}
    </p>
  );
}
```

`a && <b/>` means: if a is true, show it.

**The trap:** `{count && <b/>}` with count = 0 shows a **0** on the page. Because `0 && ...` gives 0, and React shows numbers. So always write a real question: `count > 0 && ...`.

## Props are read only

A component must not change its props. They belong to the parent. It is like a letter with an order: you carry it out, you do not cross anything out on it.

If the child wants something changed, the parent gives it a function as a prop: `onDelete={...}`. The child calls it, the **parent** does the changing.

- Data flows **down**, as props.
- Wishes go **up**, as function calls.

?? What is wrong with `function card() { return <div/> }` and `<card />`?
* The name must begin with a capital letter
- The div is not closed
- A component needs props
= With a small letter React looks for an HTML tag "card".

## Simply remember

- A component is a function: props in, JSX out.
- JSX is a description, not a real element.
- Props are read only.
