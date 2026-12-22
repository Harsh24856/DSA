Three kinds of "having". You have a **dentist**: you visit them now and then. A football team has **players**: if the team is dissolved, the players still exist. A house has **rooms**: if the house is torn down, the rooms are gone too. In code these are three different relationships, and the only question is: **who dies with whom?**

## The three

| Relationship | Meaning | If the whole dies ... | Example |
| **Association** | knows, uses | nothing happens | patient and dentist |
| **Aggregation** | has, but does not own | the parts live on | team and players |
| **Composition** | has and owns | the parts die too | house and rooms |

From top to bottom the bond gets closer.

!diagram

## How do you see it in the code?

Look at **who creates the part**.

```cpp
struct Player {
    string name;
    ~Player() { cout << name << " gone\n"; }
};
struct Team {
    vector<Player*> players;
    ~Team() { cout << "team gone\n"; }
};
struct Room {
    string name;
    ~Room() { cout << name << " gone\n"; }
};
struct House {
    Room kitchen{"kitchen"};
    ~House() { cout << "house gone\n"; }
};

int main() {
    Player p{"Virat"};
    {
        Team t;
        t.players.push_back(&p);
    }
    cout << p.name << " still plays\n";
    {
        House h;
    }
    cout << "end\n";
}
```
```out
team gone
Virat still plays
house gone
kitchen gone
end
Virat gone
```

| Code | Relationship |
| `vector<Player*>` | the team only has **addresses**. The player was created outside: aggregation |
| `Room kitchen` | the room is **inside** of the house. Created and destroyed with it: composition |

The output proves it. The team dies, Virat still plays. The house dies, and the kitchen right with it.

!flow

In Java the same question: is the part passed in from outside (`new Team(players)`), or does the class create it itself (`this.kitchen = new Room()`) and never give it away?

> Passed in: aggregation. Created inside: composition.

?? An Order has OrderLines ("2 pens, 1 book"). The order is deleted. What are the lines?
* Composition, a line without an order makes no sense
- Aggregation, the lines can live on
- Association
= Would you keep "2 pens" without knowing for which order? No. The products themselves, however, live on.

## "is a" and "has a"

- **is a**: inheritance. A dog is an animal.
- **has a**: one of the three above. A car has an engine.

When in doubt, take "has a". A car can get a new engine while it is running. It cannot get a new parent class ([[inheritance]]).

## In the UML diagram

- Association: a simple line.
- Aggregation: an **empty** diamond at the whole.
- Composition: a **filled** diamond at the whole.

To remember: filled means full responsibility.

## Why does it matter?

Because it tells you who cleans up. In C++: composition as a value or `unique_ptr`, aggregation as a plain pointer or reference that you do not delete. In a database: composition is `ON DELETE CASCADE`, aggregation is `SET NULL`.

## What to remember for interviews

- Ask: does the part survive without the whole?
- Aggregation yes, composition no.
- Empty diamond, filled diamond.
