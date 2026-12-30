// The external review of a PR before it reaches David: a new session, without
// the agent's conversation, with the most capable model and read only. It
// follows steps 1 and 2 of the external reviewer skill. It runs in the cloud
// (`cloud.ts`), and its report goes to the PR as a review, marked with what it
// found, which the launcher waits for.

import { spawnSync } from 'node:child_process'
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, join } from 'node:path'
import { BOARD } from '../../../.claude/hooks/lib/board.ts'
import { mainRoot, type Run } from './runs.ts'
import { budgetFor, config, MOST_CAPABLE } from './session.ts'

// How many findings of each severity the review found.
export interface Findings {
  blocking: number
  mustFix: number
  details: number
}

// What the record keeps of a review: the findings, or why there are none.
export type Outcome = Findings | 'no report' | 'no PR number'

// What the review needs of the run: the ticket, the branch and where it is.
export type Target = Pick<Run, 'ticket' | 'title' | 'branch' | 'worktree'>

// In the cloud gh only reaches GitHub's REST API, and `gh pr view` goes
// through GraphQL: the PR and its ticket are read beforehand and left in the
// review's folder, and the review has no gh at all.
export interface Fetched {
  pr: { title: string; body: string | null }
  ticket: { title: string; body: string | null }
}
const FETCHED = '.review'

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
// Grep and Glob, and the git commands it reads the PR's code with. Nothing
// else runs: `dontAsk` refuses every tool that is not here, and only the
// project's settings count, so no allowance of David's reaches the session.
const readOnly = (folder: string) => [
  `Read(/${folder}/**)`,
  'Bash(git show:*)',
  'Bash(git log:*)',
  'Bash(git diff:*)',
]
// No command that writes: git writes what it shows into a file with
// `--output`, which it also takes shortened. Nothing in David's home folder,
// nor any file out of the repository through `git diff --no-index`. A deny
// rule wins over the allowed ones.
const DENIED = ['Bash(*--out*)', 'Bash(*--no-index*)', 'Read(~/**)']

// David's expert skills the review may consult, loaded only when it needs
// them: the folders that BACKLINE_REVIEW_SKILLS lists, separated by `:`. The
// repository is public, so it names none of them. A folder without
// `SKILL.md`, or with a link inside, is left out: a link could lead to
// anything of David's. Each one left out, and a review without experts, is
// said in the run's log, or wherever `say` takes it.
export function expertSkills(
  who = 'Revisión',
  say = (text: string): void => void process.stderr.write(`${text}\n`),
): string[] {
  const listed = (process.env.BACKLINE_REVIEW_SKILLS ?? '')
    .split(':')
    .filter(Boolean)
  if (listed.length === 0)
    say(
      `${who} sin expertos: BACKLINE_REVIEW_SKILLS no nombra ninguna skill.`,
    )
  return listed.filter((folder) => {
    const problem = !existsSync(join(folder, 'SKILL.md'))
      ? 'no tiene SKILL.md'
      : hasLink(folder)
        ? 'tiene un enlace dentro'
        : null
    if (problem) say(`${who} sin la skill de ${folder}: ${problem}.`)
    return problem === null
  })
}

function hasLink(folder: string): boolean {
  return readdirSync(folder, { withFileTypes: true }).some(
    (entry) =>
      entry.isSymbolicLink() ||
      (entry.isDirectory() && hasLink(join(folder, entry.name))),
  )
}

// A plugin for this review alone, with a copy of each expert skill. A copy,
// and out of the home folder, so the review reads it without reading
// anything else of David's.
export function expertsPlugin(skills: string[]): string {
  const plugin = realpathSync(mkdtempSync(join(tmpdir(), 'backline-experts-')))
  mkdirSync(join(plugin, '.claude-plugin'))
  writeFileSync(
    join(plugin, '.claude-plugin/plugin.json'),
    JSON.stringify({ name: 'experts', version: '0.0.0' }),
  )
  for (const skill of skills)
    cpSync(skill, join(plugin, 'skills', basename(skill)), { recursive: true })
  return plugin
}

