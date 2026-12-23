import { inflateSync } from 'node:zlib'

// Reads what an image renderer wrote, to look at what a route gave back: the
// pixels of a PNG of 8 bits per channel and four channels, with no
// interlacing.
export const CHANNELS = 4

// The rows of a PNG, each with the red, green, blue and alpha of its pixels.
export type Rows = Uint8Array[]

// A byte of a row, or 0 where the row has none: before its first pixel.
function byteAt(row: Uint8Array, at: number): number {
  return row[at] ?? 0
}

// What the filter of a line adds to what it stores, from the pixel on its
// left, the one above and the one above on the left.
function predicted(
  filter: number,
  line: Uint8Array,
  above: Uint8Array,
  at: number,
): number {
  const left = byteAt(line, at - CHANNELS)
  const up = byteAt(above, at)
  const upLeft = byteAt(above, at - CHANNELS)
  if (filter === 1) return left
  if (filter === 2) return up
  if (filter === 3) return Math.floor((left + up) / 2)
  if (filter !== 4) return 0
  const guess = left + up - upLeft
  const toLeft = Math.abs(guess - left)
  const toUp = Math.abs(guess - up)
  const toUpLeft = Math.abs(guess - upLeft)
  if (toLeft <= toUp && toLeft <= toUpLeft) return left
  if (toUp <= toUpLeft) return up
  return upLeft
}

export function rowsOf(png: Buffer): Rows {
  const width = png.readUInt32BE(16)
  const height = png.readUInt32BE(20)
  const chunks: Buffer[] = []
  for (let at = 8; at < png.length; ) {
    const length = png.readUInt32BE(at)
    if (png.toString('latin1', at + 4, at + 8) === 'IDAT')
      chunks.push(png.subarray(at + 8, at + 8 + length))
    at += length + 12
  }
  const data = inflateSync(Buffer.concat(chunks))
  const size = width * CHANNELS
  const rows: Rows = []
  let above = new Uint8Array(size)
  for (let y = 0; y < height; y++) {
    const start = y * (size + 1)
    const filter = byteAt(data, start)
    const line = new Uint8Array(size)
    for (let at = 0; at < size; at++)
      line[at] =
        (byteAt(data, start + 1 + at) + predicted(filter, line, above, at)) &
        255
    rows.push(line)
    above = line
  }
  return rows
}

// The furthest column, from `from` to `to`, where there is a dark pixel in
// the rows from `top` to `bottom`, or `null` if there is none.
export function furthestDark(
  rows: Rows,
  area: { top: number; bottom: number; from: number; to: number },
): number | null {
  let furthest: number | null = null
  for (const row of rows.slice(area.top, area.bottom))
    for (let x = area.to; x >= area.from; x--) {
      if (byteAt(row, x * CHANNELS) >= 100) continue
      if (furthest === null || x > furthest) furthest = x
      break
    }
  return furthest
}
