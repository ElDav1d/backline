<picture>
  <source media="(prefers-color-scheme: dark)" srcset="contract-photo/brand/logo.dark.svg">
  <img src="contract-photo/brand/logo.light.svg" width="260" alt="noroadie">
</picture>

# backline

A web app for independent bands sharing a bill. It settles who brings each piece of shared gear to the show, and helps find someone in town to bring whatever nobody on the bill has. It comes from the stage: it is built by a musician who has lived this problem.

The product is called noroadie; the repository keeps its working name. Built by [David](https://github.com/ElDav1d), with Claude Code agents working on the tickets under guards he designed.

It is deployed and not yet open to the public. The screens, the documents, the decisions and the tickets are in Spanish.

| The gigs | The gig sheet | The "wanted" notice | The deal |
|---|---|---|---|
| <img src="docs/images/gigs.png" width="200" alt="List of upcoming gigs: Murcia and Alicante have everything solved, and Valencia is missing one piece."> | <img src="docs/images/gig-sheet.png" width="200" alt="Gig sheet of a venue in Alicante: one piece of three is missing, the bass cabinet, which is asked for in public until 10 January. A band on the bill provides the drum kit and the guitar combo."> | <img src="docs/images/wanted.png" width="200" alt="Public page asking for a bass cabinet in Alicante, with its specs, the day, the venue, the last day to reply and a button to reply."> | <img src="docs/images/deal.png" width="200" alt="A reconfirmed deal, as the person renting out the bass cabinet reads it: 40 euros in hand, the times of delivery and pickup, the address and whom to call."> |

The bands, the venues and the people in the captures are invented.

## What it does today

Only what is merged in `main`.

```mermaid
flowchart TB
  wanted["<b>Wanted</b>"]
  chosen["<b>Chosen</b>"]
  closed["<b>Deal closed</b>"]
  ready["<b>Reconfirmed</b>"]
  planb["<b>Plan B</b>"]

  wanted -->|"someone in town replies,<br/>the organizer chooses"| chosen
  chosen -->|"cannot bring it"| wanted
  chosen -->|"accepts"| closed
  closed -->|"the organizer sets the times,<br/>the supplier reconfirms"| ready
  wanted -->|"deadline passes"| planb
  closed -->|"no answer in time"| planb
```

- A "wanted" notice asks for a piece nobody on the bill has. It is published with a deadline and a plan B, so the band always knows what it will play with.
- The day after the gig, each side says whether the other kept the deal.

Each journey links to how it works inside, with its rules, its states and its emails. They are all in [`docs/flows/`](docs/flows/).

- **[Prepare the gig](docs/flows/1-preparing-the-gig.md).** Create its sheet, share the link, say who provides each piece and what fits each band, and see each band's load list.
- **[Find a missing piece](docs/flows/2-from-a-missing-piece-to-a-closed-deal.md).** Publish a "wanted" notice, get replies from people without an account, choose one and close the deal.
- **[Get to the gig](docs/flows/3-from-a-closed-deal-to-the-gig.md).** Set the times and reconfirm them. A deal nobody reconfirms in time is cancelled.
- **[The day after](docs/flows/4-the-day-after.md).** Each side marks how it went.
- **[Get in](docs/flows/5-getting-in.md)** by email, with no password, and see all your gigs in a list with what each one is missing.
- **[Read without signal](docs/flows/6-reading-without-signal.md)** what was already opened.

One command loads the [example gigs](docs/agents/server.md) of the captures: three dates in a row.

**Still missing:** cancelling a deal from the screen ([#78](https://github.com/ElDav1d/backline/issues/78)), keeping what you were writing when the signal drops ([#79](https://github.com/ElDav1d/backline/issues/79)), copying an earlier gig sheet ([#64](https://github.com/ElDav1d/backline/issues/64)) and a message ready to send by hand ([#84](https://github.com/ElDav1d/backline/issues/84)). Everything to solve before opening to the public is in [#137](https://github.com/ElDav1d/backline/issues/137).

## How the agents work

The rules are in [`AGENTS.md`](AGENTS.md) and the guides in [`docs/agents/`](docs/agents/).

1. **Launch.** `pnpm agents:launch <ticket>` gives the agent its own branch and the guides to open first.
2. **Work behind [hooks](docs/agents/guards.md).** They refuse to merge, push to `main`, read a secret or write to a protected path, and do not let a session stop while its checks are red.
3. **CI.** It checks each part the pull request touches, rejects disabled tests, runs mutants of the permission rules and plays the demo in a real browser.
4. **External review in the cloud.** A separate session reviews it before it reaches David.
5. **David reviews and merges by hand.** No agent merges.
6. **After the merge,** CI deploys and runs end-to-end tests against what was deployed.

## The rules David decides

The riskiest rules are tables, not code: [who may do what](specs/permissions.csv), [what a public page may show](specs/public_page.csv) and [what the event queries count](specs/fact_queries.csv). Each row is a case with its reason, and no agent may edit them: a hook blocks the write and CI rejects the pull request unless David wrote the change by hand. One row of the permission matrix:

```csv
who,action,state,allowed,why
replier,read_gig_sheet,any,no,"Responder a un «se busca» no abre la hoja, que lleva nombres y un contacto"
```

Someone who replies to a "wanted" notice cannot open the gig sheet, because it carries names and a contact. How specifications work: [`docs/agents/specs.md`](docs/agents/specs.md).

## Stack and structure

```mermaid
flowchart TB
  phone["<b>Phone or laptop</b><br/>the browser"]
  web["<b>Web</b><br/>Next.js, Vercel"]
  clock["<b>Daily job</b><br/>GitHub Actions"]
  api["<b>API</b><br/>FastAPI, Render"]
  db[("<b>Database</b><br/>PostgreSQL, Neon")]
  mail["<b>Email</b><br/>Resend"]

  phone --> web
  web --> api
  clock --> api
  api --> db
  api --> mail
```

- **Phone or laptop.** It keeps what was opened, so a gig sheet can be read again without signal. It only talks to the web.
- **Web.** The screens and the public pages. It holds no business rule: it passes each call on to the API.
- **API.** Where the rules live: who may do what, in which state, and until when.
- **Database.** Only the API reaches it, with SQL written by hand.
- **Email.** Sign-in codes, new replies, deals and their times.
- **Daily job.** Asks the API to tell whoever organizes when a "wanted" notice ran out with no deal.

| Part | Folder | Stack |
|---|---|---|
| Web | `apps/web/` | Next.js, React, TanStack Query, Serwist, Vitest |
| UI components | `packages/ui/` | React, Storybook, design tokens |
| API | `apps/api/` | Python, FastAPI, PostgreSQL, Alembic, pytest, mutmut |
| Executable specifications | `specs/` | CSV tables, run by pytest |
| Approved design | `contract-photo/` | Tokens, spec sheets and captures, from Penpot |
| End to end | `e2e/` | Playwright |
| Guards and launcher | `.claude/hooks/`, `.githooks/`, `.github/`, `scripts/agents/` | TypeScript run by Node |

To start in a fresh clone: `nvm use`, `pnpm install` and `pnpm check`. The API tests need Docker running.

## From problem to code

- **Discovery.** [`docs/discovery/`](docs/discovery/) goes from the problem to the build plan. The decisions are in [`docs/adr/`](docs/adr/), and the domain language in [`GLOSSARY.md`](GLOSSARY.md).
- **Specified first.** The MVP is [a specification](https://github.com/ElDav1d/backline/issues/5) split into tickets with acceptance criteria.
- **Designed first.** Every screen is prototyped in Penpot before any code, and its approved design lands in [`contract-photo/`](contract-photo/).

## Status

Started in December 2026. Every step of the first demo, on 31 December, is in `main`, and CI plays its script on the pull requests that touch the product. Until then: fixes, a manual accessibility pass ([#82](https://github.com/ElDav1d/backline/issues/82)) and a rehearsal on two phones ([#87](https://github.com/ElDav1d/backline/issues/87)). What the demo covers is in [`docs/discovery/03-solucion.md`](docs/discovery/03-solucion.md), with one change: whoever rents the piece opens the "wanted" notice by its public link, because the city board that document names is not built.
