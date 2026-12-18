// The times a hook stopped a session, read from its transcript: which hook,
// at which step, and what it refused. Only the refusal is written down, never
// what a refused command would have read.

import { isSecretPath } from '../../../.claude/hooks/lib/commands.ts'

export type HookName = 'pre-tool-use' | 'post-tool-use' | 'stop'

export interface Block {
  hook: HookName
  // The turn of the session, from 1, in which the hook stopped it.
  step: number
  // The command or the path the hook refused. Missing for a hook that does
  // not let the session stop, which refuses no tool.
  denied?: string
  // What the hook said, its first line.
  reason?: string
}

interface ToolUse {
  type?: string
  id?: string
  name?: string
  input?: { command?: unknown; file_path?: unknown; notebook_path?: unknown }
}

// One line of a session's transcript, as far as hooks show in it.
interface Entry {
  type?: string
  message?: { id?: string; content?: unknown }
  attachment?: {
    type?: string
    hookName?: string
    hookEvent?: string
    toolUseID?: string
    stderr?: unknown
    stdout?: unknown
    content?: unknown
  }
  permissionDecision?: {
    source?: string
    reason?: unknown
    toolUseID?: string
  }
}

const LIMIT = 200

function parse(line: string): Entry | null {
  try {
    return JSON.parse(line) as Entry
  } catch {
    return null
  }
}

function hookOf(name: string | undefined): HookName {
  const hook = (name ?? '').split(':')[0]?.toLowerCase()
  if (hook === 'posttooluse') return 'post-tool-use'
  if (hook === 'stop') return 'stop'
  return 'pre-tool-use'
}

// What a hook said, as a reason that is the same each time it has the same
// cause: its first line without what changes (the attempt, the file in
// backticks), and, for the stop, the checks that failed.
function motive(text: unknown): string | undefined {
  if (typeof text !== 'string') return undefined
  const [first = ''] = text.trim().split('\n')
  const line = first
    .replace(/\s*\(intento \d+ de \d+\)/, '')
    .replace(/`[^`]*`/g, '`…`')
    .replace(/[.:]$/, '')
  const failed = [...text.matchAll(/`(pnpm check:[\w-]+)` falla/g)].map(
    (match) => match[1],
  )
  const reason = failed.length > 0 ? `${line}: ${failed.join(', ')}` : line
  return reason ? reason.slice(0, LIMIT) : undefined
}

// The message of a blocking error: the stop leaves it as JSON on its output,
// the other hooks as text on their error output.
function messageOf(attachment: NonNullable<Entry['attachment']>): unknown {
  for (const text of [attachment.stderr, attachment.stdout]) {
    if (typeof text !== 'string' || !text.trim()) continue
    try {
      const { reason } = JSON.parse(text) as { reason?: unknown }
      if (typeof reason === 'string') return reason
    } catch {
      // Not JSON: it is the message.
    }
    return text
  }
  return attachment.content
}

// What a tool call asked for. A command that names a secret is written down
// as that path alone, so that nothing around it is kept.
function deniedBy(call: ToolUse | undefined): string | undefined {
  const input = call?.input
  if (!input) return undefined
  const path = input.file_path ?? input.notebook_path
  if (typeof path === 'string') return path.slice(0, LIMIT)
  if (typeof input.command !== 'string') return undefined
  const secret = input.command.split(/[\s=:,<>'"$()`;|&]+/).find(isSecretPath)
  return (secret ?? input.command).slice(0, LIMIT)
}

export function blocksOf(transcript: string): Block[] {
  const blocks: Block[] = []
  const calls = new Map<string, ToolUse>()
  let last: ToolUse | undefined
  // Claude Code writes each piece of an answer (its thinking, its text, each
  // action) as a line of its own, all with the id of the answer.
  const answers = new Set<string>()
  for (const line of transcript.split('\n')) {
    const entry = parse(line)
    if (!entry) continue
    if (entry.type === 'assistant') {
      answers.add(entry.message?.id ?? `line ${answers.size}`)
      const content = entry.message?.content
      for (const part of Array.isArray(content) ? (content as ToolUse[]) : []) {
        if (part.type !== 'tool_use') continue
        last = part
        if (part.id) calls.set(part.id, part)
      }
    }
    const step = answers.size
    const attachment = entry.attachment
    if (attachment?.type === 'hook_blocking_error') {
      const hook = hookOf(attachment.hookEvent ?? attachment.hookName)
      const call =
        (attachment.toolUseID && calls.get(attachment.toolUseID)) || last
      blocks.push({
        hook,
        step,
        ...(hook !== 'stop' && { denied: deniedBy(call) }),
        reason: motive(messageOf(attachment)),
      })
    } else if (entry.permissionDecision?.source === 'hook') {
      const decision = entry.permissionDecision
      blocks.push({
        hook: 'pre-tool-use',
        step,
        denied: deniedBy(
          (decision.toolUseID && calls.get(decision.toolUseID)) || last,
        ),
        reason: motive(decision.reason),
      })
    }
  }
  return blocks
}
