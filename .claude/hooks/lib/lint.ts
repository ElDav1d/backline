// Format and lint for one file, with the tools of the part it belongs to.

import { spawnSync, type SpawnSyncReturns } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

// One format or lint problem of a file. The key stays the same while the
// problem stays, even if the lines around it move; the text is what the agent
// reads.
export interface Problem {
  key: string
  text: string
}

// A lint problem as its tool reports it.
interface Finding {
  rule: string
  message: string
  line: number
  column: number
}

interface EslintResult {
  messages: {
    ruleId: string | null
    message: string
    line?: number
    column?: number
  }[]
}

interface RuffViolation {
  code: string | null
  message: string
  location?: { row: number; column: number }
}

type ToolRun = SpawnSyncReturns<string>

const NODE_PARTS = ['apps/web/', 'packages/ui/']
const PYTHON_PART = 'apps/api/'
const ESLINT_FILES = /\.[cm]?[jt]sx?$/

// A tool that did not run, or that failed for a reason other than the file.
export class ToolFailure extends Error {}

function run(command: string, args: string[], cwd: string): ToolRun {
  const result = spawnSync(command, args, { cwd, encoding: 'utf8' })
  if (result.error)
    throw new ToolFailure(`\`${command}\` no arranca: ${result.error.message}`)
  return result
}

function unexpected(tool: string, result: ToolRun): ToolFailure {
  return new ToolFailure(
    `${tool} ha fallado:\n${result.stderr || result.stdout}`,
  )
}

function unformatted(command: string, part: string): Problem {
  return {
    key: 'format',
    text: `formato: arréglalo con \`${command}\` dentro de \`${part}\``,
  }
}

function withSourceLine(file: string, findings: Finding[]): Problem[] {
  const lines = readFileSync(file, 'utf8').split('\n')
  return findings.map(({ rule, message, line, column }) => ({
    key: `${rule}|${message}|${(lines[line - 1] ?? '').trim()}`,
    text: `${line}:${column} ${rule}: ${message}`,
  }))
}

function nodeProblems(root: string, part: string, file: string): Problem[] {
  const cwd = join(root, part)
  const bin = (tool: string): string => join(cwd, 'node_modules', '.bin', tool)
  const problems: Problem[] = []
  const prettier = run(
    bin('prettier'),
    ['--check', '--ignore-unknown', file],
    cwd,
  )
  if (prettier.status === 1)
    problems.push(unformatted('pnpm prettier --write', part))
  else if (prettier.status !== 0) throw unexpected('Prettier', prettier)
  if (!ESLINT_FILES.test(file)) return problems
  const eslint = run(bin('eslint'), ['--format', 'json', file], cwd)
  if (eslint.status !== 0 && eslint.status !== 1)
    throw unexpected('ESLint', eslint)
  const results = JSON.parse(eslint.stdout) as EslintResult[]
  const findings = (results[0]?.messages ?? []).map((found) => ({
    rule: found.ruleId ?? 'eslint',
    message: found.message,
    line: found.line ?? 0,
    column: found.column ?? 0,
  }))
  return problems.concat(withSourceLine(file, findings))
}

function pythonProblems(root: string, file: string): Problem[] {
  const cwd = join(root, PYTHON_PART)
  const problems: Problem[] = []
  const format = run('uv', ['run', 'ruff', 'format', '--check', file], cwd)
  if (format.status === 1)
    problems.push(unformatted('uv run ruff format', PYTHON_PART))
  else if (format.status !== 0) throw unexpected('ruff format', format)
  const check = run(
    'uv',
    ['run', 'ruff', 'check', '--output-format', 'json', file],
    cwd,
  )
  if (check.status !== 0 && check.status !== 1)
    throw unexpected('ruff check', check)
  const violations = JSON.parse(check.stdout) as RuffViolation[]
  const findings = violations.map((found) => ({
    rule: found.code ?? 'ruff',
    message: found.message,
    line: found.location?.row ?? 0,
    column: found.location?.column ?? 0,
  }))
  return problems.concat(withSourceLine(file, findings))
}

// The format and lint problems of the file at `path`, relative to the root of
// its working copy. A file outside the three parts has none.
export function problemsOf(root: string, path: string): Problem[] {
  const file = join(root, path)
  const part = NODE_PARTS.find((directory) => path.startsWith(directory))
  if (part) return nodeProblems(root, part, file)
  if (path.startsWith(PYTHON_PART) && path.endsWith('.py'))
    return pythonProblems(root, file)
  return []
}
