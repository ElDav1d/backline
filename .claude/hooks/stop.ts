// When a background agent says it has finished: the checks of every part it
// touched have to pass, and no protected path may have changed. If not, it
// cannot stop. At the third attempt the hook writes it down in the ticket,
// hands the ticket to David, moves it to the blocked column of the board and
// lets the session end.

import { spawnSync } from 'node:child_process'
import { BOARD } from './lib/board.ts'
import { changedFiles, currentBranch, workingCopyRoot } from './lib/git.ts'
import { readInput, sessionState } from './lib/input.ts'
import { isBackground, writeRefusal } from './lib/protected.ts'

// The check of one part, and the paths whose change makes it run.
interface Check {
  script: string
  paths: string[]
}

interface StopState {
  // How many times in a row the session has tried to stop with a failure.
  attempts: number
  // The ticket already has its comment and its label.
  handedOver?: true
}

const ATTEMPTS = 3
const STUCK_LABEL = 'agent-stuck'
const READY_LABEL = 'ready-for-agent'
const OUTPUT_LINES = 40
const CHECKS: Check[] = [
  { script: 'check:web', paths: ['apps/web/'] },
  { script: 'check:ui', paths: ['packages/ui/'] },
  { script: 'check:api', paths: ['apps/api/'] },
  {
    script: 'check:guards',
    paths: [
      '.claude/hooks/',
      '.claude/settings.json',
      '.githooks/',
      'tsconfig.json',
    ],
  },
]

function failureOf({ script }: Check, root: string): string | null {
  const result = spawnSync('pnpm', [script], { cwd: root, encoding: 'utf8' })
  if (result.status === 0) return null
  const output = `${result.stdout}${result.stderr}${result.error?.message ?? ''}`
  const tail = output.trim().split('\n').slice(-OUTPUT_LINES).join('\n')
  return `\`pnpm ${script}\` falla:\n\n\`\`\`\n${tail}\n\`\`\``
}

function handOver(root: string, report: string): void {
  const branch = currentBranch(root)
  const ticket = branch?.match(/^ticket\/(\d+)-/)?.[1]
  if (!ticket) {
    process.stderr.write(
      `Tercer intento en rojo, y la rama \`${branch}\` no dice de qué ticket es: no hay dónde dejarlo comentado.\n`,
    )
    return
  }
  const body = `**Un agente de fondo se ha atascado en este ticket.**\n\nHa intentado terminar ${ATTEMPTS} veces con las comprobaciones en rojo, en la rama \`${branch}\`. Lo que falla en el último intento:\n\n${report}`
  const gh = (...args: string[]): void => {
    spawnSync('gh', args, { cwd: root, stdio: 'inherit' })
  }
  gh('issue', 'comment', ticket, '--body', body)
  gh(
    'issue',
    'edit',
    ticket,
    '--add-label',
    STUCK_LABEL,
    '--remove-label',
    READY_LABEL,
  )
  const card = spawnSync(
    'gh',
    [
      'project',
      'item-add',
      BOARD.number,
      '--owner',
      BOARD.owner,
      '--url',
      `${BOARD.issues}${ticket}`,
      '--format',
      'json',
      '--jq',
      '.id',
    ],
    { cwd: root, encoding: 'utf8' },
  ).stdout?.trim()
  if (!card) return
  gh(
    'project',
    'item-edit',
    '--id',
    card,
    '--project-id',
    BOARD.id,
    '--field-id',
    BOARD.status,
    '--single-select-option-id',
    BOARD.blocked,
  )
}

if (!isBackground(process.env)) process.exit(0)
const input = readInput()
const root = workingCopyRoot(input.cwd)
if (!root) process.exit(0)

const state = sessionState<StopState>(input.session_id, 'stop')
const { attempts, handedOver = false } = state.read() ?? { attempts: 0 }
if (handedOver) process.exit(0)

const files = changedFiles(root)
const touched = CHECKS.filter(({ paths }) =>
  files.some((file) => paths.some((path) => file.startsWith(path))),
)
const failures = [
  ...files.map((file) => writeRefusal(root, file, process.env)),
  ...touched.map((check) => failureOf(check, root)),
].filter((failure) => failure !== null)

if (failures.length === 0) {
  state.write({ attempts: 0 })
  process.exit(0)
}

const report = failures.join('\n\n')
if (attempts + 1 < ATTEMPTS) {
  state.write({ attempts: attempts + 1 })
  const reason = `No puedes terminar todavía (intento ${attempts + 1} de ${ATTEMPTS}).\n\n${report}`
  process.stdout.write(JSON.stringify({ decision: 'block', reason }))
  process.exit(0)
}

state.write({ attempts: attempts + 1, handedOver: true })
handOver(root, report)
