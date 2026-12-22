A vending machine has buttons outside and the cash box inside. You press, you pay, you get a drink. Imagine the cash box was open and everybody would take out their own change. It would go wrong on the first day. **Encapsulation** means: the cash box stays closed.

## Without protection

```text
account.balance = -500;
```

Any line in the whole program may do this. Nobody checks. If the balance is wrong one day, you have to search everywhere.

## With protection

```cpp
class Account {
    int balance = 0;                       // private
public:
    bool deposit(int amount) {
        if (amount <= 0) return false;
        balance += amount;
        return true;
    }
    bool withdraw(int amount) {
        if (amount <= 0 || amount > balance) return false;
        balance -= amount;
        return true;
    }
    int getBalance() const { return balance; }
};

int main() {
    Account a;
    a.deposit(100);
    cout << a.withdraw(30) << "\n";
    cout << a.withdraw(500) << "\n";
    cout << a.getBalance() << "\n";
}
```
```out
1
0
70
```

| Line | Why |
| `int balance` without public | in a C++ class, everything is private if you say nothing |
| `amount > balance` | the guard: not more than there is |
| `getBalance() const` | reading is allowed, and `const` promises: I change nothing |

100 - 30 = 70. The 500 were refused, and the balance is still right.

!flow

The rule "the balance is never below 0" is an **invariant**. It is now guarded at one place. If it is ever broken, you know in which class to look.

> Private data, public methods that guard the rules.

## The false friend: getters and setters

```text
private int balance;
public void setBalance(int b) { balance = b; }
```

Is this encapsulated? It looks like it. But everybody can still write -500. You have only built a detour.

Do not ask "how do I give access to the field?" but "what does the user want to **do**?" They do not want to set a balance. They want to deposit and withdraw.

?? Which class is better encapsulated?
* One with withdraw(amount) that checks the balance
- One with getBalance and setBalance
- One with a public balance and a comment "do not touch"
= Only the first one protects the rule. The second lets every value through.

## Who may see what?

| Word | Java | C++ |
| `private` | only the class | only the class and its friends |
| nothing | the same package | in a class it means private |
| `protected` | children, and the same package | children |
| `public` | everybody | everybody |

!diagram

Rule of thumb: begin with private. Open only what you must.

### Two C++ details

- `struct` and `class` are almost the same. The only difference: in a struct everything is public if you say nothing, in a class private.
- `friend` gives **one** particular function or class access to the private things. Like a neighbour with a spare key. Useful for `operator<<`, but use it rarely. Java does not have it.

## What do you gain?

You can change the inside without anybody noticing. Today `balance` is an int. Tomorrow you calculate it from a list of transactions. As long as `getBalance()` still works, no other code has to change.

## What to remember for interviews

- Private data plus methods that keep the rules.
- A setter without a check is not protection.
- Start with private, open only what is needed.
