// Whether a background session opened the guide of `docs/agents/` that
// belongs to each part its ticket touched. The files its branch or its PR
// changed say the parts, and its transcript says the guides: its tool calls.

import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join, relative } from 'node:path'
import { spawnSync } from 'node:child_process'

// The guide that carries the name of each part. A part without one, like the
// end-to-end tests, does not count.
export const GUIDES: Record<string, string> = {
  web: 'docs/agents/web.md',
  ui: 'docs/agents/contract-photo.md',
  api: 'docs/agents/server.md',
  guards: 'docs/agents/guards.md',
}

// The paths whose change makes a part's guide the one to read. Not the table
// of `.claude/hooks/lib/parts.ts`, which says what to check: there the lock
// file, the CI or the glossary belong to several parts, and all of `docs/` to
// the guards.
const PATHS: Record<string, string[]> = {
  web: ['apps/web/'],
  ui: ['packages/ui/', 'contract-photo/'],
  api: ['apps/api/', 'specs/', 'render.yaml'],
  guards: [
    '.claude/hooks/',
    '.claude/settings.json',
    '.githooks/',
    '.github/',
    'scripts/agents/',
  ],
}

// The parts with a guide that a list of paths touches.
export function partsOf(files: string[]): string[] {
  return Object.keys(GUIDES).filter((part) =>
    files.some((file) =>
      (PATHS[part] ?? []).some((path) =>
        path.endsWith('/') ? file.startsWith(path) : file === path,
      ),
    ),
  )
}

export interface Reading {
  // The parts with a guide that the session's edits touched.
  parts: string[]
  // The guides opened with the Read tool.
  read: string[]
  // The guides opened some other way, with a shell command like `cat`.
  shell: string[]
}

interface Block {
  type?: string
  name?: string
  input?: { file_path?: string; command?: string }
}
interface Entry {
  message?: { content?: Block[] | string }
}

// The transcript of a session, which Claude Code keeps in a folder of the
// worktree it ran in.
export function transcriptOf(sessionId: string): string | null {
  const projects = join(
    process.env.CLAUDE_CONFIG_DIR ?? join(homedir(), '.claude'),
    'projects',
  )
  let folders: string[]
  try {
    folders = readdirSync(projects)
  } catch {
    return null
  }
  const found = folders
    .map((folder) => join(projects, folder, `${sessionId}.jsonl`))
    .find((file) => existsSync(file))
  return found ?? null
}

function calls(transcript: string): Block[] {
  return transcript.split('\n').flatMap((line) => {
    try {
      const content = (JSON.parse(line) as Entry).message?.content
      return Array.isArray(content)
        ? content.filter((block) => block.type === 'tool_use')
        : []
    } catch {
      return []
    }
  })
}

// The files a run changed: those of its branch since `main` as it was when
// the run started or, once the branch is gone, those of its PR. Null when
// neither says.
export function changedFiles(
  root: string,
  branch: string,
  startedAt: string,
): string[] | null {
  const files = branchFiles(root, branch, startedAt)
  return files.length > 0 ? files : prFiles(root, branch)
}

// The lines a command writes, or none when it fails.
function lines(command: string, args: string[], cwd: string): string[] {
  const result = spawnSync(command, args, { cwd, encoding: 'utf8' })
  return result.status === 0 ? result.stdout.split('\n').filter(Boolean) : []
}

function branchFiles(
  root: string,
  branch: string,
  startedAt: string,
): string[] {
  const [base] = lines(
    'git',
    ['rev-list', '-1', `--before=${startedAt}`, 'origin/main'],
    root,
  )
  return base ? lines('git', ['diff', '--name-only', base, branch], root) : []
}

// Through REST, which lists every file of a PR: `gh pr view` stops at 100.
function prFiles(root: string, branch: string): string[] | null {
  const repository = 'repos/{owner}/{repo}'
  const prs = lines(
    'gh',
    [
      'api',
      `${repository}/pulls?head={owner}:${branch}&state=all`,
      '--jq',
      '.[].number',
    ],
    root,
  )
  const files = prs.flatMap((pr) =>
    lines(
      'gh',
      [
        'api',
        `${repository}/pulls/${pr}/files?per_page=100`,
        '--paginate',
        '--jq',
        '.[].filename',
      ],
      root,
    ),
  )
  return files.length > 0 ? files : null
}

export function readingOf(
  transcript: string,
  worktree: string,
  changed: string[],
): Reading {
  const blocks = calls(transcript)
  const inside = (file: string) => relative(worktree, file)
  const parts = partsOf(changed)
  const guides = Object.values(GUIDES)
  return {
    parts,
    read: guides.filter((guide) =>
      blocks.some(
        (block) =>
          block.name === 'Read' &&
          inside(block.input?.file_path ?? '') === guide,
      ),
    ),
    shell: guides.filter((guide) =>
      blocks.some(
        (block) =>
          block.name === 'Bash' && block.input?.command?.includes(guide),
      ),
    ),
  }
}

export function readTranscript(file: string): string {
  return readFileSync(file, 'utf8')
}

// The guides a ticket sends its agent to read before it starts: those of the
// parts that the paths its text cites belong to.
export function guidesFor(body: string): string[] {
  const cited = [...body.matchAll(/`([^`\s]+)`/g)].map(([, path = '']) => path)
  return partsOf(cited).flatMap((part) => GUIDES[part] ?? [])
}

// The order to open them, which the task of an agent carries before its ticket.
// A guide that sits next to the code guides little; one the task names, a
// session opens (ticket 231 measured it).
export function guidesToRead(body: string): string {
  const guides = guidesFor(body)
  if (guides.length === 0) return ''
  return `Antes de tocar nada, abre con Read ${guides.map((guide) => `\`${guide}\``).join(', ')}: son las guías de las partes que toca el ticket.

`
}
