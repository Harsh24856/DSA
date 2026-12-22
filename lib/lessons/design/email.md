E-mail is older than the web, and still everybody uses it. The interviewer picks it because it is **big** in every direction: a billion users, mail kept for years, search in all of it. And one part is not in your hands at all: other companies' servers.

## First: how does mail travel?

Ana (you) writes to ben@other.com.

1. Her app gives the mail to **our** server.
2. Our server asks DNS: "who receives mail for other.com?" That is the **MX record**.
3. Our server talks **SMTP** with theirs.
4. Ben's app fetches it from his server.

So there are always two servers. You build one, and the other may be slow, dead, or suspicious.

## Numbers

1 billion users, 10 mails sent a day: about 116,000 per second. 40 received a day of 50 KB: 40 billion × 50 KB is 2 PB a **day**, about 730 PB a year. And attachments double or triple that.

So storage is the monster here, not requests.

## Sending

Web server, checks, queue, SMTP workers.

!flow

Why the queue? The other server says "come back later" (this happens constantly, on purpose, against spam). Our worker then tries again after 5 minutes, after 30, for up to days. The user has closed the laptop long ago.

## Receiving

SMTP servers take the mail and put it in a queue. Workers check for spam and viruses, save it, and tell the open apps through a WebSocket: "new mail".

## How do we store it?

You never read the mails of all people. You read **one person's folder, newest first**. So:

- partition key: user
- sorted by: time, newest first

All mails of one user are in one place. One leader per user, so that a mail never appears in two folders or disappears between them.

And separate, as in [[storage]]:

| What | Where |
| Sender, subject, read or not | database |
| Text and attachments | object storage |
| Words, for search | a search index, one per user |

An attachment sent to 500 colleagues? Hash it, store it once.

?? A mail with a 10 MB file goes to 500 people in the company. How do you store the file?
* Once, with 500 references
- 500 times
- Not at all
= Name it by its hash. Each mail only points to it.

## Search

Search in mail is different from Google. People search only in **their own** mail, and want "newest first", and a new mail must be found at once. It is written much more than it is searched. So a small index per user, that is good at adding.

## The invisible half: will it arrive?

You can build everything perfectly, and all your mails land in spam. Other servers trust you only if:

- **SPF:** DNS says which addresses may send for you.
- **DKIM:** each mail is signed.
- **DMARC:** what to do if one of the two fails.
- **Reputation:** a new address that sends a million mails on its first day is a spammer. So increase **slowly**.
- Advertising from **other** addresses than "your password reset". If the advertising is marked as spam, the important mail still arrives.

Say this unasked. Most candidates have never heard of it.

## What to remember for interviews

"Sending through a queue with patient retries, receiving through a queue with spam checks. Mailboxes partitioned by user, bodies in object storage, an index per user. And deliverability: SPF, DKIM, DMARC, warmed-up addresses."
