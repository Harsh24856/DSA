A library. The books stand at fixed places, and there are only a few things you can do: look at, add, replace, throw away. You do not need a separate instruction for every single book. **REST** builds an API in this way: addresses are **things**, and the methods say what should happen with them.

## Things, not actions

| Bad | Good |
| `POST /getNotes` | `GET /notes` |
| `POST /createNote` | `POST /notes` |
| `GET /deleteNote?id=7` | `DELETE /notes/7` |

The address is a noun, in the plural. The verb is already there: it is the method.

`GET /deleteNote` is even dangerous. Browsers and search engines call GET addresses in advance. Then your notes are gone.

## The complete set

| Wish | Method and path | Number if good |
| all | `GET /notes` | 200 |
| one | `GET /notes/7` | 200 |
| new | `POST /notes` | 201 |
| replace | `PUT /notes/7` | 200 |
| change a part | `PATCH /notes/7` | 200 |
| delete | `DELETE /notes/7` | 204 (nothing to say) |

Whoever knows one such API knows them all. That is the benefit.

!diagram

### PUT or PATCH?

A note: `{ title: "Shopping", text: "milk" }`. You send `{ text: "bread" }`.

- **PATCH**: the title stays, the text becomes bread.
- **PUT**: this is the **complete** new version. The title is gone.

## Things in things

The comments of a note: `GET /notes/7/comments`. Not deeper than two levels. Rather `GET /comments/99` than `/users/3/notes/7/comments/99`.

## Many entries: turning pages

A million notes in one answer? No.

:::
#### With page numbers
`?page=3&limit=20`. Simple, one can jump. But the database counts through everything before it, and if something new is added, you see an entry twice.
#### With a bookmark (cursor)
`?after=1234&limit=20`: "20 after number 1234". Always fast, nothing twice. But no jumping to page 50.
:::

Endless scrolling: bookmark. A table with page numbers: page.

## Check at the door

Never trust what comes in. Look at it **before** you do anything with it:

```js
function checkNote(body) {
  const errors = {};
  if (typeof body?.title !== "string" || !body.title.trim()) errors.title = "is required";
  else if (body.title.length > 100) errors.title = "at most 100 letters";
  return errors;
}
console.log(checkNote({ title: "Shopping" }));
console.log(checkNote({ title: "  " }));
console.log(checkNote(undefined));
```
```out
{}
{ title: 'is required' }
{ title: 'is required' }
```

In projects one takes a library like **zod** for it. The answer is 400, with a message that says **which** field.

> Every error has the same form: { "error": { "message": "...", "fields": {...} } }.

Then the frontend only needs to be written once.

## Sending twice

The user pays, the answer gets lost, they click again. Paid twice?

GET, PUT, DELETE may be repeated without danger. POST may not. The solution: the browser sends along a random number, `Idempotency-Key: abc123`. The server remembers it together with the answer. If the same number comes again, it does nothing and gives the **same** answer. That is how payment services do it.

?? You want to set only the phone number of a user. What fits?
* PATCH /users/7
- PUT /users/7
- POST /users/7/setPhone
= With PUT you would have to send the whole user, otherwise the rest is lost.

## Simply remember

- Address: noun. Method: verb.
- 201 created, 204 deleted, 400 bad input, 404 not there.
- POST needs a key so that it can be repeated.
