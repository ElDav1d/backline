// The external review of a PR before it reaches David: a new session, without
// the agent's conversation, with the most capable model and read only. It
// follows steps 1 and 2 of the external reviewer skill, and its report goes to
// the PR as a comment.

import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, realpathSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { BOARD } from '../../../.claude/hooks/lib/board.ts'
import { mainRoot, type Run } from './runs.ts'
import { config, MOST_CAPABLE } from './session.ts'

// How many findings of each severity the review found.
export interface Findings {
  blocking: number
  mustFix: number
  details: number
}

// What the record keeps of a review: the findings, or why there are none.
export type Outcome = Findings | 'no report' | 'no PR number'

interface Report {
  report: string
  findings: { severity: string; where: string; what: string }[]
}

const SKILL = join(
  import.meta.dirname,
  '../../../.claude/skills/external-reviewer/SKILL.md',
)
const SEVERITIES = {
  blocking: 'bloqueante',
  mustFix: 'hay que arreglarlo',
  details: 'detalle',
} as const
const SCHEMA = {
  type: 'object',
  properties: {
    report: { type: 'string' },
    findings: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          severity: { enum: Object.values(SEVERITIES) },
          where: { type: 'string' },
          what: { type: 'string' },
        },
        required: ['severity', 'where', 'what'],
      },
    },
  },
  required: ['report', 'findings'],
}
// Reading the folder the review runs in, which the rule for Read also gives
// Grep and Glob, and the commands the skill reads the PR with. Nothing else
// runs: `dontAsk` refuses every tool that is not here, and only the project's
// settings count, so no allowance of David's reaches the session.
const readOnly = (folder: string) => [
  `Read(/${folder}/**)`,
  'Bash(gh pr view:*)',
  'Bash(gh pr diff:*)',
  'Bash(gh issue view:*)',
  'Bash(git show:*)',
  'Bash(git log:*)',
  'Bash(git diff:*)',
]
// No command that writes: git writes what it shows into a file with
// `--output`, which it also takes shortened. Nothing in David's home folder,
// nor any file out of the repository through `git diff --no-index`. A deny
// rule wins over the allowed ones.
const DENIED = ['Bash(*--out*)', 'Bash(*--no-index*)', 'Read(~/**)']

// Steps 1 and 2 of the skill: whom the reviewer is, what it reads, what it
// looks for and in what order, how it reports, and that each finding is
// checked in the code.
function skillSteps(): string {
  const skill = readFileSync(SKILL, 'utf8')
  return skill.slice(skill.indexOf('## 1.'), skill.indexOf('## 3.')).trim()
}

export function reviewPrompt(run: Run, pr: number): string {
  return `Eres un revisor externo. Revisas la PR #${pr} de \`${BOARD.owner}/${BOARD.repository}\`, de la rama \`${run.branch}\`, que cierra el ticket #${run.ticket}, «${run.title}». No conoces la conversación del agente que la escribió.

Tu encargo son los pasos 1 y 2 de la skill de revisión externa del repositorio, que van abajo. El paso 1 está escrito para quien lanza al revisor, y ese revisor eres tú: no lances un subagente, porque esta sesión ya es el revisor, y es independiente porque no conoce la conversación del agente. haz lo que dice «El encargo dice», y elige tú el lado del que eres experto según lo que toque la PR. El paso 2 también es tuyo: comprueba en el código cada hallazgo antes de contarlo, y el que no se sostenga, dilo como descartado.

Estás en una copia limpia de \`main\`, sin rama, que se borra al terminar. La PR no está en ella: la lees con \`gh pr view ${pr}\`, \`gh pr diff ${pr}\` y \`git show origin/${run.branch}:<ruta>\`. Solo puedes leer: los ficheros de esta carpeta, \`gh pr view\`, \`gh pr diff\`, \`gh issue view\`, \`git show\`, \`git log\` y \`git diff\`. No tienes ninguna orden que escriba: se te niega \`--output\`, y todo lo demás.

Responde con dos cosas:

- \`report\`: el informe, en Markdown y en castellano, en este orden: el veredicto en una frase, los criterios que están bien, uno a uno, los hallazgos de mayor a menor gravedad, los descartados y las preguntas.
- \`findings\`: los mismos hallazgos, sin los descartados ni las preguntas, cada uno con su gravedad (${Object.values(SEVERITIES).join(', ')}), su \`fichero:línea\` y lo que pasaría.

${skillSteps()}
`
}

