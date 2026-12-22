You change one word in a 1 GB presentation. Does Dropbox send 1 GB again? Then nobody would use it. It sends about 4 MB. How it knows **which** 4 MB is the heart of this lesson.

## Cut the file into blocks

Cut each file into blocks of 4 MB. Name each block by the **hash** of its content (SHA-256).

A file is then only a list of names:

| Version 1 | a1, b7, c3, d9 |
| Version 2 | a1, **f2**, c3, d9 |

Compare both lists: only block f2 is new. Send only that.

> The name of a block **is** its content. Same content, same name. Everything else follows from this.

What follows?

- **Small changes are cheap.** You just saw it.
- **Nothing is stored twice.** A million people have the same film? The blocks exist once. This is **deduplication**.
- **Errors are found.** Hash the block after loading. Different name? Broken on the way.
- **Blocks never change.** A changed block is a new block. So they can be cached for ever, and old versions of a file cost only the difference.

## Two kinds of data, two homes

:::
#### Metadata
Names, folders, versions, lists of blocks, who may see it.

Small, changes often, must be **exact**. A SQL database.
#### Blocks
Huge, never change.

Object storage like S3.
:::

That separation is the second important idea. You will see it again in [[objectstore]].

## Uploading

1. The app cuts the file and hashes the blocks.
2. It tells the metadata service: "file X is now a1, f2, c3, d9".
3. Answer: "f2 is missing here".
4. It uploads f2.
5. It says "commit". Now, and only now, the new version is visible.

!flow

Why commit at the end? If the train enters a tunnel in the middle, nobody sees half a file.

## How do other devices find out?

Your laptop needs to know that the phone changed something. It holds an open connection. The server says only: "something is new". Then the laptop asks: "what changed since number 4711?"

This number is a **cursor** in a list of all changes. You were offline for two weeks? Same question. You know the trick from [[messaging]].

## Two people, one file

Ana and Ben both work offline on the same file. Both come back. Who wins?

If the last one wins, the other loses a day of work. So the server compares: "you changed version 5, but we are at 6". Ben's copy is saved as "report (conflict, Ben)". Not elegant. But **nothing is lost**, and people decide.

?? A million users store the same 1 GB film. How much block storage is needed?
* About 1 GB, plus copies for safety
- 1 million GB
- Nothing
= Same content, same hashes, so each block exists only once. Each user only has a list pointing to it.

## One nasty case

Insert **one letter at the beginning** of the file. Everything moves by one. All blocks of 4 MB are different now, and we send everything again.

Fix: do not cut every 4 MB, but where the **content** says so, for example wherever a rolling hash ends in many zeros. Then an insert changes one or two blocks, and the next cuts are at the same places as before. This is **content-defined chunking**.

## Numbers

10 million users a day, 2 files each: 231 commits per second. That is nothing. 50 million users with 2 GB: 100 PB. So the difficulty is size, not speed.

## What to remember for interviews

"Files are lists of block hashes. The client uploads only missing blocks and then commits. Metadata in SQL, blocks in object storage. Devices sync with a cursor. Conflicts keep both copies."
