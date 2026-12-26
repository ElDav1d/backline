// The shell commands no agent session runs: merging a pull request, pushing to
// main, forcing a push, skipping git hooks, reading a secret, and changing the
// variables that say what kind of session this is. And, only for a background
// session, going to the debugging port of a browser.

import { homedir } from 'node:os'
import { basename, isAbsolute, join } from 'node:path'
import { parseCommands, type Command } from './shell.ts'

// Why a command or a write is refused. Null when it may go ahead.
export type Refusal = string | null

// What the refusals ask about the folders a command line names. A folder is
// null when neither the command nor an earlier `cd` names one.
export interface Folders {
  // The branch of the folder a git command runs in.
  branchOf: (folder: string | null) => string | null
  exists: (folder: string) => boolean
}

const MAIN = 'main'

// Why each refusal says no. `.claude/settings.json` repeats as
// `permissions.deny` rules, the second layer, those with no exception that a
// rule can tell apart. `.claude/hooks/test/deny-rules.test.ts` fails if a key
// has no entry in its table, its rules or why it has none, or a rule belongs to
// no key.
export const REASONS = {
  merge: 'Un agente no fusiona una PR: solo la fusiona David.',
  forcePush: 'No se fuerza un push.',
  pushToMain: `No se empuja a \`${MAIN}\`: \`${MAIN}\` solo cambia por una PR, y solo la fusiona David.`,
  noVerify: 'No se saltan los hooks de git: `--no-verify` no se usa.',
  commitNoVerify:
    'No se saltan los hooks de git: `git commit -n` es `--no-verify`.',
  hooksPath: 'No se saltan los hooks de git: `core.hooksPath` no se cambia.',
  secret:
    'Un agente no lee ni escribe secretos: ese fichero `.env` no se toca.',
  sessionVariables:
    'No se cambian las variables que dicen qué tipo de sesión es esta.',
  debugPort:
    'Una sesión de fondo no va al puerto de depuración 9222: detrás puede haber un Chrome con sesiones iniciadas. Usa tu propio navegador, el de Chrome DevTools.',
} as const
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
// The ways a command line names the debugging port. A list of patterns: it does
// not cover every shortcut, such as a port written into a variable.
const DEBUG_PORT = [/:9222(?!\d)/, /\/dev\/(tcp|udp)\/[^/]+\/9222(?!\d)/]
// The programs that take the port as an argument of its own, after the host.
const SOCKETS = ['nc', 'ncat', 'netcat', 'telnet']
// The programs that only write or search for the address, as in a commit, a
// pull request or a search.
const CITING = ['git', 'gh', 'grep']
// A word that is a redirection, such as `2>&1` or `&>`, not an argument.
const REDIRECTION = /^(\d*|&)[<>]/
const COMMIT_SHORT_OPTIONS_WITH_VALUE = 'mFCcuSt'

export function isSecretPath(path: string): boolean {
  const name = basename(path)
  return /^\.env(\..+)?$/.test(name) && name !== '.env.example'
}

export function refusal(
  commandLine: string,
  folders: Folders,
  startsIn: string | null = null,
  background = false,
): Refusal {
  for (const { words, patterns, earlier } of parseCommands(commandLine)) {
    const directory = folderAfter(earlier, startsIn, folders)
    const reason =
      sessionVariableRefusal(words) ??
      hooksPathRefusal(words) ??
      secretRefusal(patterns) ??
      (background ? debugPortRefusal(words) : null) ??
      nestedRefusal(words, folders, directory, background) ??
      gitRefusal(words, folders, directory) ??
      ghRefusal(words)
    if (reason) return reason
  }
  return null
}

// The folder the shell is in after some commands. A `cd` to a folder that is
// not there, or that cannot be read from the text, is ignored.
function folderAfter(
  commands: Command[],
  startsIn: string | null,
  folders: Folders,
): string | null {
  let directory = startsIn
  for (const [program, ...args] of commands) {
    const target = args.find((arg) => !/^-./.test(arg))
    if (program !== 'cd' || target === undefined) continue
    const next = inFolder(directory, target.replace(/^~(?=\/|$)/, homedir()))
    if (folders.exists(next)) directory = next
  }
  return directory
}

