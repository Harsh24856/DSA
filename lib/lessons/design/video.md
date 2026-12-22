A film is 4 GB. Millions watch it at the same time, on a TV with fibre and on a phone in the train. You cannot send 4 GB to everybody from Delhi. This lesson shows the two halves of every video service: a **factory** that prepares the film once, and a **delivery** that brings it to everyone.

## Two very different halves

| | Upload | Watching |
| How often | rare | all the time |
| How heavy | hours of computing | only sending bytes |
| May it take long? | yes, minutes | no, must start at once |

So build them separately.

## Half 1: the factory

### Step 1: upload

The phone sends the film directly to the object storage, not through your web servers. In pieces: if the train enters a tunnel, only the last piece is sent again.

### Step 2: cut and encode

The raw film has one format and one size. We need many: 240p, 480p, 720p, 1080p, 4K. This is **transcoding**, and it is slow.

The trick: cut the film into pieces of a few seconds, and give each piece to another worker. 600 pieces, 100 workers: each does 6.

So it is a queue with workers ([[queues]]), and the steps form a small graph: cut, then encode everything in parallel, then thumbnails, then join. If one worker dies, only one piece is done again.

!flow

### Step 3: a list

At the end there is a small text file, the **playlist**: "here are the pieces, in these sizes". Known formats are HLS and DASH.

## Half 2: the delivery

The player gets the playlist and loads piece after piece. And before each piece it asks itself: how fast was the last one?

- 8 Mbit per second? Next piece in 1080p.
- We enter the tunnel, 1 Mbit? Next piece in 240p.

The picture becomes blurry, but it does **not stop**. This is **adaptive bitrate**. Note who decides: the player, not the server. Your servers only offer files.

> That is why films are cut into pieces. For parallel work in the factory **and** for changing quality while watching.

### From where?

From the **CDN**: thousands of machines near the people. The piece is 20 ms away and not 200. Your own servers never see these bytes.

And the bill: traffic is the most expensive thing in a video company. So:

- Popular films: on every CDN machine.
- The film with 3 viewers a year: only in the central storage.

20% of the films make 80% of the views. Netflix even puts its own boxes into the buildings of internet providers and fills them **at night**.

?? The connection gets slow while you watch. Who switches to a lower quality?
* The player
- The CDN
- The transcoding server
= It measures its download speed and picks the next piece from the playlist.

## Numbers

500 hours of film are uploaded per minute: 500 × 60 × 24 = 720000 hours a day. An hour in all sizes is about 3 GB: 2,160 TB of new storage. **Every day.** 5 billion views a day are about 58,000 starts per second.

## The small things

- **Views:** nobody needs the exact number at once. Count in a stream, add up every minute.
- **Metadata** (title, owner): a normal database with a cache.
- **Protection:** the CDN links are signed and expire. Paid films are encrypted in addition.
- **Same film uploaded twice:** hash it, encode once.

## What to remember for interviews

"Upload to object storage, a queue starts transcoding in pieces, results and playlist go to the CDN, the player chooses the quality per piece." And say where the money goes: into CDN traffic, so popularity decides what is stored where.
