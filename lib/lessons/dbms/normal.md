In [[basics]], Meera's phone number was written 50 times, and that was the trouble. Normalizing means: tidy up the tables so that every fact is written down in **exactly one** place.

## What hurts?

A table with everything in it:

| student | course | student_name | teacher | teacher_room |
| 10 | DBMS | Asha | Rao | B12 |
| 11 | DBMS | Ravi | Rao | B12 |
| 10 | OS | Asha | Sen | C3 |

Three accidents are waiting here:

- **Update:** Rao moves to another room. Two rows must be changed. Forget one, and he has two rooms.
- **Insert:** a new teacher without students. You cannot write them down, there is no student for the row.
- **Delete:** Asha gives up OS. We delete the row, and the room of Sen is lost too.

All three have the same cause: different facts live in one table.

## Who decides whom?

If you know the student number, you know the name. We write: student → student_name. This is a **functional dependency**. Read the arrow as "decides".

In our table:

- student → student_name
- course → teacher
- teacher → teacher_room

### What can I find out? The closure

Start with some columns and follow the arrows until nothing new comes. With {student, course}:

1. We have student and course.
2. student → student_name. Add it.
3. course → teacher. Add it.
4. teacher → teacher_room. Add it. Now we have everything.

So {student, course} is a key. Does {course} alone work? We only get teacher and teacher_room. No.

> Closure: follow the arrows. If you reach all columns, it is a key.

## Step by step to clean tables

An old saying helps: every column depends on **the key, the whole key, and nothing but the key**.

### 1NF: one value per cell

No lists like "DBMS, OS" in one cell. One row each.

### 2NF: the whole key

The key is (student, course). But student_name needs only **student**, half of the key. Take it out: Student(student, student_name). And course → teacher goes into Course.

### 3NF: nothing but the key

In Course(course, teacher, teacher_room), the room does not depend on the course but on the teacher, who is not a key. A chain: course → teacher → room. Take it out: Teacher(teacher, teacher_room).

Now we have:

- Student(student, student_name)
- Course(course, teacher)
- Teacher(teacher, teacher_room)
- Takes(student, course)

Go back to the three accidents. The room is written once. A teacher without students is possible. Asha gives up OS, and only one row in Takes disappears. All healed.

!lab

### BCNF: a little stricter

BCNF says: on the left side of **every** arrow there must be a key. 3NF allows one exception: if the right side is part of some key.

Example: each teacher gives only one course, and a student has one teacher per course. Table (student, course, teacher) with teacher → course. Teacher alone is not a key, so it is not BCNF. But course is part of the key (student, course), so it is still 3NF.

In practice you rarely meet it. 3NF is the goal, BCNF is the interview question.

?? Order(order_id, customer_id, customer_city), key is order_id. What is wrong?
* customer_id → customer_city, so not in 3NF
- Not in 2NF
- Nothing, there is one key
= The key is one column, so there is no half of it, and 2NF is fine. But the city depends on the customer, not directly on the order.

## Splitting without losing

If you cut a table, you must be able to put it together again exactly as it was: **lossless**. The rule: the common column must be a key in at least one of the parts. In Course and Teacher the common one is teacher, and it is the key of Teacher. Good.

## And sometimes back again

Clean tables need joins, and joins cost time. If a page is read a million times a day and changed once, you may store something twice on purpose. That is **denormalizing**. First clean, then measure, then break the rule at one place, and know why.

## Simply remember

- Every fact in one place.
- The key, the whole key, nothing but the key: 1NF, 2NF, 3NF.
- Closure finds keys.