function inFolder(directory: string | null, path: string): string {
  return isAbsolute(path) ? path : join(directory ?? '.', path)
}

function isSessionVariable(name: string | undefined): boolean {
  return name !== undefined && SESSION_VARIABLES.test(name)
}

function sessionVariableRefusal(words: Command): Refusal {
  const reason = REASONS.sessionVariables
  const program = words.findIndex((word) => !ASSIGNMENT.test(word))
  const assigns =
    program === -1 || ['env', 'export'].includes(words[program] ?? '')
  for (const [index, word] of words.entries()) {
    const assigned = word.match(ASSIGNMENT)?.[1]
    if (assigned !== undefined && (index < program || assigns))
      if (isSessionVariable(assigned)) return reason
    const removes = ['unset', '-u', '--unset'].includes(words[index - 1] ?? '')
    if (removes && isSessionVariable(word)) return reason
    if (word.startsWith('--unset=') && isSessionVariable(word.slice(8)))
      return reason
  }
  const env = programIndex(words, ['env'])
  if (env !== -1 && ['-i', '-'].includes(words[env + 1] ?? '')) return reason
  return null
}

function hooksPathRefusal(words: Command): Refusal {
  const touchesHooks = words.some(
    (word) => /core\.hookspath/i.test(word) || /^GIT_CONFIG/.test(word),
  )
  return touchesHooks ? REASONS.hooksPath : null
}

// A path may follow an `=`, a `:`, a `,`, an `@`, as in `curl -d @.env`,
// which sends the file, or a `<` or a `>` glued to it, as in `cat <.env` or
// `echo x >.env`, and a `;` may
// follow it, as in
// `curl -F 'file=@.env;type=text/plain'`. A wildcard that may reach a secret,
// such as `.env*` or `.en?`, counts as the secret.
function secretRefusal(patterns: string[]): Refusal {
  const reachesSecret = (piece: string): boolean => {
    const name = basename(piece)
    return (
      isSecretPath(name.replace(/\\(.)/g, '$1')) || wildcardReachesSecret(name)
    )
  }
  return patterns.some((pattern) =>
    pattern.split(/[=:,@;<>]/).some(reachesSecret),
  )
    ? REASONS.secret
    : null
}

// One part of a file name pattern: a `*`, or what one letter may be.
type Part = 'any' | ((letter: string) => boolean)

function partsOf(pattern: string): { parts: Part[]; wildcard: boolean } {
  const parts: Part[] = []
  let wildcard = false
  for (let i = 0; i < pattern.length; i++) {
    const char = pattern.charAt(i)
    const close = pattern.indexOf(']', i + 2)
    if (char === '\\') {
      const escaped = pattern.charAt(++i)
      parts.push((letter) => letter === escaped)
    } else if (char === '*' || char === '?' || (char === '[' && close !== -1)) {
      wildcard = true
      if (char === '*') parts.push('any')
      else if (char === '?') parts.push(() => true)
      else {
        parts.push(inSet(pattern.slice(i + 1, close)))
        i = close
      }
    } else parts.push((letter) => letter === char)
  }
  return { parts, wildcard }
}

// What a `[…]` matches. One the hook cannot read matches every letter.
function inSet(set: string): (letter: string) => boolean {
  try {
    const expression = new RegExp(
      `[${set.replace(/^[!^]/, '^').replace(/^(\^?)\]/, '$1\\]')}]`,
    )
    return (letter) => expression.test(letter)
  } catch {
    return () => true
  }
}

// Whether a file name pattern with a wildcard may match `.env` or `.env.<…>`.
// The shell only matches a leading dot that the pattern writes as it is.
function wildcardReachesSecret(pattern: string): boolean {
  const { parts, wildcard } = partsOf(pattern)
  if (!wildcard || !pattern.startsWith('.')) return false
  const prefix = '.env.'
  // Whether the parts from `part` on may match the rest of a secret name once
  // `letter` letters of `.env.` are matched.
  const matches = (part: number, letter: number): boolean => {
    if (letter === prefix.length) return part < parts.length
    const next = parts[part]
    if (next === undefined) return letter === prefix.length - 1
    if (next === 'any')
      return matches(part + 1, letter) || matches(part, letter + 1)
    return next(prefix.charAt(letter)) && matches(part + 1, letter + 1)
  }
  return matches(0, 0)
}

