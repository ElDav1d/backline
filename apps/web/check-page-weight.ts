// Builds the web and checks that no public page loads more JavaScript than the
// cap of `page-weight.ts`. It runs from the web's folder, in `pnpm check:web`.
// The build renders `/ejemplo`, which asks the API for its health: a stand-in
// that answers it is started here, so the check needs no API.

import { spawn } from 'node:child_process'
import { readFileSync, rmSync } from 'node:fs'
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { join } from 'node:path'
import {
  CAP_BYTES,
  kilobytes,
  overTheCap,
  publicWeights,
  type RouteStats,
} from './page-weight.ts'

const WEB = process.cwd()
// The build leaves `.next`, which the lint reads as code: it is deleted once
// measured, with what `next dev` kept there.
const DIST = '.next'
const GUIDE = 'docs/agents/web.md, «El peso de las páginas públicas»'

const stand = createServer((_ask, answer) => {
  answer.setHeader('content-type', 'application/json')
  answer.end('{"status":"ok"}')
})
await new Promise<void>((done) => stand.listen(0, '127.0.0.1', done))
const { port } = stand.address() as AddressInfo

// Asynchronous: the stand-in answers on this same process while it builds.
const build = await new Promise<{ code: number | null; output: string }>(
  (done) => {
    const child = spawn('pnpm', ['exec', 'next', 'build'], {
      cwd: WEB,
      env: {
        ...process.env,
        API_URL: `http://127.0.0.1:${String(port)}`,
      },
    })
    let output = ''
    child.stdout.on('data', (data: Buffer) => {
      output += data.toString()
    })
    child.stderr.on('data', (data: Buffer) => {
      output += data.toString()
    })
    child.on('close', (code) => {
      done({ code, output })
    })
  },
)
stand.close()

if (build.code !== 0) {
  rmSync(join(WEB, DIST), { recursive: true, force: true })
  console.error(build.output)
  console.error(
    `La compilación falla, y sin ella no se mide el peso (${GUIDE}).`,
  )
  process.exit(1)
}

const stats = JSON.parse(
  readFileSync(
    join(WEB, DIST, 'diagnostics', 'route-bundle-stats.json'),
    'utf8',
  ),
) as RouteStats[]
const { weights, missing } = publicWeights(stats, (path) =>
  readFileSync(join(WEB, path)),
)

rmSync(join(WEB, DIST), { recursive: true, force: true })

for (const { route, bytes } of weights)
  console.log(`${route}: ${kilobytes(bytes)} de ${kilobytes(CAP_BYTES)}`)

for (const route of missing)
  console.error(
    `La compilación no da el peso de ${route}: si la página cambió de dirección, se cambia en PUBLIC_ROUTES (${GUIDE}).`,
  )
for (const { route, bytes } of overTheCap(weights))
  console.error(
    `${route} carga ${kilobytes(bytes)} de JavaScript con gzip, y el tope son ${kilobytes(CAP_BYTES)} (${GUIDE}).`,
  )
process.exitCode = missing.length > 0 || overTheCap(weights).length > 0 ? 1 : 0
