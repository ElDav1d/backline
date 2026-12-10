// Before an agent acts: refuses the commands no agent runs, reading a secret,
// and a background session writing to a protected path.

import { resolve } from 'node:path'
import { isSecretPath, refusal } from './lib/commands.mjs'
import { currentBranch } from './lib/git.mjs'
import { readInput } from './lib/input.mjs'
import { fileWriteRefusal } from './lib/protected.mjs'

const input = readInput()
const tool = input.tool_input ?? {}

function refuse(reason) {
  process.stderr.write(`${reason}\n`)
  process.exit(2)
}

if (input.tool_name === 'Bash') {
  const reason = refusal(tool.command ?? '', (directory) =>
    currentBranch(resolve(input.cwd, directory ?? '.')),
  )
  if (reason) refuse(reason)
} else {
  const target = tool.file_path ?? tool.notebook_path
  if (target) {
    const file = resolve(input.cwd, target)
    if (isSecretPath(file))
      refuse(
        'Un agente no lee ni escribe secretos: ese fichero `.env` no se toca.',
      )
    if (input.tool_name !== 'Read') {
      const reason = fileWriteRefusal(file, process.env)
      if (reason) refuse(reason)
    }
  }
}