function debugPortRefusal(words: Command): Refusal {
  const program = words.find((word) => !ASSIGNMENT.test(word))
  if (program !== undefined && CITING.includes(basename(program))) return null
  const named = words.some((word) =>
    DEBUG_PORT.some((pattern) => pattern.test(word)),
  )
  const socket = programIndex(words, SOCKETS) !== -1 && words.includes('9222')
  return named || socket ? REASONS.debugPort : null
}

function nestedRefusal(
  words: Command,
  folders: Folders,
  directory: string | null,
  background: boolean,
): Refusal {
  const shell = programIndex(words, SHELLS)
  if (shell !== -1) {
    const flag = words.findIndex(
      (word, index) => index > shell && /^-[a-z]*c$/.test(word),
    )
    const script = flag === -1 ? undefined : words[flag + 1]
    if (script !== undefined)
      return refusal(script, folders, directory, background)
  }
  const evaluated = programIndex(words, ['eval'])
  if (evaluated !== -1) {
    const script = words.slice(evaluated + 1).join(' ')
    return refusal(script, folders, directory, background)
  }
  return null
}

function gitRefusal(
  words: Command,
  folders: Folders,
  shellIn: string | null,
): Refusal {
  const start = programIndex(words, ['git'])
  if (start === -1) return null
  let directory = shellIn
  let index = start + 1
  for (
    let option = words[index];
    option?.startsWith('-');
    option = words[index]
  ) {
    const value = words[index + 1]
    if (option === '-C' && value !== undefined)
      directory = inFolder(shellIn, value)
    index += GIT_OPTIONS_WITH_VALUE.includes(option) ? 2 : 1
  }
  const subcommand = words[index]
  const args = words.slice(index + 1)

  if (args.includes('--no-verify')) return REASONS.noVerify
  if (subcommand === 'commit' && args.some(isCommitNoVerify))
    return REASONS.commitNoVerify
  if (subcommand === 'push')
    return pushRefusal(args, () => folders.branchOf(directory))
  return null
}

function isCommitNoVerify(arg: string): boolean {
  if (!/^-[A-Za-z]+$/.test(arg)) return false
  for (const letter of arg.slice(1)) {
    if (letter === 'n') return true
    if (COMMIT_SHORT_OPTIONS_WITH_VALUE.includes(letter)) return false
  }
  return false
}

function pushRefusal(
  args: string[],
  currentBranch: () => string | null,
): Refusal {
  const forced = REASONS.forcePush
  const toMain = REASONS.pushToMain
  const positional: string[] = []
  for (const [index, arg] of args.entries()) {
    if (PUSH_OPTIONS_WITH_VALUE.includes(args[index - 1] ?? '')) continue
    if (arg === '--') {
      positional.push(...args.slice(index + 1))
      break
    }
    if (/^--force/.test(arg) || arg === '--mirror') return forced
    if (/^-[A-Za-z]+$/.test(arg) && arg.includes('f')) return forced
    if (['--all', '--branches'].includes(arg)) return toMain
    if (REDIRECTION.test(arg)) continue
    if (!arg.startsWith('-')) positional.push(arg)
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

function destination(refspec: string): string {
  const target = refspec.split(':')[1] ?? refspec
  return target.replace(/^refs\/heads\//, '')
}

function ghRefusal(words: Command): Refusal {
  const start = programIndex(words, ['gh'])
  if (start === -1) return null
  const reason = REASONS.merge
  const args = words.slice(start + 1)
  const positional = args.filter(
    (arg, index) =>
      !arg.startsWith('-') && !['-R', '--repo'].includes(args[index - 1] ?? ''),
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

function programIndex(words: Command, names: string[]): number {
  return words.findIndex((word) => names.includes(basename(word)))
}
