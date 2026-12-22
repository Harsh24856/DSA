You do not know the number of your friend by heart, you know the name. The phone looks up the number. Computers need IP addresses, people like names. **DNS** is the phone book between them. Only that this book is distributed over the whole world, because no machine could hold it alone.

## Who do I ask?

Read the name from the right: www.example.com. First com, then example, then www. Each part has its own office.

| Office | What it knows |
| Root | who is responsible for .com, .in, .org |
| TLD server (.com) | who is responsible for example.com |
| Authoritative server | the real address of www.example.com |

You do not run around yourself. You have a helper, the **resolver**, usually from your Internet provider, or 8.8.8.8.

## The way step by step

1. Browser: do I still know it? Operating system: do you?
2. If not, ask the resolver.
3. The resolver asks the root: "www.example.com?" Answer: "I do not know, ask .com, they are over there."
4. It asks .com. Answer: "Ask the server of example.com, over there."
5. It asks that server. Answer: "93.184.215.14."
6. The resolver tells you and **remembers** it.

!flow

!diagram

Two words for it: you ask the resolver **recursively** ("do it for me until you have it"). The resolver asks **iteratively** ("tell me who is next").

## Remembering: the TTL

If everybody started at the root each time, it would collapse. So each answer has an end date, the **TTL**. 3600 means: you may believe it for one hour.

Now it is clear why a change does "not work yet" for some people. Their resolver still believes the old answer.

> Before moving a server: lower the TTL to 60 a day earlier. Then move. Then raise it again.

?? The TTL is 24 hours. You change the address now. When is the last one sure to have the new one?
* After up to 24 hours
- At once
- After 60 seconds
= Somebody may have asked one second before your change, and is allowed to believe it for a whole day.

## What is in the book?

| Record | Holds |
| A | the IPv4 address |
| AAAA | the IPv6 address |
| CNAME | "I am only another name for ..." |
| MX | where the mails go |
| NS | who is responsible for this name |
| TXT | free text, often to prove that the domain is yours |

## UDP or TCP?

Normally **UDP**, port 53. One short question, one short answer. A greeting with three steps would take longer than the question itself ([[transport]]).

If the answer is too big for one packet, it is asked again with TCP.

## Simply remember

- Root, then .com, then the server of the domain.
- The resolver runs for you and remembers.
- TTL is how long an old answer may live.
