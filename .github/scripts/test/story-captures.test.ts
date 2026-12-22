import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, it } from 'node:test'
import {
  isStory,
  kebab,
  pairStories,
  readFolders,
} from '../lib/story-captures.ts'

// A contract photo with the sheet of one screen: three states, one of them
// in the three widths, and a state without a story.
function photo(): string {
  const root = mkdtempSync(join(tmpdir(), 'photo-'))
  const captures = join(root, 'contract-photo', 'identify-email', 'captures')
  mkdirSync(captures, { recursive: true })
  writeFileSync(
    join(root, 'contract-photo', 'identify-email', 'identify-email.md'),
    '# Sample\n\nIdentificador: `identify-email`.\n',
  )
  for (const name of [
    'empty.light.png',
    'empty.dark.png',
    'send-failed.light.png',
    'send-failed-tablet.light.png',
    'send-failed-desktop.light.png',
    'send-failed.dark.png',
    'waiting.light.png',
  ])
    writeFileSync(join(captures, name), '')
  return root
}

const STORIES = {
  file: 'apps/web/src/features/sign-in/identify/IdentifyEmailView.stories.tsx',
  code: `export default { component: View }
export const Empty = {}
export const SendFailed = {}
export const NoCapture = {}
`,
}

describe('the stories a pull request touches', () => {
  it('are the ones of the UI package and the web', () => {
    assert.equal(isStory('packages/ui/src/button/Button.stories.tsx'), true)
    assert.equal(isStory('apps/web/src/features/a/a/A.stories.tsx'), true)
    assert.equal(isStory('apps/web/src/features/a/a/A.tsx'), false)
    assert.equal(isStory('docs/Button.stories.tsx'), false)
  })
})

describe('the pairing of stories and captures', () => {
  it('names a capture after the state of its story', () => {
    assert.equal(kebab('SendFailed'), 'send-failed')
    assert.equal(kebab('Sample320'), 'sample-320')
  })

  it('pairs a story with the light captures of its state, in the widths the sheet has', () => {
    const { pairs } = pairStories([STORIES], readFolders(photo()))

    assert.deepEqual(
      pairs.map(({ state, folder, captures }) => [
        state,
        folder,
        captures.map(({ name }) => name),
      ]),
      [
        ['Empty', 'identify-email', ['empty.light.png']],
        [
          'SendFailed',
          'identify-email',
          [
            'send-failed.light.png',
            'send-failed-tablet.light.png',
            'send-failed-desktop.light.png',
          ],
        ],
      ],
    )
  })

  it('lists apart the story that has no capture in its sheet', () => {
    const { without } = pairStories([STORIES], readFolders(photo()))

    assert.deepEqual(
      without.map(({ component, state }) => `${component}/${state}`),
      ['IdentifyEmail/NoCapture'],
    )
  })

  it('lists apart every story of a component with no sheet', () => {
    const lone = { file: 'packages/ui/src/x/Lone.stories.tsx', code: 'export const Rest = {}' }
    const { pairs, without } = pairStories([lone], readFolders(photo()))

    assert.deepEqual(pairs, [])
    assert.deepEqual(without.map(({ state }) => state), ['Rest'])
  })

  it('finds the sheet of a view whose name has the words in another order', () => {
    const root = photo()
    const captures = join(root, 'contract-photo', 'gig-sheet-create', 'captures')
    mkdirSync(captures, { recursive: true })
    writeFileSync(join(captures, 'empty.light.png'), '')
    const view = {
      file: 'apps/web/src/features/gig-sheet/create-gig-sheet/CreateGigSheetView.stories.tsx',
      code: 'export const Empty = {}',
    }

    const { pairs } = pairStories([view], readFolders(root))

    assert.deepEqual(pairs.map(({ folder }) => folder), ['gig-sheet-create'])
  })

  it('finds the sheet of a story whose file is not named after it, by the feature folder', () => {
    const root = photo()
    const captures = join(root, 'contract-photo', 'gig-sheet-piece', 'captures')
    mkdirSync(captures, { recursive: true })
    writeFileSync(join(captures, 'filled.light.png'), '')
    const view = {
      file: 'apps/web/src/features/gig-sheet/piece/PieceView.stories.tsx',
      code: 'export const Filled = {}',
    }

    const { pairs, without } = pairStories([view], readFolders(root))

    assert.deepEqual(pairs.map(({ folder }) => folder), ['gig-sheet-piece'])
    assert.deepEqual(without, [])
  })
})
