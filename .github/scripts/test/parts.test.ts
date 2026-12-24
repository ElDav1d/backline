import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { workingCopy } from '../../../.claude/hooks/test/helpers.ts'
import { commit, runScript } from './helpers.ts'

const EVERY_PART = ['web', 'ui', 'api', 'guards', 'e2e']

// The outputs the script writes for a pull request that changes `path`.
function outputsFor(path: string): Record<string, string> {
  const root = workingCopy()
  commit(root, { [path]: 'changed\n' })
  const { stdout } = runScript('parts.ts', root)
  return Object.fromEntries(
    stdout
      .trim()
      .split('\n')
      .map((line) => line.split(/=(.*)/s).slice(0, 2)),
  ) as Record<string, string>
}

function partsTouchedBy(path: string): string[] {
  return JSON.parse(outputsFor(path).parts ?? '') as string[]
}

describe('the parts whose checks the CI runs for a pull request', () => {
  const cases: [description: string, path: string, parts: string[]][] = [
    ['only the web when it touches only the web', 'apps/web/src/page.ts', ['web']],
    ['only the API when it touches only the server', 'apps/api/src/route.py', ['api']],
    ['only the API when it touches how Render deploys it', 'render.yaml', ['api']],
    ['the web, whose types come from it, and the API when it touches the contract', 'apps/api/openapi.json', ['web', 'api']],
    ['the UI package and the web, which uses it, when it touches the package', 'packages/ui/src/button.ts', ['web', 'ui']],
    ['only the UI package when it touches the contract photo', 'contract-photo/button/button.md', ['ui']],
    ['only the API when it touches the specifications, which its tests read', 'specs/permissions.csv', ['api']],
    ['the web, the UI package and the API, whose lint reads it, when it touches the glossary', 'GLOSSARY.md', ['web', 'ui', 'api']],
    ['the web and the UI package, which lints with them, when it touches the web\'s lint rules', 'apps/web/eslint.rules.ts', ['web', 'ui']],
    ['only the guards when it touches a hook', '.claude/hooks/stop.ts', ['guards']],
    ['only the end-to-end tests when it touches them', 'e2e/tests/example.test.ts', ['e2e']],
    ['the web, the UI package and the end-to-end tests when it touches the format', '.prettierrc.json', ['web', 'ui', 'e2e']],
    ['every part when it touches the dependencies', 'pnpm-lock.yaml', EVERY_PART],
    ['every part when it touches the CI', '.github/workflows/ci.yml', EVERY_PART],
    ['only the guards, which read them, when it touches the documents', 'docs/notes.md', ['guards']],
    ['none when no part reads what it touches', 'README.md', []],
  ]
  for (const [description, path, parts] of cases) {
    it(`are ${description}`, () => {
      assert.deepEqual(partsTouchedBy(path), parts)
    })
  }
})

describe('the mutants of the permissions', () => {
  const touching: [description: string, path: string][] = [
    ['the module', 'apps/api/app/domain/permissions.py'],
    ['its unit tests', 'apps/api/tests/domain/test_permissions.py'],
    ['the runner of its matrix', 'apps/api/tests/specs/test_permissions.py'],
    ['its matrix', 'specs/permissions.csv'],
    ['the tool that judges its mutants', 'apps/api/tools/mutants.py'],
    ['the accepted live mutants', 'apps/api/accepted_mutants.toml'],
    ['a route test, which kills its mutants too', 'apps/api/tests/routes/deal/test_read_deal.py'],
    ['another rule of the domain, which a route test of the permissions may call', 'apps/api/app/domain/deal.py'],
  ]
  for (const [description, path] of touching) {
    it(`run for a pull request that touches ${description}`, () => {
      assert.equal(outputsFor(path).permissions, 'true')
    })
  }

  const elsewhere: [description: string, path: string][] = [
    ['a tool of the API that does not judge them', 'apps/api/tools/vocabulary.py'],
    ['another specification', 'specs/example.csv'],
    ['the web', 'apps/web/src/page.ts'],
  ]
  for (const [description, path] of elsewhere) {
    it(`do not run for a pull request that touches only ${description}`, () => {
      assert.equal(outputsFor(path).permissions, 'false')
    })
  }
})

describe('the captures of the stories', () => {
  const cases: [description: string, path: string, stories: string][] = [
    ['when it touches a story of the UI package', 'packages/ui/src/button/Button.stories.tsx', 'true'],
    ['when it touches a story of the web', 'apps/web/src/features/a/a/A.stories.tsx', 'true'],
    ['not when it touches no story', 'apps/web/src/page.ts', 'false'],
  ]
  for (const [description, path, stories] of cases) {
    it(`are taken ${description}`, () => {
      assert.equal(outputsFor(path).stories, stories)
    })
  }
})

describe('the script of the demo', () => {
  const cases: [description: string, path: string, demo: string][] = [
    ['when it touches the web', 'apps/web/src/page.ts', 'true'],
    ['when it touches the UI package', 'packages/ui/src/button.ts', 'true'],
    ['when it touches the API', 'apps/api/app/main.py', 'true'],
    ['when it touches the end-to-end tests', 'e2e/tests/demo-script.ts', 'true'],
    ['when it touches the CI, which plays it', '.github/workflows/ci.yml', 'true'],
    ['not when it touches only the documents', 'docs/notes.md', 'false'],
    ['not when it touches only a hook', '.claude/hooks/stop.ts', 'false'],
    ['not when no part reads what it touches', 'README.md', 'false'],
  ]
  for (const [description, path, demo] of cases) {
    it(`is played ${description}`, () => {
      assert.equal(outputsFor(path).demo, demo)
    })
  }
})
