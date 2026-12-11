// Compares, by name, the stories of the components with the states of their
// sheets. A story without its state in a sheet is an error. A state without a
// story is not: a component only has the states a screen uses.

import { basename } from 'node:path'
import { loadCsf } from 'storybook/internal/csf-tools'

export interface Sheet {
  component: string
  // The names its stories take.
  states: string[]
}

export interface Story {
  component: string
  name: string
}

// A sheet names its component with `Identificador: `X`.`, and gives under
// `## Estados` the name of the story of each state, the only names there that
// start with a capital letter.
export function readSheet(markdown: string): Sheet | null {
  const component = /^Identificador: `(\w+)`\.$/m.exec(markdown)?.[1]
  if (!component) return null
  const section = /^## Estados$(.*?)(?=^## |(?![\s\S]))/ms.exec(markdown)?.[1]
  const names = (section ?? '').matchAll(/`([A-Z][A-Za-z0-9]*)`/g)
  return {
    component,
    states: [...new Set([...names].map((match) => match[1] ?? ''))],
  }
}

// The component of a story is the name of its file, `X.stories.tsx`.
export function readStories(file: string, code: string): Story[] {
  const component = basename(file).split('.')[0] ?? ''
  const csf = loadCsf(code, {
    fileName: file,
    makeTitle: () => component,
  }).parse()
  return csf.stories.map((story) => ({
    component,
    name: story.exportName,
  }))
}

export function compareStates(
  sheets: Sheet[],
  stories: Story[],
): { unknown: Story[]; pending: Sheet[] } {
  const unknown = stories.filter(
    (story) =>
      !sheets.some(
        (sheet) =>
          sheet.component === story.component &&
          sheet.states.includes(story.name),
      ),
  )
  const pending = sheets.flatMap(({ component, states }) => {
    const missing = states.filter(
      (state) =>
        !stories.some(
          (story) => story.component === component && story.name === state,
        ),
    )
    return missing.length > 0 ? [{ component, states: missing }] : []
  })
  return { unknown, pending }
}
