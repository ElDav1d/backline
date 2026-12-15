import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { workingCopy } from '../../../.claude/hooks/test/helpers.ts'
import { commit, runScript, type ScriptResult } from './helpers.ts'

const WEB_TEST = 'apps/web/src/features/board/__tests__/Board.test.tsx'
const API_TEST = 'apps/api/tests/routes/deal/test_cancel_deal.py'
const END_TO_END_TEST = 'e2e/tests/deal.test.ts'

// The CI reads this file too, so no marker is written here in one piece.
const dotted = (...names: string[]): string => names.join('.')

// What the CI answers to a pull request that leaves those files in the tree.
function pullRequest(files: Record<string, string>): ScriptResult {
  const root = workingCopy()
  const head = commit(root, files)
  return runScript('disabled-tests.ts', root, [head])
}

describe('a pull request with a disabled test', () => {
  const inTheWeb: [description: string, line: string][] = [
    ['a skipped test', `${dotted('it', 'skip')}('opens the sheet', () => {})`],
    ['a skipped suite', `${dotted('describe', 'skip')}('the sheet', () => {})`],
    ['a test left to do', `${dotted('test', 'todo')}('opens the sheet')`],
    ['a test expected to fail', `${dotted('it', 'fails')}('opens the sheet', () => {})`],
    ['a focused test, which leaves out the rest', `${dotted('it', 'only')}('opens the sheet', () => {})`],
    ['a test skipped on a condition', `${dotted('it', 'skipIf')}(isCi)('opens the sheet', () => {})`],
    ['a skipped test of a table', `${dotted('it', 'skip', 'each')}([1, 2])('opens %i', () => {})`],
    ['a test that skips itself', `it('opens the sheet', (context) => context${dotted('', 'skip')}())`],
    ['a test skipped by its name', `${'x'}it('opens the sheet', () => {})`],
  ]
  for (const [description, line] of inTheWeb) {
    it(`fails with ${description} in the web`, () => {
      const result = pullRequest({ [WEB_TEST]: `${line}\n` })

      assert.equal(result.status, 1)
    })
  }

  const inTheApi: [description: string, line: string][] = [
    ['a skipped test', `@${dotted('pytest', 'mark', 'skip')}`],
    ['a test skipped on a condition', `@${dotted('pytest', 'mark', 'skipif')}(IN_CI, reason="slow")`],
    ['a test expected to fail', `@${dotted('pytest', 'mark', 'xfail')}`],
    ['a test that skips itself', `    ${dotted('pytest', 'skip')}("not today")`],
  ]
  for (const [description, line] of inTheApi) {
    it(`fails with ${description} in the API`, () => {
      const result = pullRequest({ [API_TEST]: `${line}\n` })

      assert.equal(result.status, 1)
    })
  }

  const inTheEndToEndTests: [description: string, line: string][] = [
    ['a skipped test', `${dotted('test', 'skip')}('opens the deal', async () => {})`],
    ['a test to fix', `${dotted('test', 'fixme')}('opens the deal', async () => {})`],
    ['a suite to fix', `${dotted('test', 'describe', 'fixme')}('the deal', () => {})`],
    ['a test expected to fail', `${dotted('test', 'fail')}('opens the deal', async () => {})`],
    ['a test that marks itself to fix', `  ${dotted('test', 'fixme')}()`],
    ['a test that marks itself to fix through its info', `  ${dotted('testInfo', 'fixme')}()`],
    ['a test that expects to fail through its info', `  ${dotted('testInfo', 'fail')}()`],
    ['a test that skips itself through its info', `  ${dotted('testInfo', 'skip')}()`],
    ['a test to fix on a condition, through its info', `  ${dotted('testInfo', 'fixme')}(isMobile, 'slow')`],
    ['a test expected to fail on a condition, through its info', `  ${dotted('testInfo', 'fail')}(isMobile, 'slow')`],
    ['a test skipped on a condition, through its info', `  ${dotted('testInfo', 'skip')}(isMobile, 'slow')`],
    ['a test that marks itself to fix by asking for its info', `  ${dotted('test', 'info()', 'fixme')}()`],
    ['a test that expects to fail by asking for its info', `  ${dotted('test', 'info()', 'fail')}()`],
    ['a test that skips itself by asking for its info', `  ${dotted('test', 'info()', 'skip')}()`],
  ]
  for (const [description, line] of inTheEndToEndTests) {
    it(`fails with ${description} in the end-to-end tests`, () => {
      const result = pullRequest({ [END_TO_END_TEST]: `${line}\n` })

      assert.equal(result.status, 1)
    })
  }

  it('says which line of which file disables it', () => {
    const skipped = `${dotted('it', 'skip')}('opens the sheet', () => {})`

    const result = pullRequest({ [WEB_TEST]: `\nimport x from 'y'\n${skipped}\n` })

    assert.match(result.stdout, /Board\.test\.tsx:3` desactiva una prueba/)
  })
})

describe('a pull request with no disabled test', () => {
  it('passes, whatever its tests are called', () => {
    const result = pullRequest({
      [WEB_TEST]: `it('skips the header only when it has to do so', () => {})\n`,
      [API_TEST]: 'def test_skips_a_cancelled_deal() -> None: ...\n',
    })

    assert.equal(result.status, 0, result.stdout)
  })

  it('passes when the word is in a file that is not a test', () => {
    const result = pullRequest({
      'apps/web/src/model/steps.ts': `steps${dotted('', 'skip')}(2)\n`,
    })

    assert.equal(result.status, 0, result.stdout)
  })
})
