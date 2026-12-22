You put a file with the name `notes.txt` somewhere. The disk does not know names. It only knows numbered blocks: block 0, block 1, block 2 and so on. The **file system** makes files out of blocks.

## The inode: an index card per file

On Linux every file has an index card, the **inode**. On it:

- how big the file is, who owns it, who may read it
- when it was changed
- in which blocks the content is

What is **not** on it? The name! The name is in the folder. A folder is just a table: name, inode number.

| Name | Inode |
| notes.txt | 812 |
| photo.jpg | 344 |

!diagram

To open `/home/notes.txt`, the OS goes step by step: look in `/` for `home`, get its inode, look in there for `notes.txt`, get inode 812, read the blocks.

## Two kinds of links

Because the name and the file are separate, one file can have two names.

:::
#### Hard link
A second name for the **same** inode. Delete one name, the file stays. It is gone only when the last name is gone.
#### Soft link
A small file that contains a **path**. Like a note "look over there". Delete the original, and the note points into nothing.
:::

A hard link only works inside one disk, because inode numbers count per disk. A soft link can point anywhere.

?? `b` is a hard link to `a`. You delete `a`. What happens with `b`?
* It still works, the content is still there
- It points into nothing
- It is deleted too
= Both names were equal. The inode counts its names, and one is left.

## Where do the blocks go?

| Way | How | Good | Bad |
| Contiguous | all in a row | very fast to read | must know the size, leaves holes |
| Linked | each block points to the next | grows easily | to reach block 100 you walk through 99 others |
| Indexed | a list of all block numbers | jump anywhere | the list needs space |

Linux takes the third way, the list is in the inode. For big files, the inode points to blocks that contain more numbers.

## The arm of the disk

A classic hard disk has an arm that moves, like an old record player. Moving is slow. So the order in which you serve the wishes matters.

The arm is at 53. The wishes: 98, 183, 37, 122, 14, 124, 65, 67.

- **FCFS** takes them in this order. The arm runs back and forth: 640 tracks.
- **SSTF** always takes the nearest: 65, 67, 37, 14, 98, 122, 124, 183. Only 236. But somebody far out can wait for ever.
- **SCAN** works like a lift: in one direction to the end, then back. Nobody is forgotten.
- **C-SCAN** goes in one direction only and jumps back empty. So everybody waits about equally long.
- **LOOK** is SCAN that turns around at the last wish and not at the wall.

Check SSTF by hand. The way from 53 up to 67 is 14, down to 14 is 53, up to 183 is 169. Together 14 + 53 + 169 = 236.

!lab

> SSTF is the greedy way, SCAN is the fair way.

And an SSD? It has no arm. Every place is equally far away. So this order does not matter there, and the systems keep it very simple.

## Simply remember

- The inode knows everything about the file except its name.
- Hard link: second name. Soft link: a note with a path.
- SCAN is the lift. On SSDs you can forget it.
