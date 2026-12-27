// The source maps of the deployed web, for Sentry to say which line of the
// code an error comes from. Next.js runs it once the code is compiled, before
// Vercel's adapter collects what is published (next.config.ts), and only when
// the deploy asks for the maps with SENTRY_SOURCE_MAPS (deploy.yml): it writes
// into each file and its map the id by which Sentry pairs them, leaves a copy
// of both in `sentry-maps/`, which the deploy uploads, and takes the maps out
// of the files the web publishes. No token is needed here.

import { execFileSync } from 'node:child_process'
import { cpSync, globSync, rmSync } from 'node:fs'
import { join, relative } from 'node:path'

const MAPS = 'sentry-maps'
// What the browser downloads, and what runs on the server.
const BUILT = ['.next/static', '.next/server']
const PUBLISHED = '.next/static/**/*.map'

export function setSourceMapsApart(): void {
  rmSync(MAPS, { recursive: true, force: true })
  for (const folder of BUILT) {
    execFileSync('sentry-cli', ['sourcemaps', 'inject', folder], {
      stdio: 'inherit',
      env: { ...process.env, SENTRY_CLI_NO_TELEMETRY: '1' },
    })
    // Whole: a map does not always have the name of its file, which says
    // which one is its own.
    for (const file of globSync(`${folder}/**/*.{js,map}`))
      // Without the `.next/`: an upload may leave out a hidden folder.
      cpSync(file, join(MAPS, relative('.next', file)))
  }
  for (const map of globSync(PUBLISHED)) rmSync(map)
}
