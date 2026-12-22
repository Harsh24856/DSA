You write a recipe on paper. The paper does nothing. Only when somebody stands in the kitchen and cooks from it, something happens. The paper is a **program**. The cooking is a **process**.

## Program and process

A **program** is a file on the disk. It just lies there.

A **process** is that program while it runs. It has its own memory, its own open files, and an answer to the question "where am I in the code?".

Open the calculator twice: one program, two processes. If one crashes, the other does not notice.

> One recipe, many cooks. One program, many processes.

## What is inside a process?

Its memory is divided into four parts, from low to high addresses:

| Part | What is in it | Example |
| Text | the code itself | your functions |
| Data | global variables | `int count = 0;` outside of functions |
| Heap | what you ask for while running | `new Node()` |
| Stack | the function calls | local variables, return addresses |

The heap grows up, the stack grows down. They grow towards each other, so both can use the free space between them.

!diagram

## Threads: more cooks in one kitchen

A second process is a second kitchen. That is expensive. Often you only want a second pair of hands: one cook cuts, one stirs, in the **same** kitchen.

Such a pair of hands is a **thread**. Threads of one process share a lot, but not everything:

:::
#### Shared
Code, heap, global variables, open files. One fridge for everybody.
#### Own
Stack, registers, program counter. Each cook has their own hands and their own place in the recipe.
:::

Why must the stack be separate? Because each thread is inside its own function calls. If two threads shared one stack, one would return into the function of the other.

### So which one do I take?

| | Process | Thread |
| Memory | own | shared |
| Creating it | slow | fast |
| Talking | needs the OS | just write into a shared variable |
| One crashes | the others live | all die |

This is why Chrome uses one process per site: a broken page must not take the others with it. A web server uses threads: many small jobs, same data.

## How the OS remembers a process

You have four cores and three hundred processes. So most of them wait. The OS must be able to pause one and continue it later **as if nothing had happened**.

For that it writes an index card for every process, the **PCB** (process control block): the process number (PID), the state, the program counter, the registers, where its memory is, which files are open.

!flow

Pausing means: write everything on the card. Continuing means: read it back. The process never knows. More about this in [[states]].

?? Two threads of one process each call the same function with a local variable `x`. Do they see each other's `x`?
* No, local variables are on the stack, and each thread has its own
- Yes, threads share memory
- Only if x is an int
= The heap and the globals are shared. The stack is not.

## Two terms interviewers like

- **fork()** copies the process. Afterwards there are two, and both continue at the same line. The parent gets the PID of the child, the child gets 0. That is how each knows who it is.
- **System call**: a process may not touch the disk or the network itself. It asks the kernel. The CPU switches from **user mode** to **kernel mode**, the kernel does the work, and it switches back.

## Simply remember

- Program: file. Process: running program with its own memory. Thread: a path through the code inside a process.
- Threads share heap, globals and files. Each has its own stack.
- Threads are cheap and dangerous, processes are expensive and safe.
