# backline

A web app for independent bands sharing a bill. It settles who brings each piece of shared gear to the show, and helps find someone in town to bring whatever nobody on the bill has. It comes from the stage: it is built by a musician who has lived this problem. The name is provisional.

Work in progress: started in December 2026, with a first demo planned for 31 December. The documents, the decisions and the tickets are in Spanish.

## From problem to code

- **Discovery.** `docs/discovery/` holds the problem, how it was validated, the solution and its MVP scope, the visual direction and the build plan. The decisions are in `docs/adr/`, and the domain language in `GLOSSARY.md`.
- **Spec-driven.** The MVP specification is an issue, split into tickets with acceptance criteria. The riskiest server rules (permissions, data migrations, what a public page may show, the analytics queries) are tables that run as tests, and no agent may edit them. See `docs/agents/specs.md`.
- **Design first.** Every screen and UI component is prototyped in Penpot before any code. Its approved design lands in `contract-photo/`: the design tokens in two themes, a spec sheet and a capture of each state. See `docs/agents/contract-photo.md`.
- **Built with agents.** A TypeScript web app, a shared UI component package and a Python API on PostgreSQL. Claude Code agents work on the tickets behind hooks and CI guards, and every pull request is reviewed and merged by hand. See `AGENTS.md`.
