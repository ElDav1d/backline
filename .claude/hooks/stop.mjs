// When a background agent says it has finished: the checks of every part it
// touched have to pass, and no protected path may have changed. If not, it
// cannot stop. At the third attempt the hook writes it down in the ticket,
// hands the ticket to David and lets the session end.

import { spawnSync } from 'node:child_process'
import { changedFiles, currentBranch, workingCopyRoot } from './lib/git.mjs'
import { readInput, sessionState } from './lib/input.mjs'
import { isBackground, writeRefusal } from './lib/protected.mjs'

const ATTEMPTS = 3
const STUCK_LABEL = 'agent-stuck'
const READY_LABEL = 'ready-for-agent'
const OUTPUT_LINES = 40
const CHECKS = [
  { script: 'check:web', paths: ['apps/web/'] },
  { script: 'check:ui', paths: ['packages/ui/'] },
  { script: 'check:api', paths: ['apps/api/'] },
  {
    script: 'check:guards',
    paths: ['.claude/hooks/', '.claude/settings.json', '.githooks/'],
  },
]

if (!isBackground(process.env)) process.exit(0)
const input = readInput()
const root = workingCopyRoot(input.cwd)
if (!root) process.exit(0)

const state = sessionState(input.session_id, 'stop')
const { attempts = 0, handedOver = false } = state.read()
if (handedOver) process.exit(0)

const files = changedFiles(root)
const failures = files
  .map((file) => writeRefusal(root, file, process.env))
  .filter(Boolean)
for (const { script, paths } of CHECKS) {
  if (!files.some((file) => paths.some((path) => file.startsWith(path))))
    continue
  const result = spawnSync('pnpm', [script], { cwd: root, encoding: 'utf8' })
  if (result.status === 0) continue
  const output = `${result.stdout ?? ''}${result.stderr ?? ''}${result.error?.message ?? ''}`
  const tail = output.trim().split('\n').slice(-OUTPUT_LINES).join('\n')
  failures.push(`\`pnpm ${script}\` falla:\n\n\`\`\`\n${tail}\n\`\`\``)
}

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
const branch = currentBranch(root)
const ticket = branch?.match(/^ticket\/(\d+)-/)?.[1]
if (!ticket) {
  process.stderr.write(
    `Tercer intento en rojo, y la rama \`${branch}\` no dice de qué ticket es: no hay dónde dejarlo comentado.\n`,
  )
  process.exit(0)
}
const body = `**Un agente de fondo se ha atascado en este ticket.**\n\nHa intentado terminar ${ATTEMPTS} veces con las comprobaciones en rojo, en la rama \`${branch}\`. Lo que falla en el último intento:\n\n${report}`
const gh = (...args) => spawnSync('gh', args, { cwd: root, stdio: 'inherit' })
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
