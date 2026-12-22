You have used S3 in ten designs already: "photos go into object storage". Now build that box yourself. Two calls, `PUT` and `GET`, and one promise that sounds impossible: **we never lose your file**. Although a disk breaks somewhere every hour.

## What is an object?

A key and some bytes. `holiday/goa.jpg` looks like a folder, but it is only one long name. And an object **never changes**. You can only replace it as a whole. That makes everything easier: no locks inside files, and copies can never be half old.

## Two worlds

| | Metadata | Data |
| What | name, size, owner, **where** | the bytes |
| Size | 1 KB | 4 MB, or 5 TB |
| Changes | often | never |
| Home | a sharded database | thousands of disks |

100 PB in objects of 4 MB: 25 billion objects. With 1 KB of metadata each, that is 25 TB only for the names. So the two worlds need separate systems.

## One upload

1. The API server checks who you are.
2. The **placement service** chooses disks: different machines, different racks, different buildings.
3. The bytes go there.
4. **Then** the name is written into the database.

!flow

Why the name last? If we crash in the middle, there are some bytes nobody knows. A cleaning job finds them. The other way round, we would have a name that leads to nothing.

> First the data, then the pointer. This order returns in many systems.

## Never lose anything

### Way 1: three copies

Two disks may die. Price: 3 times the space.

### Way 2: erasure coding

Do you remember "two points make a line"? Take 2 numbers, draw the line through them, and note 2 more points on it. From **any 2** of the 4 points you get the line back.

Exactly that with 8 data pieces and 4 extra pieces, on 12 disks. **Any 8 of the 12** are enough.

| | Space | May lose |
| 3 copies | 3 times | 2 |
| 8 + 4 | 12 / 8 = 1.5 times | 4 |

Half of the space and **more** safety. The price: reading a lost piece means calculating from 8 others. So copies for hot data, coding for the cold rest.

!play

### And silent damage

Disks sometimes flip a bit and say nothing. So each piece has a checksum, and a job reads everything slowly, again and again, all year. Wrong checksum? Repair it from the others.

?? With 8 + 4 erasure coding, 5 disks of an object die. What now?
* The object is lost
- It can be rebuilt
- It becomes slower
= 7 pieces are left and 8 are needed. That is why failed pieces are rebuilt at once, before more fail.

## Many tiny files

A file of 1 KB as a real file on disk wastes a whole block and an entry in the file system. A billion of those and the disk is "full" while it is empty. So we append small objects one after another into one large file, and note for each: file, start, length.

Deleted? We only mark it. Later a job copies what still lives into a new file and throws the old one away. You know it from [[kvstore]]: compaction.

## Big files

5 TB in one upload? If it breaks at 99%... So: multipart. Pieces of 100 MB, parallel, each one repeatable, and at the end "join them".

## What to remember for interviews

"Metadata and data are separate. Data first, then the name. Hot data in three copies, cold data 8 + 4, across racks and zones, with checksums that are read regularly. Small objects are packed into large files."
