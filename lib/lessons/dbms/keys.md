In your class there are two people called Rahul Sharma. The teacher calls "Rahul Sharma!", and two stand up. So the school gives everybody a roll number. A **key** is exactly that: something that means **one** row and never two.

## From many keys to one

Let us take a table: Student(roll, email, name, dept_id). Roll and email are different for everybody.

**Super key**: any group of columns that is enough to find one person. {roll} is enough. {roll, name} too, although the name is useless there.

**Candidate key**: a super key without anything useless in it. {roll} and {email}. If you take something away, it no longer works.

**Primary key**: the one candidate you choose. Say, roll. It can never be empty (NULL).

**Alternate key**: the candidates you did not choose. Here: email.

!flow

Think of a job: all who **could** do it (super), those who bring nothing superfluous (candidate), and the one who gets the job (primary).

| Group | Super key? | Candidate key? |
| {roll} | yes | yes |
| {email} | yes | yes |
| {roll, name} | yes | no, name is useless |
| {name} | no, two Rahuls | no |

?? Is {email, name} a candidate key?
* No, it is a super key, but name is superfluous
- Yes, it identifies one student
- No, it is not even a super key
= Email alone is enough. A candidate key has nothing you could leave out.

## When one column is not enough

Enrollment(student, course, grade). A student takes many courses, a course has many students. Neither column alone means one row. Only **both together** do: (student, course). This is a **composite key**.

## The foreign key: a pointer to another table

dept_id in Student is a number, for example 3. It means: row 3 in the table Department. This is a **foreign key**.

!diagram

The database now watches for you:

- Insert a student with department 99, which does not exist? **Refused.**
- Delete department 3, while students are in it? That depends on what you have written.

| Rule | What happens to the students |
| `RESTRICT` | the deletion is refused |
| `CASCADE` | the students are deleted too |
| `SET NULL` | their dept_id becomes empty |

Watch it happen:

```sql
CREATE TABLE department (id INTEGER PRIMARY KEY, name TEXT);
PRAGMA foreign_keys = ON;
CREATE TABLE student (
  roll INTEGER PRIMARY KEY,
  name TEXT,
  dept_id INTEGER REFERENCES department(id) ON DELETE SET NULL
);
INSERT INTO department VALUES (1, 'CSE'), (2, 'ECE');
INSERT INTO student VALUES (10, 'Asha', 1), (11, 'Ravi', 2);
DELETE FROM department WHERE id = 2;
SELECT roll, name, dept_id FROM student;
```
```out
10 | Asha | 1
11 | Ravi | NULL
```

Ravi is still there, only without a department. With `CASCADE` he would be gone. Be careful with that word.

> A foreign key makes sure that no pointer points into nothing.

## Primary or unique?

Both mean "no value twice". The differences:

- One table has only **one** primary key, but as many UNIQUE columns as you like.
- The primary key is never NULL. UNIQUE usually allows it.
- In many databases, the rows lie on the disk in the order of the primary key ([[indexing]]).

## A real value or an invented number?

:::
#### Natural key
Something from real life: email, passport number. No extra column. But real life changes: people get new email addresses.
#### Surrogate key
An invented number that means nothing. Never changes, small, fast. But you still need UNIQUE on the email.
:::

Most teams do both: an invented id as the primary key, and UNIQUE on the real value.

## Simply remember

- Super: enough. Candidate: enough and nothing superfluous. Primary: the chosen one.
- A foreign key points to a key in another table, and the database watches it.
- Invented id plus UNIQUE is the usual choice.
