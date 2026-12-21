// After the night's mutants on main: opens a ticket with the mutants that
// survive and are not accepted, and the accepted ones that no longer survive.
// If that ticket is still open from another night, it adds to it the ones it
// does not list yet, so that no mutant is reported twice.
//
// Usage, from the root of a clone:
//   node mutants-ticket.ts <the report that `tools.mutants` writes>
//   node mutants-ticket.ts <the report that `mutants.ts` of the web writes> web

import { existsSync, readFileSync } from 'node:fs'
import { gh } from './lib/github.ts'

interface Listed {
  number: number
  title: string
  body: string
}

const report = process.argv[2]
const web = process.argv[3] === 'web'
const TITLE = web
  ? 'Mutantes vivos nuevos en el modelo de la web'
  : 'Mutantes vivos nuevos en el dominio del servidor'
const SEPARATOR = '\n\n---\n\n'
const { GITHUB_SERVER_URL, GITHUB_REPOSITORY, GITHUB_RUN_ID } = process.env
const RUN = GITHUB_RUN_ID
  ? ` La pasada: ${GITHUB_SERVER_URL}/${GITHUB_REPOSITORY}/actions/runs/${GITHUB_RUN_ID}.`
  : ''
const INTRO = web
  ? `La pasada nocturna de los mutantes del modelo de la web, sobre \`main\`, ha encontrado lo que sigue.${RUN}

Un mutante vivo es código que ninguna prueba comprueba: o falta una prueba, o sobra el código. A mano se lanzan con \`pnpm mutants:web\`.`
  : `La pasada nocturna de los mutantes del dominio, sobre \`main\`, ha encontrado lo que sigue.${RUN}

Un mutante vivo es código que ninguna prueba comprueba: o falta una prueba, o sobra el código, o se acepta con su porqué en \`apps/api/accepted_mutants.toml\`, que se cierra como una especificación. Uno aceptado que ya no sobrevive se quita de esa lista. A mano se lanzan con \`pnpm mutants:domain\`.`

// Without a report the run failed before judging any mutant: its log says why.
if (!report || !existsSync(report)) process.exit(0)
const found = JSON.parse(readFileSync(report, 'utf8')) as string[]
if (found.length === 0) process.exit(0)

const listed = gh(
  'issue',
  'list',
  '--state',
  'open',
  '--search',
  `"${TITLE}" in:title`,
  '--json',
  'number,title,body',
)
if (listed === null) process.exit(1)
const open = (JSON.parse(listed) as Listed[]).find(
  ({ title }) => title === TITLE,
)

if (!open) {
  const body = [INTRO, ...found].join(SEPARATOR)
  const created = gh(
    'issue',
    'create',
    '--title',
    TITLE,
    '--label',
    'ready-for-human',
    '--body',
    body,
  )
  if (created === null) process.exitCode = 1
} else {
  const missing = found.filter((mutant) => !open.body.includes(mutant))
  const body = [open.body, ...missing].join(SEPARATOR)
  if (
    missing.length > 0 &&
    gh('issue', 'edit', String(open.number), '--body', body) === null
  )
    process.exitCode = 1
}
