A chess player does not think about each move from the beginning. They recognise the position: "Ah, this one." SQL questions are the same. There are about six positions, and almost every interview question is one of them in other clothes.

## Which pattern is it?

| You hear | You think |
| "second, third, Nth highest" | DENSE_RANK |
| "the best of each ..." | ROW_NUMBER with PARTITION BY, keep 1 |
| "who has no ..." | LEFT JOIN plus IS NULL |
| "duplicates" | GROUP BY, HAVING COUNT(*) > 1 |
| "so far, running" | SUM with OVER (ORDER BY) |
| "days in a row" | gaps and islands |

!diagram

The first three you know from [[windows]] and [[joins]]. Here are the others.

## Duplicates

Find first, then delete.

```sql
CREATE TABLE person (id INTEGER, email TEXT);
INSERT INTO person VALUES (1, 'a@x'), (2, 'b@x'), (3, 'a@x'), (4, 'a@x');
SELECT email, COUNT(*) FROM person GROUP BY email HAVING COUNT(*) > 1;
```
```out
a@x | 3
```

Now delete all but the first. Do not think "which ones do I delete?" but "which ones do I **keep**?" The smallest id of each email:

```sql
DELETE FROM person WHERE id NOT IN (SELECT MIN(id) FROM person GROUP BY email);
SELECT id, email FROM person ORDER BY id;
```
```out
1 | a@x
2 | b@x
```

## Days in a row: gaps and islands

"How many days in a row did somebody train?" The days are 1, 2, 3, 7, 8. We see it at once: an island of 3 and one of 2. How does SQL see it?

Here comes a beautiful trick. Write a running number next to it and **subtract**:

| Day | Number | Day minus number |
| 1 | 1 | 0 |
| 2 | 2 | 0 |
| 3 | 3 | 0 |
| 7 | 4 | 3 |
| 8 | 5 | 3 |

As long as the days follow each other, both go up by 1, and the difference stays the same. At a gap, the day jumps and the difference changes. So: **same difference, same island**.

!flow

```sql
CREATE TABLE training (day INTEGER);
INSERT INTO training VALUES (1), (2), (3), (7), (8);
WITH numbered AS (
  SELECT day, day - ROW_NUMBER() OVER (ORDER BY day) AS island FROM training
)
SELECT MIN(day), MAX(day), COUNT(*) FROM numbered GROUP BY island ORDER BY MIN(day);
```
```out
1 | 3 | 3
7 | 8 | 2
```

From 1 to 3, three days. From 7 to 8, two days.

> Days in a row: day minus running number stays the same.

Two warnings: if a day can be there twice, use DISTINCT first. And with several people, add `PARTITION BY person`.

?? Days 4, 5, 9. What are the differences day minus number?
* 3, 3, 6
- 4, 5, 9
- 1, 1, 1
= 4 - 1 = 3, 5 - 2 = 3, 9 - 3 = 6. So one island of two days and one of one.

## Putting lists under each other

- **UNION ALL**: simply both, one under the other. Fast.
- **UNION**: also removes duplicates. For this it must compare everything, so it is slower.

If you know that there are no duplicates, take UNION ALL.

- **INTERSECT**: what is in both? **EXCEPT**: what is only in the first?

## How to go about it in the interview

1. Say in one sentence what **one row** of the result means. "One row per customer."
2. Which pattern is it?
3. Build step by step with WITH, and name the steps well.
4. Then ask yourself: NULLs? Equal values? Empty tables?

## What to remember for interviews

- Recognise the pattern first, write afterwards.
- Delete duplicates: keep MIN(id) of each group.
- Islands: subtract the running number.
