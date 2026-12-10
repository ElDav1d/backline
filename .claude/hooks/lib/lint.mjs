// Format and lint for one file, with the tools of the part it belongs to.

import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const NODE_PARTS = ['apps/web/', 'packages/ui/']
const PYTHON_PART = 'apps/api/'
const ESLINT_FILES = /\.[cm]?[jt]sx?$/

export class ToolFailure extends Error {}

function run(command, args, cwd) {
  const result = spawnSync(command, args, { cwd, encoding: 'utf8' })
  if (result.error)
    throw new ToolFailure(`\`${command}\` no arranca: ${result.error.message}`)
  return result
}

function unexpected(tool, result) {
  return new ToolFailure(
    `${tool} ha fallado:\n${result.stderr || result.stdout}`,
  )
}

function withSourceLine(file, problems) {
  const lines = readFileSync(file, 'utf8').split('\n')
  return problems.map(({ rule, message, line, column }) => ({
    key: `${rule}|${message}|${(lines[line - 1] ?? '').trim()}`,
    text: `${line}:${column} ${rule}: ${message}`,
  }))
}

function nodeProblems(root, part, file) {
  const cwd = join(root, part)
  const bin = (tool) => join(cwd, 'node_modules', '.bin', tool)
  const problems = []
  const prettier = run(
    bin('prettier'),
    ['--check', '--ignore-unknown', file],
    cwd,
  )
  if (prettier.status === 1)
    problems.push({
      key: 'format',
      text: `formato: arréglalo con \`pnpm prettier --write\` dentro de \`${part}\``,
    })
  else if (prettier.status !== 0) throw unexpected('Prettier', prettier)
  if (!ESLINT_FILES.test(file)) return problems
  const eslint = run(bin('eslint'), ['--format', 'json', file], cwd)
  if (eslint.status !== 0 && eslint.status !== 1)
    throw unexpected('ESLint', eslint)
  const messages = JSON.parse(eslint.stdout)[0]?.messages ?? []
  return problems.concat(
    withSourceLine(
      file,
      messages.map((found) => ({
        rule: found.ruleId ?? 'eslint',
        message: found.message,
        line: found.line ?? 0,
        column: found.column ?? 0,
      })),
    ),
  )
}

function pythonProblems(root, file) {
  const cwd = join(root, PYTHON_PART)
  const problems = []
  const format = run('uv', ['run', 'ruff', 'format', '--check', file], cwd)
  if (format.status === 1)
    problems.push({
      key: 'format',
      text: `formato: arréglalo con \`uv run ruff format\` dentro de \`${PYTHON_PART}\``,
    })
  else if (format.status !== 0) throw unexpected('ruff format', format)
  const check = run(
    'uv',
    ['run', 'ruff', 'check', '--output-format', 'json', file],
    cwd,
  )
  if (check.status !== 0 && check.status !== 1)
    throw unexpected('ruff check', check)
  return problems.concat(
    withSourceLine(
      file,
      JSON.parse(check.stdout).map((found) => ({
        rule: found.code ?? 'ruff',
        message: found.message,
        line: found.location?.row ?? 0,
        column: found.location?.column ?? 0,
      })),
    ),
  )
}

// The format and lint problems of the file at `path`, relative to the root of
// its working copy. A file outside the three parts has none.
export function problemsOf(root, path) {
  const file = join(root, path)
  const part = NODE_PARTS.find((directory) => path.startsWith(directory))
  if (part) return nodeProblems(root, part, file)
  if (path.startsWith(PYTHON_PART) && path.endsWith('.py'))
    return pythonProblems(root, file)
  return []
}
