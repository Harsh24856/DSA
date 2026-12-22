A small shop keeps its orders in a text file. One line per order: name, phone, address, product. It works wonderfully. For three weeks. Then come the problems, and each of them is one reason why databases exist.

## What goes wrong with files

**The same thing is written many times.** Meera orders 50 times, so her phone number is there 50 times. She gets a new number. You must change 50 lines, and you forget two. Now the file says both, and nobody knows which one is right.

!play

**Two people write at once.** Both open the file, both save. The second one wins, the work of the first is gone.

**The power fails.** In the middle of saving. Half of the file is new, half is old.

**Finding is slow.** "All orders from Chandigarh above 500": you read everything, every time.

**Nobody checks.** Somebody writes "abc" as a price. The file does not mind.

## What a DBMS does for you

A **database management system** is a program that stands between you and the data. Everybody must ask it, nobody touches the files directly. Like a librarian: you do not walk to the shelf yourself.

| Problem | The answer | Learn it in |
| written many times | tables and keys | [[keys]], [[normal]] |
| two at once | transactions | [[concurrency]] |
| power fails | a log | [[acid]] |
| slow | indexes | [[indexing]] |
| nonsense values | constraints | [[keys]] |

> A file stores bytes. A database stores data and keeps promises about it.

## Three floors

Look at one database from three heights:

!diagram

- **External** (top floor): what one user sees. The cashier sees prices, the HR person sees salaries.
- **Conceptual** (middle): all tables and how they belong together.
- **Internal** (cellar): on which disk, in which files, with which index.

### Why divide it like this?

So that a change on one floor does not disturb the floor above.

:::
#### Physical independence
You move the data to a faster disk or add an index. No query must be changed. Cellar changed, middle did not notice.
#### Logical independence
You split a table in two. The views stay the same, so the users notice nothing. Middle changed, top did not notice.
:::

The second one is harder. Think about it: a file on another disk is invisible, but a missing table is not.

?? You add an index to make a query faster. Which independence keeps the program working unchanged?
* Physical data independence
- Logical data independence
- Both are needed
= The index lives in the cellar. The tables look the same as before.

## Schema and instance

- The **schema** is the plan: "Student has roll, name, email". It changes rarely.
- The **instance** is the content right now. It changes every second.

An empty form is the schema, the filled forms are the instance.

## And NoSQL?

Tables are not always the best shape. If every product has different properties, or if you need to write enormous amounts on many machines, other databases fit better: documents, key-value, graphs.

But the honest default is: start relational. Change only if you can name the reason.

## Simply remember

- A DBMS gives you: no contradictions, many users at once, safety in a crash, fast search.
- Three levels: external, conceptual, internal.
- Schema is the form, instance is the filled form.