// The comment is public. The skills the review consults are written without
// names, and BACKLINE_REVIEW_HIDE, out of git like the skills, lists the
// words that still must never reach it, separated by `,`. Each becomes «un
// experto», whatever its case and accents.
export function withoutNames(text: string): string {
  const plain = (word: string) =>
    word
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
  const hidden = new Set(
    (process.env.BACKLINE_REVIEW_HIDE ?? '')
      .split(',')
      .map((word) => plain(word.trim()))
      .filter(Boolean),
  )
  return text.replace(/\p{L}+/gu, (word) =>
    hidden.has(plain(word)) ? 'un experto' : word,
  )
}

// Steps 1 and 2 of the skill: whom the reviewer is, what it reads, what it
// looks for and in what order, how it reports, and that each finding is
// checked in the code.
function skillSteps(): string {
  const skill = readFileSync(SKILL, 'utf8')
  return skill.slice(skill.indexOf('## 1.'), skill.indexOf('## 3.')).trim()
}

export function reviewPrompt(run: Target, pr: number, experts = false): string {
  return `Eres un revisor externo. Revisas la PR #${pr} de \`${BOARD.owner}/${BOARD.repository}\`, de la rama \`${run.branch}\`, que cierra el ticket #${run.ticket}, «${run.title}». No conoces la conversación del agente que la escribió.

Tu encargo son los pasos 1 y 2 de la skill de revisión externa del repositorio, que van abajo. El paso 1 está escrito para quien lanza al revisor, y ese revisor eres tú: no lances un subagente, porque esta sesión ya es el revisor, y es independiente porque no conoce la conversación del agente. haz lo que dice «El encargo dice», y elige tú el lado del que eres experto según lo que toque la PR. El paso 2 también es tuyo: comprueba en el código cada hallazgo antes de contarlo, y el que no se sostenga, dilo como descartado.

Estás en una copia limpia de \`main\`, sin rama, que se borra al terminar. La PR no está en ella: su título y su descripción están en \`${FETCHED}/pr.md\`, el ticket en \`${FETCHED}/ticket.md\`, y el código lo lees con \`git diff origin/main...origin/${run.branch}\` y \`git show origin/${run.branch}:<ruta>\`. Donde la skill dice \`gh pr view\`, \`gh pr diff\` o \`gh issue view\`, usa esto: aquí no hay \`gh\`. Solo puedes leer: los ficheros de esta carpeta, \`git show\`, \`git log\` y \`git diff\`. No tienes ninguna orden que escriba: se te niega \`--output\`, y todo lo demás.

Responde con dos cosas:

- \`report\`: el informe, en Markdown y en castellano, en este orden: el veredicto en una frase, los criterios que están bien, uno a uno, los hallazgos de mayor a menor gravedad, los descartados y, solo si hay alguna, las preguntas a David. Una pregunta es solo lo que él tiene que decidir: una decisión de producto, o algo que contradice el plan, un ADR o una guía. Lo dudoso que se puede comprobar en el código no es una pregunta: compruébalo y cuéntalo como hallazgo o como descartado. Si no hay preguntas, no pongas la sección.
- \`findings\`: los mismos hallazgos, sin los descartados ni las preguntas, cada uno con su gravedad (${Object.values(SEVERITIES).join(', ')}), su \`fichero:línea\` y lo que pasaría.
${
  experts
    ? `
Tienes skills de expertos, las de \`experts:\`. Invoca la del lado que toca la PR cuando te haga falta su criterio, y sigue solo lo que sirve para revisar: no escribes nada ni lanzas subagentes. En el informe no nombres a ningún experto ni a su skill: el comentario es público.
`
    : ''
}
${skillSteps()}
`
}

// Runs the review in a clean copy of `main` without a branch, out of the home
// folder, which is all it may read. Its instructions and settings are those
// of `main`, not those of the branch it reviews. The copy is removed at the
// end, also when the review fails. Null when it gives no report.
export function review(
  run: Target,
  pr: number,
  fetched: Fetched,
): Report | null {
  const root = mainRoot(run.worktree)
  spawnSync('git', ['fetch', '--quiet', 'origin'], { cwd: root })
  const folder = realpathSync(mkdtempSync(join(tmpdir(), 'backline-review-')))
  let plugin: string | null = null
  try {
    const skills = expertSkills()
    if (skills.length > 0) plugin = expertsPlugin(skills)
  } catch (error) {
    process.stderr.write(
      `Revisión sin expertos: no se han podido copiar. ${String(error)}\n`,
    )
  }
  try {
    const added = spawnSync(
      'git',
      ['worktree', 'add', '--quiet', '--detach', folder, 'origin/main'],
      { cwd: root, encoding: 'utf8' },
    )
    process.stderr.write(added.stderr ?? '')
    if (added.status !== 0) return null
    leave(folder, fetched)
    const report = reviewIn(folder, run, pr, plugin)
    return (
      report && {
        report: withoutNames(report.report),
        findings: report.findings.map((finding) => ({
          ...finding,
          what: withoutNames(finding.what),
        })),
      }
    )
  } finally {
    spawnSync('git', ['worktree', 'remove', '--force', folder], { cwd: root })
    rmSync(folder, { recursive: true, force: true })
    if (plugin) rmSync(plugin, { recursive: true, force: true })
  }
}

function leave(folder: string, { pr, ticket }: Fetched): void {
  mkdirSync(join(folder, FETCHED))
  const page = ({ title, body }: Fetched['pr']) =>
    `# ${title}\n\n${body ?? ''}\n`
  writeFileSync(join(folder, FETCHED, 'pr.md'), page(pr))
  writeFileSync(join(folder, FETCHED, 'ticket.md'), page(ticket))
}

