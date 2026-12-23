// For each story a pull request touches, paints it in Chromium, in the light
// theme, and leaves it next to the capture of its state in the contract photo:
// two images, the photo and the story. A story without a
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
import { browserEnv, pageOptions, viewportOf } from './lib/capture-page.ts'
import {
  isStory,
  type Rendered,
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
  screenshot(options: { fullPage: boolean }): Promise<Buffer>
}
interface Playwright {
  chromium: {
    launch(options: { env: NodeJS.ProcessEnv }): Promise<{
      newPage(options: { locale: string }): Promise<Page>
      close(): Promise<void>
    }>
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

mkdirSync(out, { recursive: true })
const browser = await chromium.launch({ env: browserEnv(process.env) })
const page = await browser.newPage(pageOptions())
const rendered: Rendered[] = []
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
    await page.setViewportSize(viewportOf(widthOf(photo)))
    await page.goto(
      `${url}/iframe.html?id=${entry.id}&viewMode=story&globals=theme:light`,
    )
    await page.waitForSelector('.sb-show-main')
    await page.waitForLoadState('networkidle')
    await page.evaluate('document.fonts.ready')
    const story = await page.screenshot({ fullPage: true })

    const base = `${pair.component}-${kebab(pair.state)}${suffix(width)}`
    writeFileSync(resolve(out, `${base}.photo.png`), photo)
    writeFileSync(resolve(out, `${base}.story.png`), story)
    rendered.push({
      component: pair.component,
      state: pair.state,
      width,
      photo: `${base}.photo.png`,
      story: `${base}.story.png`,
    })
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
