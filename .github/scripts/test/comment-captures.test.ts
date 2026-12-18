import assert from 'node:assert/strict'
import { join } from 'node:path'
import { describe, it } from 'node:test'
import { workingCopy, write } from '../../../.claude/hooks/test/helpers.ts'
import { github, runScript, type Call } from './helpers.ts'

const LIST = {
  rendered: [
    {
      component: 'IdentifyEmail',
      state: 'Empty',
      width: '',
      photo: 'IdentifyEmail-empty.photo.png',
      story: 'IdentifyEmail-empty.story.png',
    },
    {
      component: 'IdentifyEmail',
      state: 'SendFailed',
      width: 'desktop',
      photo: 'IdentifyEmail-send-failed-desktop.photo.png',
      story: 'IdentifyEmail-send-failed-desktop.story.png',
    },
  ],
  without: [{ component: 'IdentifyEmail', state: 'NoCapture' }],
}
const IMAGES = 'https://images.example/owner/name/story-captures/pr-12'

// What the CI asks GitHub to do on pull request 12 after rendering `list`
// (nothing, when no story was touched), when the pull request has, or not,
// a comment of the captures with id `existing`.
function comment(list: unknown, existing = ''): Call[] {
  const root = workingCopy()
  const gitHub = github(root)
  if (list) write(root, '../captures/captures.json', JSON.stringify(list))
  const result = runScript('comment-captures.ts', root, [], {
    ...gitHub.env,
    COMMENT_ID: existing,
    OUT: join(root, '../captures'),
    IMAGES_URL: IMAGES,
    PR: '12',
    REPO: 'owner/name',
  })
  assert.equal(result.status, 0, result.stdout)
  return gitHub.calls().filter(([, ...rest]) => rest.includes('-f'))
}

describe('the comment of the captures of the stories', () => {
  it('adds a comment with a table of the photos and the stories, and the stories without capture', () => {
    const [call = [], ...others] = comment(LIST)

    assert.deepEqual(call.slice(0, 2), ['api', 'repos/owner/name/issues/12/comments'])
    const body = call.at(-1) ?? ''
    assert.ok(body.startsWith('body=<!-- story-captures -->'))
    const rows = body.split('\n').filter((line) => line.startsWith('| `'))
    assert.deepEqual(rows, [
      `| \`IdentifyEmail/Empty\` | móvil | ![foto](${IMAGES}/IdentifyEmail-empty.photo.png) | ![historia](${IMAGES}/IdentifyEmail-empty.story.png) |`,
      `| \`IdentifyEmail/SendFailed\` | escritorio | ![foto](${IMAGES}/IdentifyEmail-send-failed-desktop.photo.png) | ![historia](${IMAGES}/IdentifyEmail-send-failed-desktop.story.png) |`,
    ])
    assert.ok(body.includes('| Estado | Ancho | Foto | Historia |'))
    assert.ok(body.includes('`IdentifyEmail/NoCapture`'))
    assert.deepEqual(others, [])
  })

  it('updates the comment the pull request already has, instead of adding another', () => {
    const [call = [], ...others] = comment(LIST, '77')

    assert.deepEqual(call.slice(0, 4), [
      'api',
      '-X',
      'PATCH',
      'repos/owner/name/issues/comments/77',
    ])
    assert.deepEqual(others, [])
  })

  it('writes nothing when no story was touched', () => {
    assert.deepEqual(comment(null), [])
  })
})
