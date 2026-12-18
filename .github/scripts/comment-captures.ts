// Comments on the pull request the images that `render-captures.ts` made: it
// shows them in a table, one row per state and width with the photo and the
// story in columns, and, apart, lists the stories without a capture. If the pull request already has this comment, it updates
// it instead of adding another.
//
// Usage, from the root of a clone, after `render-captures.ts`:
//   OUT=<folder> IMAGES_URL=<url of the folder of the images> PR=<number> \
//     REPO=<owner/name> \
//     node comment-captures.ts

import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { gh } from './lib/github.ts'
import type { Rendered, Width } from './lib/story-captures.ts'

const WIDTH_NAMES: Record<Width, string> = {
  '': 'móvil',
  tablet: 'tablet',
  desktop: 'escritorio',
}

const MARKER = '<!-- story-captures -->'

const out = process.env.OUT ?? ''
const images = process.env.IMAGES_URL ?? ''
const pullRequest = process.env.PR ?? ''
const repo = process.env.REPO ?? ''
const listFile = resolve(out, 'captures.json')
// No story touched: no captures and no comment.
if (!existsSync(listFile)) process.exit(0)

const { rendered, without } = JSON.parse(readFileSync(listFile, 'utf8')) as {
  rendered: Rendered[]
  without: { component: string; state: string }[]
}

const lines = [MARKER, '## Capturas de las historias, junto a la foto', '']
if (rendered.length > 0)
  lines.push(
    'En el tema claro. La foto a la izquierda y la historia a la derecha:',
    '',
    '| Estado | Ancho | Foto | Historia |',
    '|---|---|---|---|',
    ...rendered.map(
      ({ component, state, width, photo, story }) =>
        `| \`${component}/${state}\` | ${WIDTH_NAMES[width]} | ![foto](${images}/${photo}) | ![historia](${images}/${story}) |`,
    ),
  )
if (without.length > 0)
  lines.push(
    ...(rendered.length > 0 ? [''] : []),
    'Historias sin captura en su ficha:',
    '',
    ...without.map(({ component, state }) => `- \`${component}/${state}\``),
  )
const body = lines.join('\n')

const id = gh(
  'api',
  `repos/${repo}/issues/${pullRequest}/comments`,
  '--paginate',
  '--jq',
  `[.[] | select(.body | startswith("${MARKER}")) | .id][0] // empty`,
)
const written =
  id === null
    ? null
    : id
      ? gh('api', '-X', 'PATCH', `repos/${repo}/issues/comments/${id}`, '-f', `body=${body}`)
      : gh('api', `repos/${repo}/issues/${pullRequest}/comments`, '-f', `body=${body}`)
if (written === null) process.exitCode = 1
