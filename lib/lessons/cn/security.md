You write a postcard. The postman can read it. He could also cross something out. Or somebody else writes a card and signs with your name. Three dangers: **reading along, changing, pretending**. Almost everything in network security is an answer to one of these three.

## Two kinds of locks

:::
#### Symmetric
One key, for locking and for opening. Very fast. Problem: how do I give you the key without somebody copying it?
#### Asymmetric
Two keys that belong together. The **public** one you give to everybody, the **private** one never. What one locks, only the other opens. Solves the problem, but is slow.
:::

The asymmetric one is like an open padlock that you hand out. Anybody can snap it shut. Only you have the key.

### HTTPS takes both

1. Asymmetric at the beginning, to agree on a key and to prove who the server is.
2. Then symmetric for all the data, because it is fast.

> The slow lock carries the key for the fast one.

## Encrypting, signing, hashing

| What | Protects against | How |
| Encrypting | reading along | only the receiver can open it |
| Hash | changing | a short fingerprint of the content |
| Signature | pretending | fingerprint, locked with my **private** key |

With a signature the keys are used the other way round: I lock with my private one, and everybody can check with my public one. Nobody else could have done it.

?? You want to send me a secret. Which key do you use?
* My public key
- My private key
- Your private key
= Everybody may lock it for me, only I can open it. With your private key you would sign, not hide.

## The well-known attacks

**Man in the middle.** Somebody sits between you and the bank and passes everything on. Defence: TLS with a certificate. If the browser warns you, believe it.

**SYN flood.** The attacker says hello a thousand times and never answers. The server waits with a thousand open connections. Defence: **SYN cookies**, the server remembers nothing until the third step comes.

**DDoS.** A hundred thousand machines ask at the same time. Defence: spread it (CDN), limit it (rate limiting).

**DNS spoofing.** A forged phone book: the name of the bank with the address of the thief.

**CSRF.** You are logged in to the bank. In another tab you open a funny page, and it secretly sends a form to the bank. Your browser politely attaches your cookie. The bank thinks: that is you.

!flow

Defence: a secret token in every form that the other page cannot know. And cookies with `SameSite`, which are not sent from other pages.

!diagram

## Firewall, proxy, VPN

| Thing | Picture | What it does |
| Firewall | a doorman with a list | lets through or not, by address and port |
| Proxy | somebody who goes shopping for you | the shop sees only them |
| VPN | a private tunnel | everything goes encrypted to one place, and out from there |

A **reverse proxy** stands on the other side: it goes for the server. That is how Nginx or Cloudflare works.

## Simply remember

- Three dangers: reading, changing, pretending.
- Public key locks, private key opens. For a signature the other way round.
- HTTPS: asymmetric for the start, symmetric for the rest.
- CSRF uses your own cookie against you.
