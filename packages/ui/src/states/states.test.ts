import { expect, it } from 'vitest'
import { compareStates, readSheet, readStories } from './states.ts'

const SHEET = `# Botón

Identificador: \`Button\`.

## Estados

| Estado | Identificador |
|---|---|
| Reposo | \`rest\` |

El estado \`focus\` es el de reposo más el anillo.

| Estado | Principal | Secundaria |
|---|---|---|
| Reposo | \`PrimaryRest\` | \`SecondaryRest\` |

## A qué token va cada propiedad

El componente \`Button\`.
`

const sheets = [{ component: 'Button', states: ['PrimaryRest', 'Focus'] }]

it('reads the component and the story names of its states from a sheet', () => {
  const sheet = readSheet(SHEET)

  expect(sheet).toStrictEqual({
    component: 'Button',
    states: ['PrimaryRest', 'SecondaryRest'],
  })
})

it('ignores a document that does not name a component', () => {
  const sheet = readSheet('# Texto\n\n## Estados\n')

  expect(sheet).toBeNull()
})

it('reads the stories of a file by their export names', () => {
  const stories = readStories(
    'src/button/Button.stories.tsx',
    `export default { component: Button }
     export const PrimaryRest = { name: 'En reposo' }
     export const Focus = {}`,
  )

  expect(stories).toStrictEqual([
    { component: 'Button', name: 'PrimaryRest' },
    { component: 'Button', name: 'Focus' },
  ])
})

it('rejects a story whose state is not in the sheet', () => {
  const stories = [{ component: 'Button', name: 'Hover' }]

  const { unknown } = compareStates(sheets, stories)

  expect(unknown).toStrictEqual([{ component: 'Button', name: 'Hover' }])
})

it('rejects a story of a component without a sheet', () => {
  const stories = [{ component: 'Chip', name: 'Focus' }]

  const { unknown } = compareStates(sheets, stories)

  expect(unknown).toStrictEqual([{ component: 'Chip', name: 'Focus' }])
})

it('lists the states without a story, and accepts the rest', () => {
  const stories = [{ component: 'Button', name: 'PrimaryRest' }]

  const compared = compareStates(sheets, stories)

  expect(compared).toStrictEqual({
    unknown: [],
    pending: [{ component: 'Button', states: ['Focus'] }],
  })
})
