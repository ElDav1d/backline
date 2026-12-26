// Before an agent acts: refuses the commands no agent runs, reading a secret,
// and a background session writing to a protected path or going to the
// debugging port of a browser.

import { statSync } from 'node:fs'
import { resolve } from 'node:path'
import { isSecretPath, REASONS, refusal } from './lib/commands.ts'
import { currentBranch } from './lib/git.ts'
import { readInput } from './lib/input.ts'
import { fileWriteRefusal, isBackground } from './lib/protected.ts'

const input = readInput()
const tool = input.tool_input ?? {}

function refuse(reason: string): never {
  process.stderr.write(`${reason}\n`)
  process.exit(2)
}

if (input.tool_name === 'Bash') {
  const at = (folder: string | null): string =>
    resolve(input.cwd, folder ?? '.')
  const folders = {
    branchOf: (folder: string | null) => currentBranch(at(folder)),
    exists: (folder: string) =>
      statSync(at(folder), { throwIfNoEntry: false })?.isDirectory() ?? false,
  }
  const background = isBackground(process.env)
  const reason = refusal(tool.command ?? '', folders, null, background)
  if (reason) refuse(reason)
} else {
  const target = tool.file_path ?? tool.notebook_path
  if (target) {
    const file = resolve(input.cwd, target)
    if (isSecretPath(file)) refuse(REASONS.secret)
    if (input.tool_name !== 'Read') {
      const reason = fileWriteRefusal(file, process.env)
      if (reason) refuse(reason)
    }
  }
}
