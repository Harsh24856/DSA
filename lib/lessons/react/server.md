A pizza delivered finished, or a box with dough, tomatoes and a recipe? With the box you have to cook yourself, and wait before you eat. Many React pages send such a box: an empty page and a lot of JavaScript. Your phone cooks. **Server Components** deliver the finished pizza.

## Where does the page come from?

| Kind | Who cooks | When |
| **CSR** | the browser | after loading the JavaScript |
| **SSR** | the server | anew with each request |
| **SSG** | the server | once, when building the site |
| **Server Components** | the server, single parts | with each request or cached |

With CSR the user first sees a white page. With SSR and SSG they see something at once, and Google does too.

!diagram

## Two kinds of components

:::
#### Server Component (the normal case)
Runs on the server. May ask the database directly. Its code is **not** sent to the browser. But: no `useState`, no click.
#### Client Component
At the top of the file it says `"use client"`. May have state, effects and clicks. Its code is sent to the browser.
:::

A page in Next.js:

```text
// app/product/page.tsx : runs on the server
export default async function Page() {
  const product = await db.product.findFirst();
  return (
    <main>
      <h1>{product.name}</h1>
      <LikeButton id={product.id} />
    </main>
  );
}

// LikeButton.tsx : runs in the browser
"use client";
export function LikeButton({ id }) {
  const [liked, setLiked] = useState(false);
  return <button onClick={() => setLiked(true)}>...</button>;
}
```

No `useEffect`, no "Loading", no API route in between. The component is `async` and simply waits for the data.

!flow

> As much as possible on the server, only the buttons in the browser.

Put `"use client"` as far **down** as you can. Everything that a client file imports also becomes client code. If it stands in the topmost file, everything is sent again.

And what goes from server to client as a prop must be able to travel: texts, numbers, lists. Not a normal function.

## Hydration: the dry sponge

With SSR the browser first gets finished HTML. You see the button, but it is dead: the JavaScript is still on its way. When it is there, React goes over the finished page and attaches the clicks. This is **hydration**, like water on a dry sponge.

For this, React must get **exactly the same** picture in the browser as the server did. Otherwise there is the famous warning "hydration mismatch". Typical causes:

- `Date.now()` or `new Date().toLocaleString()`: other time, other time zone
- `Math.random()`
- `if (typeof window !== "undefined")` while drawing

The solution: put such things into an effect. It runs only in the browser, after hydration.

## A misunderstanding

`"use client"` does **not** mean "only in the browser". A client component is also drawn once on the server, for the first HTML. It means: "this one is needed in the browser **as well**".

?? You read a secret key in a component. Where is it allowed?
* Only in a Server Component
- In both, props are secret
- Only in a Client Component
= Everything in a client component can be read by everybody in the browser.

## What does a framework do?

React itself only draws. A framework like **Next.js** adds: which URL shows which page (routing), fetching data, server rendering, images, splitting the code. You could build that yourself, but nobody does it any more.

## Simply remember

- Server Component: data, no state, no JavaScript in the browser.
- "use client" as far down as possible.
- Hydration: finished HTML comes alive, both pictures must be the same.