// Runs the review in a clean copy of `main` without a branch, out of the home
// folder, which is all it may read. Its instructions and settings are those
// of `main`, not those of the branch it reviews. The copy is removed at the
// end, also when the review fails. Null when it gives no report.
export function review(run: Run, pr: number): Report | null {
  const root = mainRoot(run.worktree)
  spawnSync('git', ['fetch', '--quiet', 'origin'], { cwd: root })
  const folder = realpathSync(mkdtempSync(join(tmpdir(), 'backline-review-')))
  try {
    const added = spawnSync(
      'git',
      ['worktree', 'add', '--quiet', '--detach', folder, 'origin/main'],
      { cwd: root, encoding: 'utf8' },
    )
    process.stderr.write(added.stderr ?? '')
    return added.status === 0 ? reviewIn(folder, run, pr) : null
  } finally {
    spawnSync('git', ['worktree', 'remove', '--force', folder], { cwd: root })
    rmSync(folder, { recursive: true, force: true })
  }
}

function reviewIn(folder: string, run: Run, pr: number): Report | null {
  const { model, effort } = MOST_CAPABLE
  // Not a background session: the stop hook would run the checks again.
  const env = { ...process.env }
  delete env.BACKLINE_BACKGROUND
  delete env.BACKLINE_GUARDS
  const session = spawnSync(
    'claude',
    [
      '-p',
      reviewPrompt(run, pr),
      '--model',
      model,
      '--effort',
      effort,
      '--output-format',
      'json',
      '--json-schema',
      JSON.stringify(SCHEMA),
      '--setting-sources',
      'project',
      '--strict-mcp-config',
      '--tools',
      'Read,Grep,Glob,Bash',
      '--permission-mode',
      'dontAsk',
      '--allowedTools',
      ...readOnly(folder),
      '--disallowedTools',
      ...DENIED,
    ],
    {
      cwd: folder,
      env,
      encoding: 'utf8',
      maxBuffer: 64 * 1024 * 1024,
      // Past its time it is stopped, and gives no report.
      timeout: config().reviewMinutes * 60_000,
    },
  )
  process.stderr.write(session.stderr ?? '')
  try {
    const output = (
      JSON.parse(session.stdout ?? '') as { structured_output?: Report }
    ).structured_output
    return output && typeof output.report === 'string' ? output : null
  } catch {
    return null
  }
}

export function count(report: Report): Findings {
  const of = (severity: string) =>
    report.findings.filter((finding) => finding.severity === severity).length
  return {
    blocking: of(SEVERITIES.blocking),
    mustFix: of(SEVERITIES.mustFix),
    details: of(SEVERITIES.details),
  }
}

export function toFix(outcome: Outcome | undefined): boolean {
  return typeof outcome === 'object' && outcome.blocking + outcome.mustFix > 0
}

// GitHub takes comments of up to this many characters.
const COMMENT_LIMIT = 65_536
const CUT = '\n\n*El informe pasa del límite de GitHub para un comentario y se ha recortado aquí.*'

// The comment that leaves the report in the PR. It is also what a resumed
// agent reads as its task, so it says what it fixes and what it leaves alone.
// A report too long for GitHub is cut, saying so, and the rest stays whole.
export function comment(report: Report | null): string {
  const title = '## Revisión externa'
  if (!report)
    return `${title}\n\nLa revisión externa no ha dado informe. La PR pasa a David sin ella.\n`
  const findings = count(report)
  const { blocking, mustFix, details } = findings
  const head = `${title}

Una sesión nueva, sin la conversación del agente, ha revisado esta PR antes de que llegue a David: ${blocking} bloqueantes, ${mustFix} que hay que arreglar y ${details} detalles.

`
  const tail = `

---

${
  toFix(findings)
    ? 'Agente: arregla los hallazgos bloqueantes y los que hay que arreglar, y nada más. Los detalles no se tocan: quedan para David.'
    : 'No hay nada que arreglar antes de David. Los detalles, si los hay, quedan para él.'
}
`
  const body = report.report.trim()
  const room = COMMENT_LIMIT - head.length - tail.length
  return `${head}${body.length <= room ? body : `${body.slice(0, room - CUT.length)}${CUT}`}${tail}`
}
