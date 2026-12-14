// When a session starts in the cloud. It is told how the branch of a ticket is
// named, because it starts on one that does not say the ticket, and the stop
// hook reads it there. And Docker comes installed but switched off, because
// what the setup script of the environment leaves running does not outlive the
// cached copy, and `pnpm check:api` needs it. What this hook prints is read by
// the session.

import { spawn, spawnSync } from 'node:child_process'
import { setTimeout as sleep } from 'node:timers/promises'

const WAIT_SECONDS = 30

function dockerAnswers(): boolean {
  return spawnSync('docker', ['info'], { stdio: 'ignore' }).status === 0
}

if (process.env.CLAUDE_CODE_REMOTE !== 'true') process.exit(0)

process.stdout.write(
  'Si vienes a hacer un ticket, trabaja en una rama `ticket/<número>-<resumen>` (docs/agents/git.md): si no, el freno al terminar no sabe de qué ticket es.\n',
)
if (dockerAnswers()) process.exit(0)

// Detached, so that it stays up when the hook ends.
const daemon = spawn('dockerd', [], { detached: true, stdio: 'ignore' })
let gone = false
daemon.on('error', () => (gone = true))
daemon.on('exit', () => (gone = true))
daemon.unref()

for (let second = 0; second < WAIT_SECONDS && !gone; second++) {
  await sleep(1000)
  if (dockerAnswers()) process.exit(0)
}

process.stdout.write(
  'Docker no ha arrancado al abrir la sesión, y `pnpm check:api` lo necesita. Para ver por qué, lanza `dockerd`.\n',
)
process.exit(0)
