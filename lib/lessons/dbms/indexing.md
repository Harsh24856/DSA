A cookbook with 800 pages. Where is the apple cake? You can turn all the pages. Or you look at the back: "Apple cake, 412". This list at the back is an **index**. It is sorted, it is small, and it tells you where to go.

## Without and with

A table with a million rows. `WHERE email = 'asha@x.in'`.

- **Without an index:** look at every row. A million.
- **With an index:** about 3 or 4 steps.

How can it be so few? Because the index is not just a sorted list but a tree. A very flat one.

## The B+ tree

A binary tree has 2 children per node. A million entries would need 20 levels, and every level is a trip to the disk. Too slow.

So we make the nodes **fat**. The disk gives us a whole page anyway (say 8 KB), so we fill it: several hundred keys per node.

$$ 500 \times 500 \times 500 = 125{,}000{,}000 $$

With 500 children per node, **three** levels are enough for 125 million rows. And the root is always in memory, so it is really only two trips.

How it is built:

- The upper nodes contain only signposts: "below 40 to the left".
- All real entries are at the bottom, in the leaves.
- The leaves are connected like a chain.

Put some numbers in and watch how a full node splits:

!lab

### What is the chain good for?

`WHERE age BETWEEN 20 AND 30`. Go down to the 20 once. Then simply walk along the chain until 30. No climbing up again.

> Down once, then sideways. That is why databases love B+ trees.

A **hash index** is even faster for `=`, but it cannot do "between" and cannot sort. In a hash table the neighbours are somewhere else.

## Clustered or not

:::
#### Clustered
The rows themselves are sorted like the index. As in a dictionary: the words **are** the order. Only one per table, usually the primary key.
#### Non-clustered
A separate list that points to the rows. As in the cookbook. As many as you like.
:::

With the second kind there are two steps: first the list, then the row. If the list already contains everything you want, the second step falls away. That is a **covering index**.

## An index on several columns

Index on (city, age). It is sorted like a phone book: first by city, inside a city by age.

| Question | Does it help? |
| city = 'Pune' | yes |
| city = 'Pune' AND age = 25 | yes, very well |
| age = 25 | no |

The last one is like looking in the phone book for all people with the first name Ravi. They are everywhere. Rule: use the columns **from the left**, without a gap.

?? Index on (a, b, c). Which query can use it only for a?
* WHERE a = 1 AND c = 3
- WHERE a = 1 AND b = 2
- WHERE a = 1 AND b = 2 AND c = 3
= b is missing in the middle. After a the c values are no longer sorted.

## When an index does not help

- `WHERE YEAR(born) = 2004`: the index is sorted by date, not by year. Write a range instead: from 1 January 2004 to before 1 January 2005.
- `LIKE '%son'`: you do not know the beginning. `LIKE 'son%'` works.
- `WHERE gender = 'f'`: half of the table. Then reading everything directly is cheaper.
- Very small tables.

### And why not on every column?

Every INSERT must also update every index. Ten indexes, ten extra jobs. Reading gets faster, writing gets slower.

## Simply remember

- An index is the list at the back of the book.
- B+ tree: fat nodes, so only 3 or 4 levels, and the leaves are chained for ranges.
- Several columns: from the left, without a gap.
- Every index costs when writing.
