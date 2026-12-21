import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

// The two voices of the card, as files the image renderer reads: it does not
// read woff2, so they are static TrueType copies of the ones of the UI
// package, at the weights the card uses.
const FILES = {
  work: 'atkinson-hyperlegible-next-700.ttf',
  city700: 'barlow-condensed-700.ttf',
  city500: 'barlow-condensed-500.ttf',
}

export interface CardFont {
  name: string
  data: ArrayBuffer
  weight: 500 | 700
}

// How wide a text is, in ems of its font, letter by letter.
export type Measure = (text: string) => number

export interface CardFonts {
  fonts: CardFont[]
  work: Measure
  city: Measure
}

async function read(file: string): Promise<ArrayBuffer> {
  const bytes = await readFile(join(process.cwd(), 'assets/fonts', file))
  return bytes.buffer.slice(
    bytes.byteOffset,
    bytes.byteOffset + bytes.byteLength,
  )
}

// The advance of each letter, read from the tables of a TrueType file: `head`
// for the units per em, `cmap` for the glyph of each letter and `hmtx` for its
// advance. A letter the font lacks counts as wide as an em.
function measureOf(data: ArrayBuffer): Measure {
  const view = new DataView(data)
  const tables = new Map<string, number>()
  const count = view.getUint16(4)
  for (let index = 0; index < count; index++) {
    const at = 12 + index * 16
    const tag = String.fromCharCode(
      view.getUint8(at),
      view.getUint8(at + 1),
      view.getUint8(at + 2),
      view.getUint8(at + 3),
    )
    tables.set(tag, view.getUint32(at + 8))
  }
  const table = (tag: string): number => {
    const at = tables.get(tag)
    if (at === undefined) throw new Error(`The font has no ${tag} table`)
    return at
  }
  const unitsPerEm = view.getUint16(table('head') + 18)
  const longMetrics = view.getUint16(table('hhea') + 34)
  const hmtx = table('hmtx')
  const advance = (glyph: number): number =>
    view.getUint16(hmtx + 4 * Math.min(glyph, longMetrics - 1))
  const glyphOf = glyphLookup(view, table('cmap'))
  return (text) => {
    let units = 0
    for (const letter of text) {
      const glyph = glyphOf(letter.codePointAt(0) ?? 0)
      units += glyph === 0 ? unitsPerEm : advance(glyph)
    }
    return units / unitsPerEm
  }
}

// The glyph of a letter, from the Unicode subtable of `cmap`: format 12 if
// the font has it, else format 4.
function glyphLookup(view: DataView, cmap: number): (code: number) => number {
  const subtables = view.getUint16(cmap + 2)
  let format4: number | null = null
  for (let index = 0; index < subtables; index++) {
    const at = cmap + 4 + index * 8
    const platform = view.getUint16(at)
    const encoding = view.getUint16(at + 2)
    const start = cmap + view.getUint32(at + 4)
    const format = view.getUint16(start)
    if (format === 12 && (platform === 0 || encoding === 10))
      return (code) => {
        const groups = view.getUint32(start + 12)
        for (let group = 0; group < groups; group++) {
          const g = start + 16 + group * 12
          const first = view.getUint32(g)
          if (code >= first && code <= view.getUint32(g + 4))
            return view.getUint32(g + 8) + code - first
        }
        return 0
      }
    if (format === 4) format4 = start
  }
  if (format4 === null) throw new Error('The font has no Unicode cmap')
  const start = format4
  return (code) => {
    const segments = view.getUint16(start + 6) / 2
    const ends = start + 14
    const starts = ends + segments * 2 + 2
    const deltas = starts + segments * 2
    const offsets = deltas + segments * 2
    for (let segment = 0; segment < segments; segment++) {
      if (code > view.getUint16(ends + segment * 2)) continue
      const first = view.getUint16(starts + segment * 2)
      if (code < first) return 0
      const delta = view.getInt16(deltas + segment * 2)
      const offsetAt = offsets + segment * 2
      const offset = view.getUint16(offsetAt)
      if (offset === 0) return (code + delta) & 0xffff
      const glyph = view.getUint16(offsetAt + offset + (code - first) * 2)
      return glyph === 0 ? 0 : (glyph + delta) & 0xffff
    }
    return 0
  }
}

export async function readCardFonts(): Promise<CardFonts> {
  const [work, city700, city500] = await Promise.all([
    read(FILES.work),
    read(FILES.city700),
    read(FILES.city500),
  ])
  return {
    fonts: [
      { name: 'Atkinson Hyperlegible Next', data: work, weight: 700 },
      { name: 'Barlow Condensed', data: city700, weight: 700 },
      { name: 'Barlow Condensed', data: city500, weight: 500 },
    ],
    work: measureOf(work),
    city: measureOf(city700),
  }
}
