import assert from 'node:assert/strict'
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { describe, it } from 'node:test'
import { git } from '../../../.claude/hooks/test/helpers.ts'
import { repository, type Repository } from './helpers.ts'

// A session that made these tool calls, left in the transcripts folder.
function transcript(
  repo: Repository,
  sessionId: string,
  calls: { name: string; input: object }[],
): void {
  const folder = join(dirname(repo.root), 'claude-config/projects/p')
  mkdirSync(folder, { recursive: true })
  writeFileSync(
    join(folder, `${sessionId}.jsonl`),
    `${calls
      .map((call) =>
        JSON.stringify({
          message: { content: [{ type: 'tool_use', ...call }] },
        }),
      )
      .join('\n')}\n`,
  )
}

// A branch that changes these files.
function branch(repo: Repository, name: string, files: string[]): void {
  git(repo.root, 'checkout', '-q', '-b', name, 'origin/main')
  for (const file of files) {
    mkdirSync(dirname(join(repo.root, file)), { recursive: true })
    writeFileSync(join(repo.root, file), 'x\n')
  }
  git(repo.root, 'add', '-A')
  git(repo.root, 'commit', '-q', '-m', 'work')
  git(repo.root, 'checkout', '-q', '-')
}

const LATER = new Date(Date.now() + 60_000).toISOString()

describe('the report of the guides a session opened', () => {
  it('says, by part, how many runs opened its guide with Read and with a shell command', () => {
    const repo = repository()
    branch(repo, 'ticket/1-a', ['apps/web/x.ts', 'package.json', 'docs/y.md'])
    branch(repo, 'ticket/2-b', ['apps/web/x.ts', 'apps/api/y.py'])
    transcript(repo, 's1', [
      { name: 'Read', input: { file_path: join(repo.root, 'docs/agents/web.md') } },
    ])
    transcript(repo, 's2', [
      { name: 'Bash', input: { command: 'cat docs/agents/web.md' } },
    ])
    repo.record({ ticket: 1, branch: 'ticket/1-a', sessionId: 's1', startedAt: LATER })
    repo.record({ ticket: 2, branch: 'ticket/2-b', sessionId: 's2', startedAt: LATER })

    const report = repo.guides()

    assert.match(report, /Ejecuciones medidas: 2 de 2/)
    assert.match(report, /#1: partes web; Read web.md; shell -/)
    assert.match(report, /#2: partes web, api; Read -; shell web.md/)
    assert.match(report, /- web .*: 50 % con Read, 100 % con Read o shell, de 2 ejecuciones/)
    assert.match(report, /- api .*: 0 % con Read, 0 % con Read o shell, de 1 ejecuciones/)
    assert.match(report, /- guards: ninguna ejecución/)
  })

  it('measures a run whose branch is gone with the files its PR changed', () => {
    const repo = repository()
    repo.prFiles({ 'ticket/3-gone': ['apps/api/y.py'] })
    transcript(repo, 's3', [])
    repo.record({ ticket: 3, branch: 'ticket/3-gone', sessionId: 's3', startedAt: LATER })

    const report = repo.guides()

    assert.match(report, /Ejecuciones medidas: 1 de 1/)
    assert.match(report, /#3: partes api; Read -; shell -/)
  })

  it('counts apart a run whose files nothing says', () => {
    const repo = repository()
    transcript(repo, 's4', [])
    repo.record({ ticket: 4, branch: 'ticket/4-lost', sessionId: 's4', startedAt: LATER })

    const report = repo.guides()

    assert.match(report, /Ejecuciones medidas: 0 de 1/)
    assert.match(report, /Sin saber sus ficheros: 1 \(#4\)/)
    assert.doesNotMatch(report, /ninguna con guía/)
  })

  it('skips the runs without a transcript', () => {
    const repo = repository()
    repo.record({ ticket: 1, sessionId: 'missing', startedAt: LATER })

    assert.match(repo.guides(), /No hay ninguna transcripción/)
  })
})
