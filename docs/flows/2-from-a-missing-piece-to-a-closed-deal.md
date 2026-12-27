# From a missing piece to a closed deal

Nobody on the bill has a piece the gig needs. The organizer asks for it in public, someone in town offers theirs, and the two close a deal. Until it closes, the band has a plan B.

## Who takes part

| Who | Who they are | How the system knows them |
|---|---|---|
| **Organizer** | Created the gig sheet. Publishes, chooses and pays | Signed in by email |
| **The rest of the bill** | Anyone with the link of the gig sheet. The API lets them read the replies, not choose; no screen takes them there yet ([#343](https://github.com/ElDav1d/backline/issues/343)) | The link |
| **Supplier** | Has the piece and rents it | Nobody asks who they are to reply. They are identified when they open the email saying they were chosen |

## What it is made of

```mermaid
erDiagram
  GIG_SHEET ||--o{ PIECE : needs
  PIECE ||--o{ WANTED : "is asked for in"
  WANTED ||--o{ REPLY : gets
  REPLY ||--o{ DEAL : "is chosen in"
  WANTED {
    date deadline
    text plan_b
  }
  REPLY {
    text piece
    money price
    email email
  }
  DEAL {
    time organizer_accepted_at
    time supplier_accepted_at
  }
```

Choosing a reply creates a deal, already accepted by the organizer. It is closed when the supplier accepts it too. Choosing another reply creates another deal, and the first one is kept as withdrawn.

## What happens

```mermaid
sequenceDiagram
  actor O as Organizer
  participant S as noroadie
  actor R as Supplier

  O->>S: Publishes the wanted: deadline and plan B
  Note over S: event wanted_published
  O-->>R: Shares its public link
  R->>S: Replies: piece, specs, price, email
  Note over S: event reply_received
  S-->>O: Email: new reply
  O->>S: Chooses the reply
  Note over S: event reply_chosen
  S-->>R: Email: you have been chosen
  alt Accepts
    R->>S: Accepts, with name and phone
    Note over S: event deal_closed
    S-->>O: Email: what was agreed
    S-->>R: Email: what was agreed
  else Cannot bring it
    R->>S: Declines
    S-->>O: Email: choose another reply
  end
```

Four more emails leave when it does not go that way:

| Email | To | When |
|---|---|---|
| The choice was withdrawn | Whoever had been chosen | The organizer takes the choice back, or chooses another reply, before they accept |
| Deal with someone else | Everyone else who replied | The deal closes with another reply |
| No longer wanted | Everyone who replied | The organizer closes the wanted without choosing, or covers the piece |
| No deal, plan B enters | Organizer | The deadline passed with no deal. A daily job sends it, once per wanted |

## The states of a wanted

| State | Means | Leaves it when |
|---|---|---|
| `open` | Published, no replies | Someone replies |
| `replied` | Has replies, none chosen | The organizer chooses one |
| `chosen` | Waiting for the supplier to accept | They accept, decline, or the organizer changes their mind |
| `closed` | There is a deal, or the organizer closed it | It does not. Another one can be published if the piece is still uncovered |
| `expired` | The deadline passed with no deal: plan B | It does not. Another one can be published |

From `open`, `replied` or `chosen`, it goes to `expired` when the deadline passes, and to `closed` when the organizer closes it or covers the piece. No job changes these states: they are worked out on each read, from the dates and the clock.

## The events

| Event | Recorded when | The question it answers |
|---|---|---|
| `wanted_published` | It is published | How many get a reply, and how long the first one takes |
| `reply_received` | Someone replies | The same |
| `reply_chosen` | The organizer chooses | How many choices end in a deal |
| `deal_closed` | The supplier accepts | The same, and how many deals are kept |

An event holds no name, phone or email.

## The rules worth knowing

- **Only the organizer chooses,** because they answer for the deal: they pay, and they respond if something breaks.
- **Contacts are given step by step.** The public page has no field for names or phones. The supplier learns who organizes when they are chosen, and whom to call once they accept. The organizer never sees the address of a reply.
- **Two people acting at once cannot break it.** Replying, choosing, accepting and closing take the same lock on the wanted.
- **If the email of a reply or of a choice cannot be sent, nothing is saved** and the person tries again. A closed deal is different: it stays closed even if its email fails.
- **When the deal closes, whoever else replied is told,** unless they had already declined, and their addresses are deleted. So are their replies, except one that had been chosen before.
- **The deadline falls between today and the day of the gig,** and the plan B is chosen before publishing: a band, the venue, or something else to play with. When the deadline passes, the gig sheet says which plan B enters. It does not change who provides the piece, so the load list of that band does not include it yet.
- **The organizer can move the deadline and the plan B while it admits replies.** The API also lets them rename the piece they ask for, only until someone replies. No screen offers that, and it has no ticket.
- **A wanted takes 20 replies and 20 choices at most,** because each one sends an email. Both numbers are provisional.

**Where it is in the code:** [`apps/api/app/domain/wanted.py`](../../apps/api/app/domain/wanted.py), [`apps/api/app/domain/deal.py`](../../apps/api/app/domain/deal.py), [`apps/api/app/application/wanted.py`](../../apps/api/app/application/wanted.py), [`apps/api/app/application/deal.py`](../../apps/api/app/application/deal.py), [`apps/api/app/application/wanted_emails.py`](../../apps/api/app/application/wanted_emails.py) and [`specs/permissions.csv`](../../specs/permissions.csv).

---

Previous: [Preparing the gig](1-preparing-the-gig.md) · Next: [From a closed deal to the gig](3-from-a-closed-deal-to-the-gig.md)
