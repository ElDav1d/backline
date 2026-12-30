// What the weight check of the public pages measures, apart from the build:
// the pages it covers, the cap, and which of them go over it.

import { gzipSync } from 'node:zlib'

// The public pages, the ones rendered on the server for whoever has no
// session (docs/agents/web.md, «Dos formas de pedir datos»), as Next.js names
// their routes.
export const PUBLIC_ROUTES = [
  '/ejemplo',
  '/privacidad',
  '/se-busca/[wanted]',
  '/se-busca/[wanted]/responder',
  '/tablon/[city]',
]

// What a public page may load of JavaScript, gzipped. Measured on 24 December
// 2026: the heaviest of the three weighs 150 KB, and the plan's starting point
// for `/ejemplo` was 134 KB (docs/discovery/05-plan.md, «El tope de peso del
// JavaScript»). The number is provisional until David confirms it.
export const CAP_BYTES = 170 * 1024

export interface RouteStats {
  route: string
  firstLoadChunkPaths: string[]
}

export interface Weight {
  route: string
  bytes: number
}

// The JavaScript a route loads first, gzipped, as the browser receives it.
export function weightOf(
  stats: RouteStats,
  read: (path: string) => Buffer,
): Weight {
  let bytes = 0
  for (const path of stats.firstLoadChunkPaths)
    bytes += gzipSync(read(path)).length
  return { route: stats.route, bytes }
}

// Each public route's weight, in the order of `PUBLIC_ROUTES`. A route that the
// build does not report is a route that was renamed: it fails as missing.
export function publicWeights(
  all: RouteStats[],
  read: (path: string) => Buffer,
): { weights: Weight[]; missing: string[] } {
  const weights = all
    .filter(({ route }) => PUBLIC_ROUTES.includes(route))
    .map((stats) => weightOf(stats, read))
  const missing = PUBLIC_ROUTES.filter(
    (route) => !weights.some((weight) => weight.route === route),
  )
  return { weights, missing }
}

export function overTheCap(weights: Weight[]): Weight[] {
  return weights.filter(({ bytes }) => bytes > CAP_BYTES)
}

export function kilobytes(bytes: number): string {
  return `${(bytes / 1024).toFixed(1)} KB`
}
