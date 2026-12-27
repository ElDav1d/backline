# From a closed deal to the gig

A deal usually closes before anyone knows the exact times. Days before the gig, the organizer sets them and the supplier says again that they are coming. If they don't, the deal falls while there is still time for the plan B.

## Who takes part

| Who | Who they are | How the system knows them |
|---|---|---|
| **Organizer** | Sets the times and the last day to reconfirm | Signed in by email |
| **Supplier** | Reconfirms the times | Signed in by email: the session they opened when they were chosen, or a new code |

The rest of the bill is not part of the deal and cannot open it. The gig sheet tells them whether the piece is covered.

## What it is made of

```mermaid
erDiagram
  WANTED ||--o{ DEAL : "ends in"
  DEAL {
    time delivery_time
    time pickup_time
    datetime reconfirm_by
    datetime reconfirmed_at
    time reconfirmed_delivery_time
    time reconfirmed_pickup_time
    datetime cancelled_at
  }
```

The deal keeps the times twice: the ones there are, and the ones the supplier reconfirmed. Comparing them says whether something changed afterwards.

## What happens

```mermaid
sequenceDiagram
  actor O as Organizer
  participant S as noroadie
  actor R as Supplier

  O->>S: Sets delivery, pickup and the last day
  S-->>R: Email: reconfirm by that day
  alt Reconfirms in time
    R->>S: Reconfirms those two times
    Note over S: event deal_reconfirmed
    opt A time changes later
      O->>S: Changes it
      S-->>R: Email: new time, reconfirm it
      R->>S: Reconfirms again
      Note over S: event deal_reconfirmed
    end
  else The last day passes
    Note over S: The deal counts as cancelled
    Note over S: event deal_cancelled, by nobody
  end
```

If the organizer changes the times before the supplier has reconfirmed, the first email leaves again, with the new times and the new last day.

## The states of a closed deal

| State | Means | Leaves it when |
|---|---|---|
| `closed` | Accepted by both, without times | The organizer sets the times, or the day of the gig comes |
| `times_set` | Waiting for the supplier to reconfirm, for the first time or after a change | They reconfirm. If they never had, also when the last day passes |
| `reconfirmed` | The supplier has said yes to the times there are | A time changes, or the day of the gig comes |
| `gig_day` | It is the day, with nothing left to reconfirm | A time changes, or the day ends |
| `cancelled` | It will not be kept | It does not. Another wanted can be published |

Any of the first four also goes to `cancelled` when one of the parties cancels, and the day after the gig, to [the next page](4-the-day-after.md). Like the states of a wanted, they are worked out on each read.

## The events

| Event | Recorded when | The question it answers |
|---|---|---|
| `deal_reconfirmed` | The supplier reconfirms, each time | None for now: no query reads it |
| `deal_cancelled` | One party cancels, or the last day passes with no reconfirmation | How many deals fall, by whom, and how many days before the gig |

Nobody does anything when the last day passes, so the daily job is what records that cancellation, once, with the moment the day ended and no author. The deal had been cancelled since that moment, whether the job ran or not.

## The rules worth knowing

- **Only the supplier reconfirms.** The organizer doing it for them would say nothing.
- **They reconfirm the times they had in front of them.** If the organizer changed one meanwhile, it is refused and they see the new ones.
- **A deal reconfirmed once is never cancelled for silence.** If a time changes later there is no new deadline: the deal goes back to waiting, and the organizer is told to give them a call.
- **Going back to a time already reconfirmed asks for nothing.** No email leaves, and the deal is reconfirmed again. The email for that case is still to be designed ([#440](https://github.com/ElDav1d/backline/issues/440)).
- **If the email of the times cannot be sent, they are not set.**
- **A cancelled deal leaves the piece uncovered again.** The supplier no longer counts on the gig sheet or on the load lists. The page of a deal nobody reconfirmed names the plan B to the organizer; the gig sheet does not yet ([#78](https://github.com/ElDav1d/backline/issues/78)).
- **No email says that a deal fell because nobody reconfirmed it.** Whoever opens the deal reads it there. Which notices should come from a date is still open ([#14](https://github.com/ElDav1d/backline/issues/14)).
- **What the API allows and no screen offers yet: cancelling a deal** ([#78](https://github.com/ElDav1d/backline/issues/78)). Either party can, up to and including the day of the gig, and who did it and how many days before the gig stay in the event. It does not send the other party an email yet. Until then, they phone.

**Where it is in the code:** [`apps/api/app/domain/deal.py`](../../apps/api/app/domain/deal.py), [`apps/api/app/application/deal.py`](../../apps/api/app/application/deal.py), [`apps/api/app/application/facts.py`](../../apps/api/app/application/facts.py), [`.github/workflows/deadline-notices.yml`](../../.github/workflows/deadline-notices.yml) and [`specs/permissions.csv`](../../specs/permissions.csv).

---

Previous: [From a missing piece to a closed deal](2-from-a-missing-piece-to-a-closed-deal.md) · Next: [The day after](4-the-day-after.md)
