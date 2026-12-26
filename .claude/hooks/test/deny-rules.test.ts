import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, it } from 'node:test'
import {
  isSecretPath,
  REASONS,
  refusal,
  type Folders,
} from '../lib/commands.ts'

// The second layer of "before acting": the `permissions.deny` rules of
// `.claude/settings.json` repeat the refusals with no exception, in their
// direct forms. The hook stays the main layer: it understands shortcuts a rule
// cannot match. This table is the only place that says which rule belongs to
// which refusal, so the two lists cannot drift apart.

type Key = keyof typeof REASONS

interface Entry {
  // The `Bash(…)` rules of this refusal.
  rules: string[]
  // Commands the rules match and the hook refuses with this reason.
  commands: string[]
}

const BASH: Record<Key, Entry | string> = {
  merge: {
    rules: [
      'Bash(gh pr merge *)',
      'Bash(gh api *pulls/*/merge)',
      'Bash(gh api *pulls/*/merge *)',
      'Bash(gh api graphql *mergePullRequest*)',
      'Bash(gh api graphql *enablePullRequestAutoMerge*)',
    ],
    commands: [
      'gh pr merge 12 --squash',
      'gh pr merge',
      'gh api -X PUT repos/o/r/pulls/12/merge',
      'gh api -X PUT repos/o/r/pulls/12/merge -f merge_method=squash',
      'gh api graphql -f query=mutation{mergePullRequest(input:{})}',
      'gh api graphql -f query=mutation{enablePullRequestAutoMerge(input:{})}',
    ],
  },
  forcePush: {
    rules: ['Bash(git push --force*)', 'Bash(git push -f *)'],
    commands: [
      'git push --force origin ticket/7-example',
      'git push --force-with-lease',
      'git push -f',
      'git push -f origin ticket/7-example',
    ],
  },
  pushToMain: {
    rules: [
      'Bash(git push origin main *)',
      'Bash(git push origin HEAD:main *)',
      'Bash(git push -u origin main *)',
      'Bash(git push -u origin HEAD:main *)',
    ],
    commands: [
      'git push origin main',
      'git push origin HEAD:main',
      'git push -u origin main',
      'git push -u origin HEAD:main',
    ],
  },
  noVerify: {
    rules: ['Bash(git commit --no-verify *)', 'Bash(git push --no-verify *)'],
    commands: [
      'git commit --no-verify -m x',
      'git push --no-verify origin ticket/7-example',
    ],
  },
  commitNoVerify: {
    rules: ['Bash(git commit -n *)'],
    commands: ['git commit -n -m x', 'git commit -n'],
  },
  hooksPath: {
    rules: ['Bash(git config core.hooksPath *)'],
    commands: ['git config core.hooksPath /dev/null'],
  },
  secret: 'files',
  debugPort:
    'only the hook: only a background session is refused, and a rule would refuse David too',
  sessionVariables:
    'only the hook: the ticket asks for no rule, and a rule cannot tell an assignment from a word',
}

// The `Read` and `Edit` rules for a secret: every `.env` and `.env.*` except
// `.env.example`. A `!` rule carves out of the rules listed before it.
const FILE_RULES = [
  'Read(**/.env)',
  'Read(**/.env.*)',
  'Read(!**/.env.example)',
  'Edit(**/.env)',
  'Edit(**/.env.*)',
  'Edit(!**/.env.example)',
]

const SETTINGS = JSON.parse(
  readFileSync(join(import.meta.dirname, '..', '..', 'settings.json'), 'utf8'),
) as { permissions?: { deny?: string[] } }
const DENY = SETTINGS.permissions?.deny ?? []

const FOLDERS: Folders = {
  branchOf: () => 'ticket/291-example',
  exists: () => true,
}

// Whether a `Bash(…)` rule matches a command: `*` is any run of characters, and
// a trailing ` *` also matches the bare command.
function bashMatches(rule: string, command: string): boolean {
  const pattern = rule.slice('Bash('.length, -1)
  const escape = (text: string): string =>
    text.replace(/[.+?^${}()|[\]\\]/g, '\\$&')
  const body = pattern.endsWith(' *')
    ? `${escape(pattern.slice(0, -2)).replaceAll('*', '.*')}( .*)?`
    : escape(pattern).replaceAll('*', '.*')
  return new RegExp(`^${body}$`).test(command)
}

