// Pairs the stories a pull request touches with the captures of their sheet in
// the contract photo. A story takes the capture that is named after its state:
// `SendFailed` takes `send-failed.light.png`, and, if the sheet has them,
// `send-failed-tablet.light.png` and `send-failed-desktop.light.png`.
// Only the light theme.

import { existsSync, readdirSync } from 'node:fs'
import { basename } from 'node:path'

export const WIDTHS = ['', 'tablet', 'desktop'] as const
export type Width = (typeof WIDTHS)[number]

export interface Folder {
  // The folder of the sheet, which is its identifier: `identify-email`.
  name: string
  // The names of its captures, without the folder.
  captures: string[]
}

// A story painted next to the capture of its state: the names of the two images.
export interface Rendered {
  component: string
  state: string
  width: Width
  photo: string
  story: string
}

export interface Source {
  file: string
  code: string
}

export interface Pair {
  file: string
  // `IdentifyEmail`, from `IdentifyEmailView.stories.tsx`.
  component: string
  // The name of the story: `SendFailed`.
  state: string
  folder: string
  // The captures of the state, from the narrowest to the widest.
  captures: { width: Width; name: string }[]
}

export interface Pairing {
  pairs: Pair[]
  // The stories that no capture of the sheet matches.
  without: { file: string; component: string; state: string }[]
}

export function isStory(file: string): boolean {
  return (
    /^(packages\/ui|apps\/web)\/src\/.+\.stories\.tsx$/.test(file)
  )
}

// `SendFailed` is `send-failed`, and `Sample320`, `sample-320`.
export function kebab(name: string): string {
  return name
    .replace(/([a-z])([A-Z0-9])/g, '$1-$2')
    .replace(/([0-9])([A-Z])/g, '$1-$2')
    .toLowerCase()
}

// The component of a story is the name of its file, `X.stories.tsx`, without
// the `View` that a screen's view carries.
export function componentOf(file: string): string {
  return (basename(file).split('.')[0] ?? '').replace(/View$/, '')
}

export function storyNames(code: string): string[] {
  return [...code.matchAll(/^export const ([A-Z]\w*)\b/gm)].map(
    (match) => match[1] ?? '',
  )
}

// The folders of the contract photo that have captures.
export function readFolders(root: string): Folder[] {
  return readdirSync(`${root}/contract-photo`, { withFileTypes: true })
    .filter(
      (entry) =>
        entry.isDirectory() &&
        existsSync(`${root}/contract-photo/${entry.name}/captures`),
    )
    .map(({ name }) => ({
      name,
      captures: readdirSync(`${root}/contract-photo/${name}/captures`, {
        withFileTypes: true,
      })
        .filter((entry) => entry.isFile())
        .map((entry) => entry.name),
    }))
}

// A sheet is the one of a component when it names the same words, in any
// order: `gig-sheet-create` is the sheet of `CreateGigSheetView`. Or when it
// names those of the feature folder plus the component: `gig-sheet-piece` is
// the sheet of `features/gig-sheet/views/PieceView`.
function words(name: string): string {
  return kebab(name).split('-').sort().join('-')
}

function featureOf(file: string): string {
  return file.match(/\/features\/([^/]+)\//)?.[1] ?? ''
}

export function pairStories(sources: Source[], folders: Folder[]): Pairing {
  const pairs: Pair[] = []
  const without: Pairing['without'] = []
  for (const { file, code } of sources) {
    const component = componentOf(file)
    const feature = featureOf(file)
    const folder =
      folders.find(({ name }) => words(name) === words(component)) ??
      folders.find(
        ({ name }) =>
          feature !== '' && words(name) === words(`${feature}-${component}`),
      )
    for (const state of storyNames(code)) {
      const captures = WIDTHS.flatMap((width) => {
        const name = `${[kebab(state), width].filter(Boolean).join('-')}.light.png`
        return folder?.captures.includes(name) ? [{ width, name }] : []
      })
      if (folder && captures.length > 0)
        pairs.push({ file, component, state, folder: folder.name, captures })
      else without.push({ file, component, state })
    }
  }
  return { pairs, without }
}