function reviewIn(
  folder: string,
  run: Target,
  pr: number,
  plugin: string | null,
): Report | null {
  const { model, effort } = MOST_CAPABLE
  // Not a background session: the stop hook would run the checks again.
  const env = { ...process.env }
  delete env.BACKLINE_BACKGROUND
  delete env.BACKLINE_GUARDS
  const session = spawnSync(
    'claude',
    [
      '-p',
      reviewPrompt(run, pr, plugin !== null),
      '--model',
      model,
      '--effort',
      effort,
      '--max-budget-usd',
      budgetFor(model),
      '--output-format',
      'json',
      '--json-schema',
      JSON.stringify(SCHEMA),
      '--setting-sources',
      'project',
      '--strict-mcp-config',
      ...(plugin ? ['--plugin-dir', plugin] : []),
      '--tools',
      plugin ? 'Read,Grep,Glob,Bash,Skill' : 'Read,Grep,Glob,Bash',
      '--permission-mode',
      'dontAsk',
      '--allowedTools',
      ...readOnly(folder),
      // An allow rule does not limit Skill: with `dontAsk` it runs any skill
      // the session loads. With the project's settings alone those are the
      // project's, Claude Code's and the plugin's, none of David's. Checked
      // on 17 December 2026.
      ...(plugin ? [`Read(/${plugin}/**)`] : []),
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

// What marks the review as the external one, with what it found, at the end
// of the report. GitHub does not show it. It is not the last line: a session
// in the cloud signs what it publishes below it.
const MARK = 'backline:external-review'
const MARKED = new RegExp(
  `<!-- ${MARK} blocking=(\\d+) must-fix=(\\d+) details=(\\d+)(?: order=([bmd]*))? -->`,
  'g',
)
// The letter of each severity in the mark's `order`.
const LETTERS = { blocking: 'b', mustFix: 'm', details: 'd' } as const

// The severities of the findings in the order the comment numbers them, one
// letter each: the mark keeps them so that a number David writes has a
// severity.
export function order(report: Report): string {
  const letter = (severity: string) =>
    Object.entries(SEVERITIES).find(([, name]) => name === severity)?.[0]
  return report.findings
    .map((finding) => LETTERS[letter(finding.severity) as keyof Findings] ?? '')
    .join('')
}

export function mark(
  { blocking, mustFix, details }: Findings,
  numbered = '',
): string {
  return `\n<!-- ${MARK} blocking=${blocking} must-fix=${mustFix} details=${details} order=${numbered} -->\n`
}

// What the mark of a review says, or null without one. A report may quote a
// mark: the review's own is the last.
export function marked(body: string): Findings | null {
  const found = [...body.matchAll(MARKED)].at(-1)
  if (!found) return null
  return {
    blocking: Number(found[1]),
    mustFix: Number(found[2]),
    details: Number(found[3]),
  }
}

// The severities of the numbered findings of a review, as `order` writes
// them; empty in a review that does not number them.
export function numbered(body: string): string {
  return [...body.matchAll(MARKED)].at(-1)?.[4] ?? ''
}

export type Verdict = 'real' | 'false'

// What David wrote in his comments of the PR about the findings: lines such
// as `real 1 3` or `falso: 2`. Anyone can comment on a public repository, so
// the caller passes only his. The last word about a finding stands.
export function verdicts(comments: string[]): Map<number, Verdict> {
  const given = new Map<number, Verdict>()
  for (const line of comments.flatMap((text) => text.split('\n'))) {
    const found = line.match(/^\s*(real|falso)\s*:?\s*((?:\d+[\s,]*)+)$/i)
    if (!found) continue
    const verdict = found[1]?.toLowerCase() === 'real' ? 'real' : 'false'
    for (const number of found[2]?.match(/\d+/g) ?? [])
      given.set(Number(number), verdict)
  }
  return given
}

// How many findings of one severity are real, false and not judged yet.
export interface Judged {
  real: number
  false: number
  unjudged: number
}

export type Precision = Record<keyof Findings, Judged>

// The findings of a review by severity, judged or not. A finding without a
// verdict is not judged, never real.
export function precision(
  found: Findings,
  order: string,
  given: Map<number, Verdict>,
): Precision {
  const of = (key: keyof Findings): Judged => {
    const of = (verdict: Verdict) =>
      [...order].filter(
        (letter, index) =>
          letter === LETTERS[key] && given.get(index + 1) === verdict,
      ).length
    const real = of('real')
    const wrong = of('false')
    return {
      real,
      false: wrong,
      unjudged: Math.max(0, found[key] - real - wrong),
    }
  }
  return {
    blocking: of('blocking'),
    mustFix: of('mustFix'),
    details: of('details'),
  }
}

// A review of the PR from David's account with the external review's mark:
// anyone can review a PR of a public repository.
interface Published {
  id: number
  body: string
  user: { login: string } | null
}

// The external review the cloud left in a PR, or null while there is none.
export function externalReview(
  cwd: string,
  pr: number,
): { id: number; findings: Findings } | null {
  const answer = spawnSync(
    'gh',
    [
      'api',
      `repos/${BOARD.owner}/${BOARD.repository}/pulls/${pr}/reviews?per_page=100`,
    ],
    { cwd, encoding: 'utf8' },
  )
  let reviews: Published[]
  try {
    reviews = JSON.parse(answer.stdout ?? '') as Published[]
  } catch {
    return null
  }
  const found = reviews.find(
    (review) => review.user?.login === BOARD.owner && marked(review.body),
  )
  const findings = found && marked(found.body)
  return found && findings ? { id: found.id, findings } : null
}

export function toFix(outcome: Outcome | undefined): boolean {
  return typeof outcome === 'object' && outcome.blocking + outcome.mustFix > 0
}

// GitHub takes comments of up to this many characters.
const COMMENT_LIMIT = 65_536
const CUT =
  '\n\n*El informe pasa del límite de GitHub para un comentario y se ha recortado aquí.*'

// The comment that leaves the report in the PR. It is also what a resumed
// agent reads as its task, so it says what it fixes and what it leaves alone.
// A report too long for GitHub is cut, saying so, and the rest stays whole,
// with what is added at the end.
export function comment(report: Report | null, end = ''): string {
  const title = '## Revisión externa'
  if (!report)
    return `${title}\n\nLa revisión externa no ha dado informe. La PR pasa a David sin ella.\n${end}`
  const findings = count(report)
  const { blocking, mustFix, details } = findings
  const head = `${title}

Una sesión nueva, sin la conversación del agente, ha revisado esta PR antes de que llegue a David: ${blocking} bloqueantes, ${mustFix} que hay que arreglar y ${details} detalles.

`
  const list = report.findings
    .map(
      (finding, index) => `${index + 1}. ${finding.severity}, ${finding.where}`,
    )
    .join('\n')
  const tail = `
${
  list
    ? `
**Hallazgos numerados.** Para decir si uno era cierto, David comenta en esta PR \`real 1 3\` o \`falso 2\`. Lo que no marca queda sin juzgar.

${list}
`
    : ''
}
---

${
  toFix(findings)
    ? 'Agente: arregla los hallazgos bloqueantes y los que hay que arreglar, y nada más. Los detalles no se tocan: quedan para David.'
    : 'No hay nada que arreglar antes de David. Los detalles, si los hay, quedan para él.'
}
`
  const body = report.report.trim()
  const room = COMMENT_LIMIT - head.length - tail.length - end.length
  return `${head}${body.length <= room ? body : `${body.slice(0, room - CUT.length)}${CUT}`}${tail}${end}`
}
