// Resumes the background agent of a ticket with the review of its PR, David's
// or the external one: `pnpm agents:resume <ticket>`. It goes back to the
// session of the last run, with the same model, effort, worktree and
// environment, and writes the run down as one more round of review.

import { existsSync } from 'node:fs'
import { sessionState } from '../../.claude/hooks/lib/input.ts'
import { allRuns, mainRoot, type Run } from './lib/runs.ts'
import {
  refuse,
  refuseWithoutRoom,
  run,
  startSession,
  worktreeOf,
} from './lib/session.ts'

interface PullRequest {
  number: number
  state: string
  commits: { committedDate: string }[]
  comments: { createdAt: string }[]
  // A review not sent yet has no date.
  reviews: { submittedAt?: string | null }[]
}

function openPullRequest(branch: string, cwd: string): PullRequest {
  const view = run(
    'gh',
    ['pr', 'view', branch, '--json', 'number,state,commits,comments,reviews'],
    cwd,
  )
  if (!view.ok && !/no pull requests? found/i.test(view.output))
    refuse(`No se puede leer la PR de \`${branch}\`:\n${view.output}`)
  const pr = view.ok ? (JSON.parse(view.stdout) as PullRequest) : null
  if (pr?.state !== 'OPEN')
    refuse(`La rama \`${branch}\` no tiene una PR abierta: no se reanuda.`)
  return pr
}

function prompt(previous: Run, pr: number, lastCommit: string): string {
  return `La PR #${pr} del ticket #${previous.ticket}, «${previous.title}», tiene una revisión nueva, de David o la revisión externa. Sigues siendo un agente de fondo, en la misma copia de trabajo y en la rama \`${previous.branch}\`.

Lee los comentarios y las revisiones de la PR posteriores a su último commit, del ${lastCommit}: \`gh pr view ${pr} --comments\`, \`gh api repos/{owner}/{repo}/pulls/${pr}/reviews\` y, para los comentarios en una línea, \`gh api repos/{owner}/{repo}/pulls/${pr}/comments\`. Haz lo que piden y nada más.

Con las comprobaciones en verde, haz commit y empuja a la misma rama. No abras otra PR.

Si lo pedido contradice un ADR, una guía o una especificación, no eliges tú: lo comentas en el ticket y le pones la etiqueta \`agent-stuck\`.
`
}

const number = Number(process.argv[2])
if (!Number.isInteger(number) || number <= 0)
  refuse('Uso: pnpm agents:resume <número del ticket>')

const root = mainRoot(process.cwd())
const worktree = worktreeOf(root, number)
if (!existsSync(worktree))
  refuse(
    `No existe la copia de trabajo del #${number}, ${worktree}: no se reanuda.`,
  )
const runs = allRuns(root).filter((record) => record.ticket === number)
const previous = runs
  .filter((record) => record.sessionId)
  .sort((a, b) => a.startedAt.localeCompare(b.startedAt))
  .at(-1)
if (!previous?.sessionId)
  refuse(
    `El registro no guarda ningún \`sessionId\` del #${number}: no se reanuda.`,
  )

const pr = openPullRequest(previous.branch, root)
const lastCommit =
  pr.commits
    .map(({ committedDate }) => committedDate)
    .sort()
    .at(-1) ?? ''
const reviewed = [
  ...pr.comments.map(({ createdAt }) => createdAt),
  ...pr.reviews.map(({ submittedAt }) => submittedAt ?? ''),
].some((moment) => moment > lastCommit)
if (!reviewed)
  refuse(
    `La PR #${pr.number} no tiene ningún comentario ni revisión posterior a su último commit: no se reanuda.`,
  )
refuseWithoutRoom(root, 'reanuda')

// The stop hook remembers, by session, how often it has refused to let it
// stop, and that it gave up. A round starts with the brake whole again.
sessionState(previous.sessionId, 'stop').write({ attempts: 0 })

const round = runs.filter((record) => record.round).length + 1
const file = startSession(
  root,
  {
    ticket: number,
    title: previous.title,
    kind: previous.kind,
    model: previous.model,
    effort: previous.effort,
    branch: previous.branch,
    worktree,
    startedAt: new Date().toISOString(),
    round,
    sessionId: previous.sessionId,
  },
  prompt(previous, pr.number, lastCommit),
)
process.stdout.write(
  `Reanudado el #${number} con ${previous.model}, vuelta de revisión ${round}, en ${worktree}. La ejecución se apunta en ${file}.\n`,
)
