import { expect, it } from 'vitest'
import { aliveIn, type Report } from './mutants-report.ts'

const source = 'const a = 1\nif (a === 1) return 2\n'

function reportOf(status: string, endLine = 2, endColumn = 12): Report {
  return {
    files: {
      'src/features/x/model/x.ts': {
        source,
        mutants: [
          {
            status,
            mutatorName: 'EqualityOperator',
            replacement: 'a !== 1',
            location: {
              start: { line: 2, column: 5 },
              end: { line: endLine, column: endColumn },
            },
          },
        ],
      },
    },
  }
}

it.each(['Survived', 'NoCoverage'])(
  'counts a mutant that is %s as alive',
  (status) => {
    expect(aliveIn(reportOf(status))).toEqual([
      '`src/features/x/model/x.ts:2` (EqualityOperator)\n\n```diff\n- if (a === 1) return 2\n+ if (a !== 1) return 2\n```',
    ])
  },
)

it.each(['Killed', 'Timeout', 'CompileError', 'Ignored', 'RuntimeError'])(
  'does not count a mutant that is %s',
  (status) => {
    expect(aliveIn(reportOf(status))).toEqual([])
  },
)

it('has nothing alive when no file was mutated', () => {
  expect(aliveIn({ files: {} })).toEqual([])
})

it('writes a mutant that spans lines up to the end of its first one', () => {
  expect(aliveIn(reportOf('Survived', 3, 1))[0]).toContain('+ if (a !== 1 …')
})
