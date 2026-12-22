Processes live in separate flats with thick walls ([[process]]). That is good for safety. But sometimes they must talk: the browser with the printer, your shell with `grep`. For this, the walls need official openings. That is **inter-process communication**, IPC.

## Two basic ideas

:::
#### Shared memory
Both get a key to the same room. One puts something down, the other takes it. Very fast, but you must agree who goes in when.
#### Message passing
You write a letter and give it to the porter, the kernel. The porter brings it. Slower, but tidy.
:::

Why is shared memory faster? A message is copied twice: from A into the kernel, from the kernel to B. In the shared room nothing is copied at all.

And the price? In the shared room there are race conditions, so you need locks ([[sync]]).

!diagram

## The pipe

You use it every day:

```sh
ls | grep txt
```

The vertical line is a **pipe**. What `ls` writes, `grep` reads. Two processes, one tube.

!flow

- It goes in **one direction** only.
- It has a limited size, often 64 KB. If it is full, the writer waits. If it is empty, the reader waits. The kernel takes care of this for you.
- It works between relatives, parent and child. For strangers there is the **named pipe**, which has a name in the file system.

## The other openings

| Way | Picture | When |
| Message queue | a letter box with several letters | sender and receiver not there at the same time |
| Socket | a telephone | also between two computers |
| Signal | a tap on the shoulder | only "something happened", no content |

A **signal** carries no message, only a number. Press Ctrl+C and the kernel sends `SIGINT` to the program in the foreground. The program can react, clean up, or by default just end.

`kill -9` sends `SIGKILL`. This one cannot be caught. No cleaning up, out at once. So first try the friendly `SIGTERM`.

## Which one do I take?

1. Another computer? Socket.
2. Big data, every microsecond counts? Shared memory, with a lock.
3. Simple stream from one to the next? Pipe.
4. Only "please stop" or "read your settings again"? Signal.

> If you are not sure: a socket. It works on one machine today and on two tomorrow.

?? Two processes exchange 500 MB video frames all the time on one machine. What fits?
* Shared memory plus a semaphore
- A signal
- A pipe, it is the simplest
= A pipe would copy every frame twice. A signal carries no data at all.

## Simply remember

- Shared memory: fast, but you do the locking.
- Messages: the kernel does the work, but copies.
- Ctrl+C is SIGINT. `kill -9` cannot be caught.
