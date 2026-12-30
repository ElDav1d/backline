// What the tests of the chain of phases share: what each phase answers when
// all goes well, and a repository where ticket 7 is ready.

import {
  READY,
  repository,
  PR_BODY,
  type Repository,
  type Script,
  type Session,
} from './helpers.ts'

export const DECIDED = {
  contradiction: null,
  decisions: [
    {
      decision: 'El botón va arriba.',
      example: 'Ana ve «Crear» sin bajar.',
      alternative: null,
    },
  ],
}
export const WORKS = {
  tested: ['Se crea una hoja.'],
  failures: [],
  untested: ['Un iPhone real.'],
}
export const FAILS = {
  ...WORKS,
  failures: [
    { what: 'La hoja no se guarda.', mustFix: true },
    { what: 'El título se corta.', mustFix: false },
  ],
}
export const CLOSED = {
  before_merging: ['No se ha probado en un iPhone real.'],
  description: PR_BODY,
  list_item: null,
}

export const FAST = { pollSeconds: 0.02, reviewWaitMinutes: 0.01 }

// Ticket 7 ready, with the sessions of its chain doing this: by default, all
// goes well at the first attempt.
export function ready(
  script: Script = {},
  variables: Record<string, string> = {},
): Repository {
  const repo = repository(variables, FAST)
  repo.ticket(7, READY)
  repo.ticket(137, { body: '- [ ] **Otra cosa.** #70\n', labels: [] })
  repo.script({
    decide: [DECIDED],
    build: ['pr'],
    verify: [WORKS],
    close: [CLOSED],
    ...script,
  })
  return repo
}

export function run(repo: Repository, ...args: string[]): string {
  const { status, output } = repo.phases('7', 'create-sheet', ...args)
  if (status !== 0) throw new Error(output)
  return repo.chained(7)
}

// Which phase each session was, in order: a round is `resume`.
export function phasesOf(sessions: Session[]): string[] {
  return sessions.map(({ args }) => {
    if (args.includes('--resume')) return 'resume'
    return (
      /^Eres la fase «(\w+)»/.exec(args[args.indexOf('-p') + 1] ?? '')?.[1] ??
      'Construir'
    )
  })
}

export function option(
  session: Session | undefined,
  name: string,
): string | undefined {
  const args = session?.args ?? []
  const index = args.indexOf(name)
  return index < 0 ? undefined : args[index + 1]
}
