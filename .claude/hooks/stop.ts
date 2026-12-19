// When a background agent says it has finished: the checks of every part it
// touched have to pass, and no protected path may have changed. If not, it
// cannot stop. At the third attempt the hook writes it down in the ticket,
// hands the ticket to David, moves it to the blocked column of the board and
// lets the session end.

import { spawnSync } from 'node:child_process'
import {
  existsSync,
  mkdtempSync,
  readdirSync,
  rmSync,
  symlinkSync,
} from 'node:fs'
import { homedir, tmpdir } from 'node:os'
import { delimiter, join } from 'node:path'
import { BOARD, moveCard } from './lib/board.ts'
import { changedFiles, currentBranch, workingCopyRoot } from './lib/git.ts'
import { readInput, sessionState } from './lib/input.ts'
import { touchedParts, type Part } from './lib/parts.ts'
import { isBackground, writeRefusal } from './lib/protected.ts'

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

// The executable of a Node 24, which pnpm demands (`engines`): the one that runs
// this hook if it is a 24, and otherwise the newest one nvm has installed.
function node24Binary(): string | null {
  if (process.versions.node.startsWith('24.')) return process.execPath
  const versions = join(
    process.env.NVM_DIR ?? join(homedir(), '.nvm'),
    'versions/node',
  )
  if (!existsSync(versions)) return null
  const newest = readdirSync(versions)
    .filter((name) => name.startsWith('v24.'))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
    .at(-1)
  return newest ? join(versions, newest, 'bin/node') : null
}

// The session may have started with another Node first in the PATH. A folder
// with only a link to Node 24 goes in front, so no other command of the Node
// folder (a global pnpm, say) hides the one the session has.
function withNode24<T>(run: (env: NodeJS.ProcessEnv) => T): T {
  const binary = node24Binary()
  if (!binary) return run(process.env)
  const folder = mkdtempSync(join(tmpdir(), 'backline-node24-'))
  try {
    symlinkSync(binary, join(folder, 'node'))
    return run({
      ...process.env,
      PATH: `${folder}${delimiter}${process.env.PATH ?? ''}`,
    })
  } finally {
    rmSync(folder, { recursive: true, force: true })
  }
}

function failureOf({ name }: Part, root: string): string | null {
  const script = `check:${name}`
  const result = withNode24((env) =>
    spawnSync('pnpm', [script], { cwd: root, encoding: 'utf8', env }),
  )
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
  // By REST and not with `gh issue`, which goes through GraphQL: a cloud
  // session only reaches the REST paths of the repository.
  const gh = (method: string, path: string, ...fields: string[]): void => {
    const url = `repos/${BOARD.owner}/${BOARD.repository}/issues/${ticket}/${path}`
    spawnSync('gh', ['api', '-X', method, url, ...fields], {
      cwd: root,
      stdio: 'inherit',
    })
  }
  gh('POST', 'comments', '-f', `body=${body}`)
  gh('POST', 'labels', '-f', `labels[]=${STUCK_LABEL}`)
  gh('DELETE', `labels/${READY_LABEL}`)
  // In the cloud the board is out of reach, and the card stays where it was.
  moveCard(root, ticket, BOARD.blocked)
}

if (!isBackground(process.env)) process.exit(0)
const input = readInput()
const root = workingCopyRoot(input.cwd)
if (!root) process.exit(0)

const state = sessionState<StopState>(input.session_id, 'stop')
const { attempts, handedOver = false } = state.read() ?? { attempts: 0 }
if (handedOver) process.exit(0)

const files = changedFiles(root)
const failures = [
  ...files.map((file) => writeRefusal(root, file, process.env)),
  ...touchedParts(files).map((part) => failureOf(part, root)),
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