// Whether the `Read` or `Edit` rules of a tool deny a file name.
function fileDenied(tool: 'Read' | 'Edit', name: string): boolean {
  let denied = false
  for (const rule of DENY.filter((entry) => entry.startsWith(`${tool}(`))) {
    const pattern = rule.slice(tool.length + 1, -1)
    const negated = pattern.startsWith('!')
    const glob = negated ? pattern.slice(1) : pattern
    const matches = new RegExp(
      `^${glob
        .replace(/\./g, '\\.')
        .replace(/\*/g, '[^/]*')
        .replace(/^\[\^\/\]\*\[\^\/\]\*\//, '(.*/)?')}$`,
    ).test(name)
    if (matches) denied = !negated
  }
  return denied
}

const bashEntries = Object.entries(BASH).flatMap(([key, entry]) =>
  typeof entry === 'string' ? [] : [[key as Key, entry] as const],
)

describe('the deny rules, second layer of what the hook refuses', () => {
  it('has an entry for every refusal of the hook, and no other', () => {
    assert.deepEqual(Object.keys(BASH).sort(), Object.keys(REASONS).sort())
  })

  it('has in settings.json exactly the rules the table lists', () => {
    const listed = [
      ...bashEntries.flatMap(([, entry]) => entry.rules),
      ...FILE_RULES,
    ]
    assert.deepEqual([...DENY].sort(), [...listed].sort())
  })

  it('lists every rule once', () => {
    assert.equal(new Set(DENY).size, DENY.length)
  })

  for (const [key, entry] of bashEntries) {
    for (const command of entry.commands) {
      it(`denies "${command}" with a rule, and the hook refuses it too (${key})`, () => {
        assert.equal(refusal(command, FOLDERS), REASONS[key])
        assert.ok(
          entry.rules.some((rule) => bashMatches(rule, command)),
          `${command} no casa con ninguna regla de ${key}`,
        )
      })
    }
    it(`has no rule of ${key} that matches nothing in the table`, () => {
      for (const rule of entry.rules)
        assert.ok(
          entry.commands.some((command) => bashMatches(rule, command)),
          `${rule} no casa con ninguna orden de ejemplo`,
        )
    })
  }

  // Sessions of David keep doing what they do today.
  const allowed = [
    'git push -u origin ticket/291-deny-rules-second-layer',
    'git push origin ticket/291-example',
    'git push origin main:ticket/291-example',
    'git push origin main-fix',
    'git push --set-upstream origin ticket/291-example',
    'git commit -m "docs: never push --force, never use git commit --no-verify"',
    'git commit -m x',
    'git commit -am x',
    'git config user.name x',
    'gh pr create --title x',
    'gh pr view 12',
    'gh api repos/o/r/pulls/12',
    'gh api repos/o/r/pulls/12/comments',
    'gh api repos/o/r/pulls/12/mergeable',
    'gh api repos/o/r/issues/291/comments',
    'gh api graphql -f query=query{viewer{login}}',
  ]
  for (const command of allowed) {
    it(`lets through "${command}", as the hook does`, () => {
      assert.equal(refusal(command, FOLDERS), null)
      for (const rule of DENY.filter((entry) => entry.startsWith('Bash(')))
        assert.equal(
          bashMatches(rule, command),
          false,
          `${rule} niega ${command}`,
        )
    })
  }

  describe('for a secret', () => {
    const names = [
      '.env',
      'apps/api/.env',
      'apps/web/.env.local',
      '.vercel/.env.production.local',
      'apps/api/.env.example',
      '.env.local',
      '.env.production',
      '.env.example',
      '.envrc',
      '.environment',
      'env.txt',
      'example.env',
      'README.md',
    ]
    for (const tool of ['Read', 'Edit'] as const)
      for (const name of names)
        it(`${tool} of ${name} is denied only if the hook refuses it`, () => {
          assert.equal(fileDenied(tool, name), isSecretPath(name))
        })
  })
})
