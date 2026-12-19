# backline

A web app for independent bands sharing a bill. It settles who brings each piece of shared gear to the show, and helps find someone in town to bring whatever nobody on the bill has. It comes from the stage: it is built by a musician who has lived this problem. The name is provisional.

Built by [David](https://github.com/ElDav1d), with Claude Code agents working on the tickets under guards he designed.

Work in progress: started in December 2026, with a first demo planned for 31 December. There is no live demo to link yet; this page will link it as soon as it is in production. The documents, the decisions and the tickets are in Spanish.

## What it does today

Only what is merged in `main`. Each line is a journey you can follow in the app.

- **Identify yourself by email**, with a link or a code, with the three error states of the code step and how many attempts are left after a wrong one.
- **Create the sheet of a gig and open it by its link.** The link is the door: whoever has it gets in.
- **The pieces of the sheet and who provides each one.**
- **Change a piece** the sheet already has.
- **Read again without signal what was opened.** Only proved so far on two example screens (a service worker, tested in a real browser), not yet on the gig sheet.
- **The server decides who may do what.** Its routes follow the permission matrix, and the web talks to it through a stored contract that the checks keep in step.

What is still missing for the MVP, ticket by ticket, is in [#189](https://github.com/ElDav1d/backline/issues/189): the "wanted" notice for a piece nobody covers, replying to it, the deal between the two sides, the board of a city, the list of your gigs and the example gig for the demo.

## How the agents work

A ticket goes from the issue to a merged pull request like this. The rules are in [`AGENTS.md`](AGENTS.md) and the guides in [`docs/agents/`](docs/agents/).

1. **Launch.** `pnpm agents:launch <ticket>` refuses a ticket that is not ready or is blocked, creates its own branch and working copy, and tells the agent which guides to open first.
2. **Work behind hooks.** Claude Code hooks refuse to merge, push to `main`, force a push, skip git hooks or read a secret, and refuse writes to protected paths. After each edit they run the formatter and the linter, and they do not let a session stop while the checks of the parts it touched are red. After three red attempts the ticket is handed back to David with `agent-stuck`. See [`docs/agents/guards.md`](docs/agents/guards.md).
3. **Pull request and CI.** CI runs the checks of each part the PR touches, rejects a change to a protected path outside its ticket type, rejects any disabled test, and runs the mutants of the permission rules. For a UI change it posts the captures of each story next to the captured design, side by side, in the PR.
4. **External review in the cloud.** Before the PR reaches David, a separate cloud session reviews it, with its own model, and leaves findings with file and line. The launcher resumes the agent to fix the blocking ones. David marks each finding as real or false, and a weekly summary measures the precision.
5. **David reviews and merges by hand.** No agent merges.
6. **After the merge.** CI ticks the acceptance criteria the PR met, deploys, and runs end-to-end tests against what was deployed. Every night it also runs the mutants of the whole server domain.

Every run is recorded (ticket, model, cost, time, hooks that stopped it), and `pnpm agents:summary` turns the record into weekly numbers.

## The rules David decides

The riskiest rules are tables, not code. Each row is a case, a test is generated from each row, and no agent may edit them: a hook blocks the write and CI rejects any PR that touches them unless it is a specification ticket with a commit made by David by hand.

- [`specs/permissions.csv`](specs/permissions.csv): who may do what, in which state, and why.
- [`specs/public_page.csv`](specs/public_page.csv) and [`specs/public_page_decoys.csv`](specs/public_page_decoys.csv): what a public page may show, checked against decoy names, phones and emails loaded into the database.

One row of the permission matrix:

```csv
who,action,state,allowed,why
replier,read_gig_sheet,any,no,"Responder a un «se busca» no abre la hoja, que lleva nombres y un contacto"
```

Someone who replies to a "wanted" notice cannot open the gig sheet, because it carries names and a contact. If the code ever says otherwise, the test named after that row fails. The permissions table is not yet connected to the server code ([#116](https://github.com/ElDav1d/backline/issues/116)); that connection is a specification ticket for David. How specifications work: [`docs/agents/specs.md`](docs/agents/specs.md).

## Stack and structure

| Part | Folder | Stack |
|---|---|---|
| Web | `apps/web/` | Next.js and React, TanStack Query, Serwist (service worker), Vitest |
| UI components | `packages/ui/` | React, Storybook, the design tokens in two themes |
| API | `apps/api/` | Python and FastAPI, SQL by hand on PostgreSQL, Alembic, pytest, mutmut |
| Executable specifications | `specs/` | CSV tables, run by `apps/api/tests/specs/` |
| Approved design | `contract-photo/` | Tokens, a spec sheet and a capture of each state, from Penpot |
| End to end | `e2e/` | Playwright, after every deploy |
| Guards and launcher | `.claude/hooks/`, `.githooks/`, `.github/`, `scripts/agents/` | TypeScript run by Node, no build |
| Documents | `docs/` | Discovery, decisions (`docs/adr/`), agent guides |

The web is deployed on Vercel, the API on Render and the database on Neon, all on free plans. Versions are pinned and each tool refuses another.

## From problem to code

- **Discovery.** `docs/discovery/` holds the problem, how it was validated, the solution and its MVP scope, the visual direction and the build plan. The decisions are in `docs/adr/`, and the domain language in `GLOSSARY.md`.
- **Spec-driven.** The MVP specification is an issue, split into tickets with acceptance criteria. The riskiest server rules (permissions, data migrations, what a public page may show, the analytics queries) are tables that run as tests, and no agent may edit them. See `docs/agents/specs.md`.
- **Design first.** Every screen and UI component is prototyped in Penpot before any code. Its approved design lands in `contract-photo/`: the design tokens in two themes, a spec sheet and a capture of each state. See `docs/agents/contract-photo.md`.
- **Built with agents.** A TypeScript web app, a shared UI component package and a Python API on PostgreSQL. Claude Code agents work on the tickets behind hooks and CI guards, and every pull request is reviewed and merged by hand. See `AGENTS.md`.

## Status

Heading for the demo of 31 December. The plan is the core complete by Sunday 27: the "wanted" notice, the reply, the deal and the board. From Monday 28 only fixes, a manual accessibility pass and a rehearsal of the demo. The plan is in [`docs/discovery/05-plan.md`](docs/discovery/05-plan.md) and the scope of the demo in [`docs/discovery/03-solucion.md`](docs/discovery/03-solucion.md).

To start in a fresh clone: `nvm use`, `pnpm install` and `pnpm check`. The API tests need Docker running.
