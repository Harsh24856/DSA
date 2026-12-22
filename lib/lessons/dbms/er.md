Nobody builds a house without a drawing. Before you write `CREATE TABLE`, you draw: which things are there, what do we know about them, and how do they belong together? This drawing is the **ER diagram** (entity, relationship).

## Three words

- **Entity**: a thing. Student, course, teacher. Mostly the nouns in the story.
- **Attribute**: a property. Name, email, credits.
- **Relationship**: what connects them. A student **takes** a course. Mostly the verbs.

Practise with a sentence: "A customer places orders, and every order contains products."

Nouns: customer, order, product. Verbs: places, contains. The drawing is almost finished.

!diagram

## How many to how many?

This question is the most important one, because it decides the tables. Ask always in **both** directions.

| Kind | Example | Ask |
| 1 to 1 | person and passport | one has one, and back |
| 1 to many | department and student | a department has many, a student only one |
| many to many | student and course | many on both sides |

## From the drawing to the tables

### One to many

Put the foreign key on the **many** side. Each student has one department, so one column in Student is enough.

Why not the other way? A department would need a list of students in one column. A column holds one value, not a list.

### Many to many

Neither side works. A student has many courses, a course has many students. So a **third table** in the middle, with one row per pair:

| student | course | grade |
| 10 | DBMS | A |
| 10 | OS | B |
| 11 | DBMS | A |

The grade also lives here. It belongs neither to the student nor to the course, but to the **pair**.

### One to one

A foreign key on one of the two sides, plus UNIQUE. Take the side that must always have a partner: a passport always has a person.

!flow

> One to many: key on the many side. Many to many: a new table.

?? A book can have several authors, and an author several books. How many tables do you need?
* Three: book, author, and one for the pairs
- Two, with author_id in book
- One big table
= With author_id in book, every book could have only one author.

## Weak entities

A hotel room has the number 12. Which hotel? Without the hotel, "12" means nothing. The room is a **weak entity**: it can only be identified together with its owner. Key: (hotel_id, room_no).

And if the hotel is torn down, the room is gone too. That fits `ON DELETE CASCADE`.

## Kinds of attributes

| Kind | Example | In the table |
| Simple | age | one column |
| Composite | address (street, city, PIN) | several columns |
| Multivalued | phone numbers | an own table |
| Derived | age from the birthday | do not store it, calculate |

Why not store the age? Because it is wrong after the next birthday. The date of birth stays right for ever.

## Simply remember

- Nouns are entities, verbs are relationships.
- Always ask "how many?" in both directions.
- Weak: has no name of its own.
