// Regenerates `tokens.css` from the token file: `pnpm --filter ui build:tokens`.
import { readFileSync, writeFileSync } from 'node:fs'
import { tokensToCss } from './to-css.ts'

const source = new URL(
  '../../../../contract-photo/tokens.json',
  import.meta.url,
)
const target = new URL('./tokens.css', import.meta.url)

writeFileSync(
  target,
  tokensToCss(JSON.parse(readFileSync(source, 'utf8')) as unknown),
)
