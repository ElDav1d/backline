// Whether the documents leave a decision open, or a gap, to close before
// someone other than David uses the product, without pointing at the single
// list of them, #137. A line that says so passes if it, or another line of its
// section, cites the list. A section runs from a heading to the next one.
//
// Usage, from the root of a working copy:
//   node open-decisions.ts

import { readFileSync, readdirSync } from 'node:fs'
import { join, relative } from 'node:path'

const DEADLINE =
  /alguien que no sea David|un cartel que no sea el de David/i
const LIST = /#137(?!\d)/
const HEADING = /^#{1,6}\s/
const FENCE = /^\s*(?:```|~~~)/

interface Line {
  number: number
  text: string
}

// A `#` inside a block of code is a comment, not a heading.
function sectionsOf(document: string): Line[][] {
  let section: Line[] = []
  const sections = [section]
  let code = false
  for (const [index, text] of document.split('\n').entries()) {
    if (FENCE.test(text)) code = !code
    else if (!code && HEADING.test(text)) sections.push((section = []))
    section.push({ number: index + 1, text })
  }
  return sections
}

const root = process.cwd()
const files = readdirSync(join(root, 'docs'), {
  recursive: true,
  withFileTypes: true,
})
  .filter((entry) => entry.isFile())
  .map((entry) => relative(root, join(entry.parentPath, entry.name)))
  .sort()

for (const file of files) {
  for (const section of sectionsOf(readFileSync(join(root, file), 'utf8'))) {
    if (section.some(({ text }) => LIST.test(text))) continue
    for (const { number, text } of section) {
      if (!DEADLINE.test(text)) continue
      console.log(
        `::error file=${file},line=${number}::\`${file}:${number}\` deja algo por resolver antes de que use el producto alguien de fuera y no cita la lista única. Añade la decisión al #137 y cítalo en esa línea o en su sección.`,
      )
      process.exitCode = 1
    }
  }
}
