// Before an agent acts: refuses the commands no agent runs, reading a secret,
// and a background session writing to a protected path.

import { statSync } from 'node:fs'
import { resolve } from 'node:path'
import { isSecretPath, refusal } from './lib/commands.ts'
import { currentBranch } from './lib/git.ts'
import { readInput } from './lib/input.ts'
import { fileWriteRefusal } from './lib/protected.ts'

const input = readInput()
const tool = input.tool_input ?? {}

function refuse(reason: string): never {
  process.stderr.write(`${reason}\n`)
  process.exit(2)
}

if (input.tool_name === 'Bash') {
  const at = (folder: string | null): string =>
    resolve(input.cwd, folder ?? '.')
  const reason = refusal(tool.command ?? '', {
    branchOf: (folder) => currentBranch(at(folder)),
    exists: (folder) =>
      statSync(at(folder), { throwIfNoEntry: false })?.isDirectory() ?? false,
  })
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
