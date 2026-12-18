// For each story a pull request touches, paints it in Chromium and puts it, in
// one image, next to the capture of its state in the contract photo: the photo
// on the left, the story on the right, in the light theme. A story without a
// capture in its sheet is listed apart. Does nothing if the pull request
// touches no story.
//
// Writes the images and `captures.json`, which `comment-captures.ts` reads,
// in the folder `OUT`.
//
// Usage, from the root of a clone of the pull request, with the static
// Storybook of the UI package served at `STORYBOOK_URL`:
//   STORYBOOK_URL=<url> OUT=<folder> node render-captures.ts

import { createRequire } from 'node:module'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { changedIn } from '../../.claude/hooks/lib/git.ts'
import {
  isStory,
  kebab,
  pairStories,
  readFolders,
  type Width,
} from './lib/story-captures.ts'

// The little of Playwright that this uses. It is a dependency of the UI
// package, so it is imported from there.
interface Page {
  setViewportSize(size: { width: number; height: number }): Promise<void>
  goto(url: string): Promise<unknown>
  waitForSelector(selector: string): Promise<unknown>
  waitForLoadState(state: 'networkidle' | 'load'): Promise<void>
  evaluate(code: string): Promise<unknown>
  setContent(html: string): Promise<void>
  screenshot(options: { fullPage: boolean }): Promise<Buffer>
}
interface Playwright {
  chromium: {
    launch(): Promise<{ newPage(): Promise<Page>; close(): Promise<void> }>
  }
}

const root = process.cwd()
const url = process.env.STORYBOOK_URL ?? ''
const out = process.env.OUT ?? ''
if (!url || !out) throw new Error('STORYBOOK_URL and OUT are required')

const files = changedIn(root, 'HEAD').filter(
  (file) => isStory(file) && existsInTree(file),
)
if (files.length === 0) process.exit(0)

function existsInTree(file: string): boolean {
  try {
    readFileSync(resolve(root, file))
    return true
  } catch {
    return false
  }
}

const { pairs, without } = pairStories(
  files.map((file) => ({ file, code: readFileSync(resolve(root, file), 'utf8') })),
  readFolders(root),
)

const ui = resolve(root, 'packages/ui')
// A CommonJS module: what it exports comes under `default`.
const { default: playwright } = (await import(
  pathToFileURL(createRequire(`${ui}/package.json`).resolve('playwright')).href
)) as { default: Playwright }
const { chromium } = playwright

interface Entry {
  id: string
  importPath: string
  exportName?: string
}
const index = (await (await fetch(`${url}/index.json`)).json()) as {
  entries: Record<string, Entry>
}
const entries = Object.values(index.entries)

// The width of a PNG is in its header.
const widthOf = (png: Buffer): number => png.readUInt32BE(16)
const dataUrl = (png: Buffer): string =>
  `data:image/png;base64,${png.toString('base64')}`

mkdirSync(out, { recursive: true })
const browser = await chromium.launch()
const page = await browser.newPage()
const rendered: string[] = []
const missing = [...without.map(({ component, state }) => ({ component, state }))]

for (const pair of pairs) {
  const entry = entries.find(
    (candidate) =>
      resolve(ui, candidate.importPath) === resolve(root, pair.file) &&
      (candidate.exportName === pair.state ||
        candidate.id.endsWith(`--${kebab(pair.state)}`)),
  )
  if (!entry) {
    missing.push({ component: pair.component, state: pair.state })
    continue
  }
  for (const { width, name } of pair.captures) {
    const photo = readFileSync(
      resolve(root, 'contract-photo', pair.folder, 'captures', name),
    )
    await page.setViewportSize({ width: widthOf(photo), height: 800 })
    await page.goto(
      `${url}/iframe.html?id=${entry.id}&viewMode=story&globals=theme:light`,
    )
    await page.waitForSelector('.sb-show-main')
    await page.waitForLoadState('networkidle')
    await page.evaluate('document.fonts.ready')
    const story = await page.screenshot({ fullPage: true })

    await page.setViewportSize({ width: widthOf(photo) + widthOf(story) + 16, height: 400 })
    await page.setContent(
      `<body style="margin:0;display:flex;gap:16px;align-items:flex-start;background:#888">` +
        `<img src="${dataUrl(photo)}"><img src="${dataUrl(story)}"></body>`,
    )
    await page.waitForLoadState('load')
    const side = await page.screenshot({ fullPage: true })
    const file = `${pair.component}-${kebab(pair.state)}${suffix(width)}.png`
    writeFileSync(resolve(out, file), side)
    rendered.push(file)
  }
}
await browser.close()

writeFileSync(
  resolve(out, 'captures.json'),
  JSON.stringify({ rendered, without: missing }, null, 2),
)

function suffix(width: Width): string {
  return width ? `-${width}` : ''
}
