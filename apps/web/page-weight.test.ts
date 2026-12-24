// @vitest-environment node

import { gzipSync } from 'node:zlib'
import { expect, it } from 'vitest'
import {
  CAP_BYTES,
  overTheCap,
  PUBLIC_ROUTES,
  publicWeights,
  weightOf,
} from './page-weight.ts'

// Chunks the build "wrote": random bytes, which gzip does not shrink.
function chunk(size: number): Buffer {
  const bytes = Buffer.alloc(size)
  for (let at = 0; at < size; at++) bytes[at] = (at * 7919 + (at >> 3)) % 251
  return bytes
}

it('weighs a route as the sum of its chunks gzipped', () => {
  const files: Record<string, Buffer> = { a: chunk(1000), b: chunk(3000) }

  const weight = weightOf(
    { route: '/x', firstLoadChunkPaths: ['a', 'b'] },
    (path) => files[path] ?? Buffer.alloc(0),
  )

  expect(weight).toEqual({
    route: '/x',
    bytes: gzipSync(chunk(1000)).length + gzipSync(chunk(3000)).length,
  })
})

it('measures only the public routes and says which one the build lacks', () => {
  const all = [
    { route: '/ejemplo', firstLoadChunkPaths: ['a'] },
    { route: '/hojas/[link]', firstLoadChunkPaths: ['a'] },
  ]

  const { weights, missing } = publicWeights(all, () => chunk(100))

  expect(weights.map(({ route }) => route)).toEqual(['/ejemplo'])
  expect(missing).toEqual(PUBLIC_ROUTES.filter((route) => route !== '/ejemplo'))
})

it('fails what goes over the cap, and not what is exactly on it', () => {
  const weights = [
    { route: '/a', bytes: CAP_BYTES },
    { route: '/b', bytes: CAP_BYTES + 1 },
  ]

  expect(overTheCap(weights)).toEqual([{ route: '/b', bytes: CAP_BYTES + 1 }])
})
