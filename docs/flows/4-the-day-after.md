# The day after

The gig is over and the piece is back with its owner. Each side of the deal says whether the other one kept it. Today it is only stored: it is the first stone of a reputation, and it starts with the first deal.

## Who takes part

| Who | What they say | How the system knows them |
|---|---|---|
| **Organizer** | Whether the supplier brought the piece, on time and as described | Signed in by email |
| **Supplier** | Whether the bill paid, was on time and gave the piece back as it was | Signed in by email |

## What it is made of

```mermaid
erDiagram
  DEAL {
    text organizer_outcome
    list organizer_outcome_reasons
    text organizer_outcome_note
    text supplier_outcome
    list supplier_outcome_reasons
    text supplier_outcome_note
  }
```

There is no new entity: each deal keeps two outcomes, one from each party. An outcome is `fulfilled` or `failed`.

## What happens

```mermaid
sequenceDiagram
  actor O as Organizer
  participant S as noroadie
  actor R as Supplier

  Note over S: The day after the gig begins
  O->>S: Opens the list of gigs
  S-->>O: Did the supplier keep the deal?
  O->>S: Yes, or no and why
  Note over S: event outcome_marked, by the organizer
  R->>S: Opens the deal from an earlier email
  S-->>R: Did the bill keep the deal?
  R->>S: Yes, or no and why
  Note over S: event outcome_marked, by the supplier
```

The two are independent: either can come first, and either can be missing. No email asks for them. The list of gigs reminds the organizer, and the supplier has only the link of their emails, because that list shows the gigs one organizes ([#137](https://github.com/ElDav1d/backline/issues/137)).

## The states

| State | Means | Leaves it when |
|---|---|---|
| `after_gig` | The gig is over and this party has not said anything | They mark the outcome |
| `outcome_marked` | This party has marked it | It does not |

Each party has its own: a deal can be `outcome_marked` for one and `after_gig` for the other. A cancelled deal reaches neither.

## The events

| Event | Recorded when | The question it answers |
|---|---|---|
| `outcome_marked` | A party marks the outcome | How many closed deals are kept, how many fail and how many nobody marks |

It holds who marked and what, never the reasons or the note. One "failed" from either party is enough to count the deal as failed. The three queries over the events are written, and nothing in the product runs them yet ([#137](https://github.com/ElDav1d/backline/issues/137)).

## The rules worth knowing

- **It opens the day after the gig, at the venue's time,** with the piece already picked up, and it does not close.
- **It is marked once and cannot be changed.** The screen says so before.
- **Neither party sees what the other one said,** and nobody else does.
- **"Failed" needs a reason,** from a closed list that is different for each party, and admits a note. For the organizer: the piece was not brought, arrived late, was not as described or did not work well. For the supplier: they were not paid, the piece came back damaged, or the bill was not on time. Both have "another reason".
- **A cancelled deal has no outcome.** The cancellation already says who and when, and marking on top would let whoever cancelled judge the other party.

**Where it is in the code:** [`apps/api/app/domain/deal.py`](../../apps/api/app/domain/deal.py), [`apps/api/app/application/deal.py`](../../apps/api/app/application/deal.py), [`apps/api/app/application/facts.py`](../../apps/api/app/application/facts.py), [`apps/web/src/features/deal/model/deal-outcome.ts`](../../apps/web/src/features/deal/model/deal-outcome.ts), [`specs/permissions.csv`](../../specs/permissions.csv) and [`specs/fact_queries.csv`](../../specs/fact_queries.csv).

---

Previous: [From a closed deal to the gig](3-from-a-closed-deal-to-the-gig.md) · Next: [Getting in](5-getting-in.md)
