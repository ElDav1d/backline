// Whether the tree of a commit has a disabled test: skipped, left to do or to
// fix, marked as an expected failure, or left out because another one is focused.
// The count starts at zero and stays at zero. The workflow runs main's copy of
// this script, so a pull request cannot loosen the rule that judges it.
//
// Usage, from the root of a clone that has the commit:
//   node disabled-tests.ts <last commit of the pull request>

import { filesIn, readFrom } from '../../.claude/hooks/lib/git.ts'

const TEST_FILE = /(?:\.test\.tsx?|(?:^|\/)(?:test_[^/]*|conftest)\.py)$/
const MARKERS = [
  // Vitest and the Node test runner: `it.skip`, `describe.only`, `test.todo`…
  // Playwright: `test.fixme`, `test.fail`…
  /\b(?:it|test|describe|suite)(?:\.\w+)*\.(?:skip|only|todo|fails|fail|fixme|skipIf|runIf)\b/,
  /\bx(?:it|test|describe)\(/,
  // Playwright, from the inside: `testInfo.fixme`, `test.info().fail`…
  /\b(?:testInfo|test\.info\(\))\.(?:skip|fixme|fail)\b/,
  // A test that skips itself from the inside.
  /\.skip\(/,
  // pytest: `@pytest.mark.skip`, `@pytest.mark.xfail`, `pytest.skip()`…
  /\bmark\.(?:skip|skipif|xfail)\b/,
  /\bpytest\.(?:skip|xfail|importorskip)\(/,
]

const root = process.cwd()
const commit = process.argv[2] ?? 'HEAD'

for (const file of filesIn(root, commit)) {
  if (!TEST_FILE.test(file)) continue
  const lines = (readFrom(root, commit, file) ?? '').split('\n')
  for (const [index, line] of lines.entries()) {
    const marker = MARKERS.map((marker) => line.match(marker)?.[0]).find(
      (match) => match !== undefined,
    )
    if (!marker) continue
    const where = `${file}:${index + 1}`
    console.log(
      `::error file=${file},line=${index + 1}::\`${where}\` desactiva una prueba (\`${marker}\`). Una prueba no se desactiva ni se marca como fallo esperado: si crees que tiene razón el código, déjalo comentado en el ticket.`,
    )
    process.exitCode = 1
  }
}
