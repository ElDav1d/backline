# Preparing the gig

The bands on a bill share the big gear: a drum kit, a bass cabinet, an amp. One of them writes down what the gig needs, the bands say who provides each piece and whether it fits them, and each band ends up with the list of what goes in its van.

## Who takes part

| Who | Who they are | How the system knows them |
|---|---|---|
| **Organizer** | Someone from one of the bands. Creates the gig sheet and answers for the day, the venue and the contact | Signed in by email |
| **The rest of the bill** | Anyone with the link of the gig sheet. Describes pieces and says what fits their band | The link, and the name, band and role they declare |

## What it is made of

```mermaid
erDiagram
  GIG_SHEET ||--|{ BAND : "has on the bill"
  GIG_SHEET ||--o{ PIECE : needs
  BAND |o--o{ PIECE : provides
  PIECE ||--o{ BAND_DECISION : "is judged in"
  BAND ||--o{ BAND_DECISION : says
  GIG_SHEET {
    text link
    date gig_date
    text venue
    text contact_phone
  }
  PIECE {
    text name
    text specs
    text provided_by
  }
  BAND_DECISION {
    text decision
    text declared_by
    text declared_role
  }
```

A piece is provided by a band, by the venue or by nobody yet. A band says one of two things about a piece: `accepts_shared`, it will play with it, or `brings_own`, it carries its own. Each band has one answer per piece, and the last one counts.

## What happens

```mermaid
sequenceDiagram
  actor O as Organizer
  participant S as noroadie
  actor B as Another band

  O->>S: Creates the gig sheet: day, venue, bands
  S-->>O: The link of the gig sheet
  O-->>B: Shares the link
  B->>S: Says who they are: name, band, role
  Note over B,S: Kept on their device. No email, no password
  O->>S: Adds the pieces and who provides each
  B->>S: Adds or corrects pieces too
  B->>S: Says "it fits us" or "we bring ours"
  B->>S: Opens its load list
  S-->>B: What to load, and what not to
```

- **Creating the gig sheet needs a session.** Whoever has none is sent to sign in when they press the button, and the gig sheet is created with what they wrote when they come back.
- **Nothing here sends an email,** with one exception: covering a piece that is being asked for in public closes its "wanted" notice, and whoever replied is told that it is no longer wanted. That is in [the next page](2-from-a-missing-piece-to-a-closed-deal.md).

## The states of a piece

| The screen says | Means |
|---|---|
| Sin cubrir (uncovered) | Nobody provides it |
| Se busca (wanted) | It is asked for in public, and still admits replies |
| Nadie respondió (nobody replied) | The deadline passed without a single reply |
| Cubierta (covered) | A band or the venue provides it, or someone rents it to the bill with a closed deal |
| Viaja (travels) | Nobody provides it for everyone, and a band brings its own |

A gig has everything solved when each of its pieces is covered or travels. They are worked out on each read, and not stored.

## The load list

It is worked out for one band at a time:

- **You load** what your band provides for everyone, and what it said it brings for itself.
- **You don't load** what another band or the venue provides, so that nobody carries it just in case.
- **A piece someone rents** with a closed deal is on nobody's list, whatever the bands had said before.
- **A piece nobody provides and no band brings** is on nobody's list either. The screen does not say so yet ([#268](https://github.com/ElDav1d/backline/issues/268)).

There is also a view of the day itself, with what to load, the times, the address and whom to call.

## The events

None. They start when a piece is asked for in public.

## The rules worth knowing

- **The link is the door.** Whoever has it reads the whole sheet, with its contact, and cannot be told apart from the rest of the bill. It cannot be guessed. It cannot be changed either if it leaks, which is one of the things to solve before opening to the public ([#137](https://github.com/ElDav1d/backline/issues/137)).
- **Anyone with the link can touch the pieces of any band,** because the server does not know whose band they are in. What stays written is the name they declared when they said what fits them.
- **Changing a piece clears what the bands said about it.** If its name, its specs or who provides it change, "it fits us" was said about something else. The screen does not warn of it yet ([#294](https://github.com/ElDav1d/backline/issues/294)).
- **While a piece is asked for in public, only the organizer covers it,** because covering it takes back a public request of the bill.
- **The organizer can copy a gig sheet for another night.** The copy brings the bands, the pieces with their specs and which band provides each one. The day, the venue and the city are asked for again, and the address, the contact and the times can be written too. It does not bring the "wanted" notices, the deals or what the bands said, and a piece the venue provided arrives with nobody providing it, because the venue may be another.
- **What the API allows and no screen offers yet:** the organizer can change the day of a gig. It has no ticket of its own.

**Where it is in the code:** [`apps/api/app/domain/gig_sheet.py`](../../apps/api/app/domain/gig_sheet.py), [`apps/api/app/application/gig_sheet.py`](../../apps/api/app/application/gig_sheet.py), [`apps/web/src/features/gig-sheet/model/load-list.ts`](../../apps/web/src/features/gig-sheet/model/load-list.ts), [`apps/web/src/features/gig-sheet/model/pieces.ts`](../../apps/web/src/features/gig-sheet/model/pieces.ts) and [`specs/permissions.csv`](../../specs/permissions.csv).

---

Next: [From a missing piece to a closed deal](2-from-a-missing-piece-to-a-closed-deal.md)
