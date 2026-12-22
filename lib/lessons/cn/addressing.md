A phone number has an area code and a number. The area code tells which city, the rest which phone. An **IP address** works in the same way, only that the border between the two parts can be moved.

## What is written there?

192.168.1.10. Four numbers, each from 0 to 255. Why 255? Because each one has 8 bits, and $2^8 = 256$ possibilities, counting from 0. Four times 8 bits is 32 bits.

## The /24: where is the border?

192.168.1.10**/24** says: the first 24 bits are the network, the rest is the device.

24 bits are the first three numbers. So:

- Network: 192.168.1
- Device: 10

All who begin with 192.168.1 are neighbours and can talk directly. Everybody else is reached through the router.

### How many devices fit?

There are 32 - 24 = 8 bits left. $2^8 = 256$ addresses. Two are not allowed for devices:

- the first (.0) is the name of the network
- the last (.255) means "to all" (broadcast)

256 - 2 = 254. As a formula, for /n:

$$ \text{devices} = 2^{32-n} - 2 $$

| Prefix | Bits left | Devices |
| /24 | 8 | 254 |
| /25 | 7 | 126 |
| /26 | 6 | 62 |
| /27 | 5 | 30 |
| /30 | 2 | 2 |

> One more in the prefix halves the network.

## Dividing a network by hand

You have 192.168.1.0/24 and need 5 departments with 25 devices each.

1. How many bits for 5 networks? 2 bits make 4, too few. 3 bits make 8. So 3 bits.
2. New prefix: 24 + 3 = 27.
3. Are there enough devices? 5 bits left, 32 - 2 = 30. More than 25, good.
4. Each network has 32 addresses, so they begin at .0, .32, .64, .96, .128 and so on.

### In which network is .77?

Look for the biggest beginning that is not above 77: 0, 32, **64**, 96. So 192.168.1.64/27. It goes up to .95, and .95 is the broadcast.

!lab

?? In which /26 network is 10.0.0.130?
* 10.0.0.128
- 10.0.0.0
- 10.0.0.64
= A /26 has 64 addresses: 0, 64, 128, 192. The biggest one not above 130 is 128.

## Private addresses and NAT

In your home you surely have an address like 192.168.x.x. Your neighbour too, perhaps exactly the same one. How can this work?

These ranges are **private**. They do not exist on the Internet:

- 10.0.0.0/8
- 172.16.0.0/12
- 192.168.0.0/16

Your router has one real address. When you send something, it writes its own on the envelope and remembers in a list: "port 5001 belongs to the laptop". When the answer comes to port 5001, it knows where it goes. This is **NAT**, like a receptionist in a hotel with one phone number for all rooms.

It was invented because $2^{32}$ is only about 4.3 billion addresses, less than there are people. **IPv6** has 128 bits. That is enough for ever.

## How does a device get its address? DHCP

You come into the café and connect. Four sentences are exchanged:

1. **Discover**: "Is there anybody who gives out addresses?" (shouted to all)
2. **Offer**: "I have 192.168.1.23 for you."
3. **Request**: "Yes, I will take it."
4. **Ack**: "Good, it is yours for one day."

Remember **DORA**.

## From IP to MAC: ARP

The laptop knows the IP of the printer, but for the cable it needs the MAC address. So it shouts into the room: "Who has 192.168.1.50?" The printer answers: "Me, my MAC is ...". The laptop remembers it for a few minutes. That is **ARP**.

## Simply remember

- The number after the slash: how many bits are the network.
- Devices: 2 to the power of the rest, minus 2.
- NAT: many inside, one address outside.
- DHCP gives addresses, ARP finds the MAC.
