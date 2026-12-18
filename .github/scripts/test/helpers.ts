import { spawnSync } from 'node:child_process'
import { join } from 'node:path'
import {
  environment,
  executable,
  git,
  readLines,
  write,
} from '../../../.claude/hooks/test/helpers.ts'

export interface ScriptResult {
  status: number | null
  stdout: string
}

// A ticket as GitHub has it. Only what the scripts read.
export interface Ticket {
  title?: string
  body?: string
}

// The arguments of one call to gh.
export type Call = string[]

// A stand-in for GitHub: the tickets it has, and what it was asked to do.
export interface GitHub {
  env: NodeJS.ProcessEnv
  calls(): Call[]
}

const SCRIPTS = join(import.meta.dirname, '..')

// A stand-in for gh. It writes down how it was called, answers
// `gh issue view` with the field asked of a ticket of `tickets.json`, and
// `gh issue list` with every ticket, all of them open. To a read of the
// comments of a pull request (`gh api` without `-f`) it answers the id in
// `COMMENT_ID`, if there is one.
const GH = `const fs = require('node:fs')
const args = process.argv.slice(2)
fs.appendFileSync(process.env.GH_CALLS, JSON.stringify(args) + '\\n')
const tickets = JSON.parse(fs.readFileSync(process.env.TICKETS, 'utf8'))
if (args[1] === 'view') {
  const ticket = tickets[args[2]]
  if (!ticket) process.exit(1)
  console.log(ticket[args[4]])
}
if (args[0] === 'api' && !args.includes('-f')) console.log(process.env.COMMENT_ID ?? '')
if (args[1] === 'list') {
  console.log(JSON.stringify(Object.entries(tickets).map(([number, ticket]) => ({ number: Number(number), ...ticket }))))
}`

export function github(
  root: string,
  tickets: Record<string, Ticket> = {},
): GitHub {
  const calls = join(root, '../gh-calls')
  executable(root, '../bin/gh', GH)
  write(root, '../tickets.json', JSON.stringify(tickets))
  return {
    env: {
      GH_CALLS: calls,
      TICKETS: join(root, '../tickets.json'),
      PATH: `${join(root, '../bin')}:${process.env.PATH}`,
    },
    calls: () => readLines(calls).map((line) => JSON.parse(line) as Call),
  }
}

// Commits what a pull request changes on the branch of a working copy, and
// answers its last commit.
export function commit(
  root: string,
  files: Record<string, string>,
  message = 'change',
): string {
  for (const [path, content] of Object.entries(files))
    write(root, path, content)
  git(root, 'add', '--all')
  git(root, 'commit', '--quiet', '--message', message)
  return git(root, 'rev-parse', 'HEAD')
}

// Runs a script of the CI from the root of a working copy, as its workflow
// does.
export function runScript(
  name: string,
  root: string,
  args: string[] = [],
  env: NodeJS.ProcessEnv = {},
): ScriptResult {
  const result = spawnSync(process.execPath, [join(SCRIPTS, name), ...args], {
    cwd: root,
    encoding: 'utf8',
    env: { ...environment(), ...env },
  })
  return { status: result.status, stdout: result.stdout + result.stderr }
}
