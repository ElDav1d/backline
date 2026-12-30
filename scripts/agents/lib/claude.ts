// Runs one headless session of Claude Code and writes down in its record how
// it went: `run.ts` for the agent that builds, `chain.ts` for the phases
// around it.

import { spawnSync } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { blocksOf } from './blocks.ts'
import { transcriptOf } from './guides.ts'
import { allRuns, mainRoot, readRun, writeRun, type Run } from './runs.ts'
import { budgetFor } from './session.ts'

// What `claude -p --output-format json` answers, as far as the record needs it.
interface Result {
  // `error_max_budget_usd` when the session stopped at its ceiling.
  subtype?: string
  session_id?: string
  duration_ms?: number
  total_cost_usd?: number
  // With `--json-schema`, what the session answers.
  structured_output?: unknown
}

// What a phase adds to the session of an agent.
export interface Extra {
  schema?: object
  plugin?: string | null
  denied?: string[]
  env?: NodeJS.ProcessEnv
}

// The plugin with the expert skills is called `experts`.
const EXPERT = /^experts:/

interface Entry {
  type?: string
  // The answers of a subagent, whose context is its own.
  isSidechain?: boolean
  message?: {
    content?: unknown
    usage?: {
      input_tokens?: number
      cache_creation_input_tokens?: number
      cache_read_input_tokens?: number
    }
  }
}

function answersOf(transcript: string): Entry[] {
  return transcript.split('\n').flatMap((line) => {
    try {
      const entry = JSON.parse(line) as Entry
      return entry.type === 'assistant' ? [entry] : []
    } catch {
      return []
    }
  })
}

// The most tokens the session had in its context in one answer: what it sent,
// read from the cache or not.
export function maxContext(transcript: string): number | null {
  const sizes = answersOf(transcript).flatMap(({ isSidechain, message }) =>
    message?.usage && !isSidechain
      ? [
          (message.usage.input_tokens ?? 0) +
            (message.usage.cache_creation_input_tokens ?? 0) +
            (message.usage.cache_read_input_tokens ?? 0),
        ]
      : [],
  )
  return sizes.length === 0 ? null : Math.max(...sizes)
}

// The expert skills the session invoked, without the name of their plugin.
export function invokedExperts(transcript: string): string[] {
  const skills = answersOf(transcript)
    .flatMap(({ message }) =>
      Array.isArray(message?.content)
        ? (message.content as { name?: string; input?: { skill?: unknown } }[])
        : [],
    )
    .filter(({ name }) => name === 'Skill')
    .map(({ input }) => String(input?.skill))
    .filter((skill) => EXPERT.test(skill))
    .map((skill) => skill.replace(EXPERT, ''))
  return [...new Set(skills)]
}

export function readTranscriptOf(sessionId: string | null): string | null {
  const file = sessionId && transcriptOf(sessionId)
  return file ? readFileSync(file, 'utf8') : null
}

// Runs the session of a record in its worktree, resuming the one it names if
// it is a round, and writes the end down. Gives what the session answered
// under the schema, null without an answer, and its transcript.
export function runClaude(
  file: string,
  run: Run,
  prompt: string,
  { schema, plugin, denied = [], env = process.env }: Extra = {},
): { answer: unknown; transcript: string | null } {
  // Claude Code reports the cost of the whole session and keeps one
  // transcript, so a round only writes down what it adds to the runs before it.
  const resumed = run.round ? (run.sessionId ?? null) : null
  const spentBefore = allRuns(mainRoot(run.worktree))
    .filter((earlier) => resumed && earlier.sessionId === resumed)
    .reduce((sum, earlier) => sum + (earlier.costUsd ?? 0), 0)
  const blocksBefore = blocksOf(readTranscriptOf(resumed) ?? '').length

  // A new session gets its id from here and has it in the record before it
  // starts: one that is cut can still be resumed.
  const id = resumed ?? randomUUID()
  writeRun(file, { ...readRun(file), sessionId: id })

  const session = spawnSync(
    'claude',
    [
      '-p',
      prompt,
      ...(resumed ? ['--resume', resumed] : ['--session-id', id]),
      '--model',
      run.model,
      '--effort',
      run.effort,
      '--max-budget-usd',
      budgetFor(run.model, spentBefore),
      '--output-format',
      'json',
      ...(schema ? ['--json-schema', JSON.stringify(schema)] : []),
      '--permission-mode',
      'bypassPermissions',
      // Only the project's configuration and the one MCP server the agents use,
      // not David's own: they doubled the context before the first turn.
      '--setting-sources',
      'project',
      '--strict-mcp-config',
      '--mcp-config',
      join(import.meta.dirname, '../mcp.json'),
      ...(plugin ? ['--plugin-dir', plugin] : []),
      ...(denied.length > 0 ? ['--disallowedTools', ...denied] : []),
    ],
    { cwd: run.worktree, env, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 },
  )
  process.stderr.write(session.stderr ?? '')
  let result: Result | null = null
  try {
    result = JSON.parse(session.stdout ?? '') as Result
  } catch {
    // The session ended without a result: the record says so with nulls.
  }
  const sessionId = result?.session_id ?? id
  const transcript = readTranscriptOf(sessionId)
  const blocks = transcript === null ? null : blocksOf(transcript)

  // The session no longer counts against the limit once it ends, while the CI
  // still runs and the review is made.
  writeRun(file, {
    ...readRun(file),
    endedAt: new Date().toISOString(),
    sessionId,
    durationMs: result?.duration_ms ?? null,
    costUsd:
      result?.total_cost_usd === undefined
        ? null
        : result.total_cost_usd - spentBefore,
    ...(result?.subtype === 'error_max_budget_usd' && { budgetReached: true }),
    hookBlocks: blocks === null ? null : blocks.length - blocksBefore,
    ...(blocks && { blocks: blocks.slice(blocksBefore) }),
    maxContext: transcript === null ? null : maxContext(transcript),
  })
  return { answer: result?.structured_output ?? null, transcript }
}
