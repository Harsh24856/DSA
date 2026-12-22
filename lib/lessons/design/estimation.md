"How many servers do you need?" Nobody expects the exact number. They want to see that you can get from *10 million users* to *about 7 servers* in a minute, without a calculator. It is only four multiplications, and this lesson shows them.

## Two facts to know by heart

- A day has 86,400 seconds. Say **100,000**.
- So 1 million per day is about **12 per second**.

That second line answers half of all questions. 50 million a day? 50 × 12 = 600 per second.

And the sizes: thousand, million, billion are KB, MB, GB. A million things of 1 KB are 1 GB.

## One example from start to end

A small Twitter: 50 million daily users, each posts 4 times. A post is 1 KB. For every write there are 10 reads.

### Step 1: writes per second

50 × 4 = 200 million posts a day.

$$ \frac{200{,}000{,}000}{86{,}400} \approx 2{,}315 \text{ per second} $$

### Step 2: the peak

People do not post at 4 in the morning. The peak is 2 to 10 times the average. Take 3: 2315 × 3 = 6945 per second.

> Build for the peak, not for the average.

### Step 3: storage

200 million × 1 KB = 200 GB a day. A year: 200 × 365 = 73000 GB, 73 TB. Three copies: 73 × 3 = 219 TB.

Now a warning: 1 KB is text only. If one post in five has a 1 MB photo, that is 40 million MB a day, 40 TB. **Media always wins.** Count it separately.

### Step 4: reads and machines

10 reads per write: about 23,150 per second, at peak about 69,450. If one web server handles 10,000 simple requests per second: 7 servers, and one spare.

Do it with your own numbers:

!lab

## Numbers worth knowing

| Thing | About |
| Read from memory | 100 nanoseconds |
| Read from SSD | 100 microseconds |
| Round trip inside a data centre | 0.5 milliseconds |
| Round trip India to USA | 200 to 250 milliseconds |
| One web server | thousands of simple requests per second |
| One Redis node | about 100,000 operations per second |

You do not need the exact value. You need the **distance** between them: memory is a thousand times faster than SSD.

## The point of it all

A number that changes nothing is wasted time. So finish each one with a **decision**:

- 6,945 writes per second: "One normal database gets nervous here, so I will shard."
- 219 TB: "This does not fit on one machine."
- 69,450 reads: "A cache in front, since one Redis can take most of it."

?? 100 million requests a day. About how many per second?
* 1,200
- 12,000
- 120
= 1 million a day is 12 per second, so 100 million is about 1,200.

## What to remember for interviews

Say every assumption aloud: "I assume 1 KB per post." If it is wrong, they will correct you, and that is good. Round hard. 86,400 is 100,000. Nobody was ever rejected for being 15% off, but many for calculating silently for five minutes.
