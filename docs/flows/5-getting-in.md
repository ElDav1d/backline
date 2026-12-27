# Getting in

There are no passwords and no sign-up. A person proves that an email address is theirs only when they commit to something, like creating a gig sheet or closing a deal. Everything before that is open, because each step in between makes it less likely that someone replies.

## Who takes part

| Door | Who uses it | What it proves |
|---|---|---|
| **A code or a link by email** | Whoever organizes, and a supplier who comes back | That the address is theirs |
| **The link of "you have been chosen"** | The supplier, the first time | The same, without asking for a code |
| **The link of the gig sheet** | The rest of the bill | Only that someone gave it to them |

Reading a "wanted" notice and replying to it need no door at all.

## What it is made of

```mermaid
erDiagram
  SIGN_IN_CODE |o--o{ SESSION : opens
  DEAL |o--o| SIGN_IN_CODE : "has as its link"
  SIGN_IN_CODE {
    text email
    text code_digest
    text link_digest
    int attempts
    datetime used_at
  }
  SESSION {
    text token_digest
    text email
    datetime last_used_at
  }
```

A code and the link sent with it open one session between the two. The link of "you have been chosen" opens one each time it is used, while the deal waits.

There is no user table: an address is all there is. The code, the links of the emails and the session are stored as digests, so reading the database is not enough to get in. The link of a gig sheet is stored as it is, because the list of gigs has to build its address.

## What happens

```mermaid
sequenceDiagram
  actor P as Person
  participant S as noroadie

  P->>S: Writes their email
  S-->>P: Email: a 6-digit code and a link
  alt Writes the code
    P->>S: The code
  else Opens the link
    P->>S: Presses "Entrar"
  end
  S-->>P: A session, and back to what they were doing
```

With the email that says they were chosen it is shorter:

```mermaid
sequenceDiagram
  actor R as Supplier
  participant S as noroadie

  S-->>R: Email: you have been chosen
  R->>S: Opens its link
  alt The deal still waits for them
    S-->>R: A session, and the deal to accept
  else It no longer does
    S-->>R: Why, or that the link is no longer valid
  end
```

With the link of a gig sheet there is no session: the browser asks for a name, a band and a role once, and keeps them on the device.

## The states of a code

| State | Means |
|---|---|
| Valid | Sent less than 10 minutes ago, not used, with tries left |
| Used | It opened a session, with the code or with the link: they are worth one use between the two |
| Out of tries | Five wrong ones |
| Expired | Ten minutes have passed |

Asking for another code leaves the previous one without use. The link of that earlier email still works until it expires, is used or its code runs out of tries.

## The events

None.

## The rules worth knowing

- **A session lasts 30 days from its last use,** in a cookie that the scripts of the page cannot read.
- **The answer is the same whether the address was known or not,** so nobody can find out who uses the product.
- **Everything has a ceiling.** Five codes an hour for an address and 20 from the same origin, so that nobody sends email to strangers through the product. Ten wrong tries in 24 hours for an address, so that nobody guesses a code by asking for more.
- **The link of "you have been chosen" works until they accept or the deadline passes,** as many times as needed. It stops before if the choice is withdrawn or they say they cannot bring it. After accepting they get in with a code, like everyone else.
- **The IP address of whoever asks for a code is erased by the daily job** once it is a day old. It is there only for the ceiling.
- **Who may do what is decided on the server,** on every request, from the permission matrix. The web only shows or hides buttons.
- **What the API allows and no screen offers yet:** signing out ([#137](https://github.com/ElDav1d/backline/issues/137)).

**Where it is in the code:** [`apps/api/app/domain/sign_in.py`](../../apps/api/app/domain/sign_in.py), [`apps/api/app/domain/session.py`](../../apps/api/app/domain/session.py), [`apps/api/app/application/sign_in.py`](../../apps/api/app/application/sign_in.py), [`apps/api/app/domain/permissions.py`](../../apps/api/app/domain/permissions.py) and [`docs/adr/0001-identidad-al-comprometerse.md`](../adr/0001-identidad-al-comprometerse.md), which explains why.

---

Previous: [The day after](4-the-day-after.md) · Next: [Reading without signal](6-reading-without-signal.md)
