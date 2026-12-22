Every program believes: "I have the whole memory, and it begins at 0." Three hundred programs believe that at the same time. Obviously it is not true. The OS tells each of them a friendly lie, and this lesson is about how the lie works.

## Two kinds of addresses

- **Virtual address**: what the program sees.
- **Physical address**: where it really is in the RAM chip.

Between them sits the **MMU**, a piece of hardware that translates on every single access.

Why the trouble? Programs cannot disturb each other, and they do not need to know where there is space.

## Paging: cut everything into equal pieces

A book of 400 loose pages does not need one long shelf. Any free place is fine for any page, as long as you keep a list: page 17 is on shelf 5.

- Virtual memory is cut into **pages**, usually 4 KB.
- The RAM is cut into **frames** of the same size.
- The **page table** is the list: which page is in which frame.

!diagram

## Translate an address by hand

Let pages be 1000 bytes, so that we can see it with the naked eye. The program wants address 2345.

1. Which page? 2345 / 1000 is 2, remainder 345. So **page 2**, and **offset 345**.
2. The page table says: page 2 is in frame 7.
3. Physical address: 7 × 1000 + 345 = 7345.

The offset stays the same. Only the page number is exchanged, like moving a whole page of the book with all its lines.

Real pages have 4096 bytes, that is $2^{12}$. So the last 12 bits are the offset, and the rest is the page number. The computer does not divide, it just cuts the bits.

!flow

?? Pages of 1000 bytes. Page 4 is in frame 1. Where is virtual address 4020?
* 1020
- 4020
- 1000
= Page 4, offset 20. Frame 1 starts at 1000, and 1000 + 20 = 1020.

## The TLB: do not look it up twice

There is a catch. The page table is itself in memory. So each access becomes two: one for the list, one for the data. Half the speed!

The solution is again a cache. The **TLB** remembers the last few translations. It is right about 98 or 99 times out of 100.

Calculate it: memory takes 100 ns, the TLB 10 ns, and it hits in 90% of the cases.

- Hit: 10 + 100 = 110 ns
- Miss: 10 + 100 + 100 = 210 ns

$$ 0.9 \times 110 + 0.1 \times 210 = 120 \text{ ns} $$

Without the TLB it would be 200 ns, always.

## How big is the list?

Addresses with 32 bits, pages of 4 KB. So there are $2^{32} / 2^{12} = 2^{20}$ pages, about a million. Each entry has 4 bytes: 4 MB of list, **per process**.

Most programs use only a small part of it. So one makes a table of tables: the first one says "here is nothing" for large areas, and the second one does not exist there at all. This is the **multi-level page table**.

## Segments and lost space

**Segmentation** does not cut into equal pieces but by meaning: code, stack, heap. Each piece has the length it needs. More natural, but it leaves holes.

:::
#### Internal fragmentation
Space lost **inside** a piece. You need 5 KB and get two pages, 8 KB. So 8 - 5 = 3 KB are empty. Happens with paging.
#### External fragmentation
Enough space in total, but in small holes **between** the pieces. 3 KB here, 3 KB there, and you need 5 KB in a row. Happens with segments.
:::

Paging has no external fragmentation: any frame fits any page.

## Simply remember

- Page number goes through the table, the offset stays.
- The TLB saves the second memory access.
- Paging wastes inside, segmentation between.
