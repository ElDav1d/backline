// The shell commands no agent session runs: merging a pull request, pushing to
// main, forcing a push, skipping git hooks, reading a secret, and changing the
// variables that say what kind of session this is.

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
): Refusal {
  for (const { words, earlier } of parseCommands(commandLine)) {
    const directory = folderAfter(earlier, startsIn, folders)
    const reason =
      sessionVariableRefusal(words) ??
      hooksPathRefusal(words) ??
      secretRefusal(words) ??
      nestedRefusal(words, folders, directory) ??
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
  const reason =
    'No se cambian las variables que dicen qué tipo de sesión es esta.'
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
  return touchesHooks
    ? 'No se saltan los hooks de git: `core.hooksPath` no se cambia.'
    : null
}

// A path may follow an `=`, a `:` or a `,`, or an `@`, as in `curl -d @.env`,
// which sends the file.
function secretRefusal(words: Command): Refusal {
  return words.some((word) => word.split(/[=:,@]/).some(isSecretPath))
    ? 'Un agente no lee ni escribe secretos: ese fichero `.env` no se toca.'
    : null
}

function nestedRefusal(
  words: Command,
  folders: Folders,
  directory: string | null,
): Refusal {
  const shell = programIndex(words, SHELLS)
  if (shell !== -1) {
    const flag = words.findIndex(
      (word, index) => index > shell && /^-[a-z]*c$/.test(word),
    )
    const script = flag === -1 ? undefined : words[flag + 1]
    if (script !== undefined) return refusal(script, folders, directory)
  }
  const evaluated = programIndex(words, ['eval'])
  if (evaluated !== -1)
    return refusal(words.slice(evaluated + 1).join(' '), folders, directory)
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

  if (args.includes('--no-verify'))
    return 'No se saltan los hooks de git: `--no-verify` no se usa.'
  if (subcommand === 'commit' && args.some(isCommitNoVerify))
    return 'No se saltan los hooks de git: `git commit -n` es `--no-verify`.'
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
  const forced = 'No se fuerza un push.'
  const toMain = `No se empuja a \`${MAIN}\`: \`${MAIN}\` solo cambia por una PR, y solo la fusiona David.`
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
  const reason = 'Un agente no fusiona una PR: solo la fusiona David.'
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
