// The shell commands no agent session runs: merging a pull request, pushing to
// main, forcing a push, skipping git hooks, reading a secret, and changing the
// variables that say what kind of session this is.

import { basename } from 'node:path'
import { parseCommands } from './shell.mjs'

const MAIN = 'main'
const SHELLS = ['bash', 'sh', 'zsh']
const SESSION_VARIABLES =
  /^(CLAUDECODE|CLAUDE_CODE_CHILD_SESSION|CLAUDE_JOB_DIR|CLAUDE_CODE_REMOTE|BACKLINE_[A-Z_]+)$/
const ASSIGNMENT = /^([A-Za-z_][A-Za-z0-9_]*)=/
const GIT_OPTIONS_WITH_VALUE = [
  '-C',
  '-c',
  '--git-dir',
  '--work-tree',
  '--namespace',
  '--exec-path',
  '--config-env',
]
const PUSH_OPTIONS_WITH_VALUE = [
  '-o',
  '--push-option',
  '--repo',
  '--receive-pack',
  '--exec',
]
const COMMIT_SHORT_OPTIONS_WITH_VALUE = 'mFCcuSt'

export function isSecretPath(path) {
  const name = basename(path)
  return /^\.env(\..+)?$/.test(name) && name !== '.env.example'
}

// Returns why the command is refused, or null when it may run.
// `currentBranch(directory)` answers for the directory a git command runs in.
export function refusal(commandLine, currentBranch) {
  for (const words of parseCommands(commandLine)) {
    const reason =
      sessionVariableRefusal(words) ??
      hooksPathRefusal(words) ??
      secretRefusal(words) ??
      nestedRefusal(words, currentBranch) ??
      gitRefusal(words, currentBranch) ??
      ghRefusal(words)
    if (reason) return reason
  }
  return null
}

function sessionVariableRefusal(words) {
  const reason =
    'No se cambian las variables que dicen qué tipo de sesión es esta.'
  const program = words.findIndex((word) => !ASSIGNMENT.test(word))
  const assigns = program === -1 || ['env', 'export'].includes(words[program])
  for (const [index, word] of words.entries()) {
    const assigned = word.match(ASSIGNMENT)
    if (assigned && (index < program || assigns))
      if (SESSION_VARIABLES.test(assigned[1])) return reason
    const removes = ['unset', '-u', '--unset'].includes(words[index - 1])
    if (removes && SESSION_VARIABLES.test(word)) return reason
    if (word.startsWith('--unset=') && SESSION_VARIABLES.test(word.slice(8)))
      return reason
  }
  const env = programIndex(words, ['env'])
  if (env !== -1 && ['-i', '-'].includes(words[env + 1])) return reason
  return null
}

function hooksPathRefusal(words) {
  const touchesHooks = words.some(
    (word) => /core\.hookspath/i.test(word) || /^GIT_CONFIG/.test(word),
  )
  return touchesHooks
    ? 'No se saltan los hooks de git: `core.hooksPath` no se cambia.'
    : null
}

function secretRefusal(words) {
  return words.some((word) => word.split(/[=:,]/).some(isSecretPath))
    ? 'Un agente no lee ni escribe secretos: ese fichero `.env` no se toca.'
    : null
}

function nestedRefusal(words, currentBranch) {
  const shell = programIndex(words, SHELLS)
  if (shell !== -1) {
    const flag = words.findIndex(
      (word, index) => index > shell && /^-[a-z]*c$/.test(word),
    )
    if (flag !== -1 && words[flag + 1] !== undefined)
      return refusal(words[flag + 1], currentBranch)
  }
  const evaluated = programIndex(words, ['eval'])
  if (evaluated !== -1)
    return refusal(words.slice(evaluated + 1).join(' '), currentBranch)
  return null
}

function gitRefusal(words, currentBranch) {
  const start = programIndex(words, ['git'])
  if (start === -1) return null
  let directory = null
  let index = start + 1
  while (index < words.length && words[index].startsWith('-')) {
    if (words[index] === '-C') directory = words[index + 1]
    index += GIT_OPTIONS_WITH_VALUE.includes(words[index]) ? 2 : 1
  }
  const subcommand = words[index]
  const args = words.slice(index + 1)

  if (args.includes('--no-verify'))
    return 'No se saltan los hooks de git: `--no-verify` no se usa.'
  if (subcommand === 'commit' && args.some(isCommitNoVerify))
    return 'No se saltan los hooks de git: `git commit -n` es `--no-verify`.'
  if (subcommand === 'push')
    return pushRefusal(args, () => currentBranch(directory))
  return null
}

function isCommitNoVerify(arg) {
  if (!/^-[A-Za-z]+$/.test(arg)) return false
  for (const letter of arg.slice(1)) {
    if (letter === 'n') return true
    if (COMMIT_SHORT_OPTIONS_WITH_VALUE.includes(letter)) return false
  }
  return false
}

function pushRefusal(args, currentBranch) {
  const forced = 'No se fuerza un push.'
  const toMain = `No se empuja a \`${MAIN}\`: \`${MAIN}\` solo cambia por una PR, y solo la fusiona David.`
  const positional = []
  for (let index = 0; index < args.length; index++) {
    const arg = args[index]
    if (arg === '--') {
      positional.push(...args.slice(index + 1))
      break
    }
    if (/^--force/.test(arg) || arg === '--mirror') return forced
    if (/^-[A-Za-z]+$/.test(arg) && arg.includes('f')) return forced
    if (['--all', '--branches'].includes(arg)) return toMain
    if (PUSH_OPTIONS_WITH_VALUE.includes(arg)) index++
    else if (!arg.startsWith('-')) positional.push(arg)
  }
  const refspecs = positional.slice(1)
  if (refspecs.some((refspec) => refspec.startsWith('+'))) return forced
  const destinations =
    refspecs.length > 0 ? refspecs.map(destination) : ['HEAD']
  const resolved = destinations.map((name) =>
    name === 'HEAD' || name === '@' ? currentBranch() : name,
  )
  return resolved.includes(MAIN) ? toMain : null
}

function destination(refspec) {
  const target = refspec.includes(':') ? refspec.split(':')[1] : refspec
  return target.replace(/^refs\/heads\//, '')
}

function ghRefusal(words) {
  const start = programIndex(words, ['gh'])
  if (start === -1) return null
  const reason = 'Un agente no fusiona una PR: solo la fusiona David.'
  const args = words.slice(start + 1)
  const positional = args.filter(
    (arg, index) =>
      !arg.startsWith('-') && !['-R', '--repo'].includes(args[index - 1]),
  )
  if (positional[0] === 'pr' && positional[1] === 'merge') return reason
  const mergesThroughApi = args.some(
    (arg) =>
      /\/pulls\/[^/]+\/merge\b/.test(arg) ||
      /mergePullRequest|enablePullRequestAutoMerge/.test(arg),
  )
  if (positional[0] === 'api' && mergesThroughApi) return reason
  return null
}

function programIndex(words, names) {
  return words.findIndex((word) => names.includes(basename(word)))
}
