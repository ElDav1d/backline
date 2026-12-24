// What a background session may not write, and who lifts the ban.
//
// A path on the list is protected from the moment it exists on main, so the
// ticket that creates it can create it. The specifications, the contract photo
// and the switch are never writable from a background session. The guard
// configuration is writable only when whoever launched the session granted it
// and the switch, read from main, is open.

import type { Refusal } from './commands.ts'
import { existsOnMain, hasMainRef, locate, readFromMain } from './git.ts'

export type Environment = NodeJS.ProcessEnv

interface ProtectedEntry {
  // A path that ends in `/` is a folder and covers everything under it.
  path: string
  // What it is, in the words of the refusal an agent reads.
  what: string
  // Guard configuration: writable from the background with the grant, and
  // changed by the pull request of an environment or a skeleton ticket.
  guard?: true
  // The kind of ticket whose pull request changes a path that is not guard
  // configuration: how its title starts.
  ticket?: string
}

interface Switch {
  open: boolean
}

export const SWITCH_PATH = '.claude/guard-switch.json'

// The tables of the specifications and the log where David writes down his
// change by hand. The pull request of a ticket whose title starts like this
// changes them.
export const SPECIFICATIONS = 'specs/'
export const SPECIFICATION_TICKET = 'Especificación:'

export const PROTECTED: ProtectedEntry[] = [
  {
    path: SPECIFICATIONS,
    what: 'las especificaciones',
    ticket: SPECIFICATION_TICKET,
  },
  {
    path: 'apps/api/tests/specs/',
    what: 'el ejecutor de las especificaciones',
    ticket: SPECIFICATION_TICKET,
  },
  // The live mutants that are accepted are closed like a specification:
  // Fable proposes them in the foreground and David reviews them.
  {
    path: 'apps/api/accepted_mutants.toml',
    what: 'los mutantes vivos aceptados',
    ticket: SPECIFICATION_TICKET,
  },
  { path: 'contract-photo/', what: 'la foto del contrato', ticket: 'Diseño:' },
  { path: SWITCH_PATH, what: 'el interruptor de las salvaguardas' },
  { path: '.claude/settings.json', what: 'los hooks', guard: true },
  { path: '.claude/hooks/', what: 'los hooks', guard: true },
  { path: '.githooks/', what: 'los hooks', guard: true },
  { path: '.github/', what: 'la CI', guard: true },
  { path: '.prettierrc.json', what: 'el formato', guard: true },
  { path: '.prettierignore', what: 'el formato', guard: true },
  { path: 'apps/web/.prettierignore', what: 'el formato', guard: true },
  { path: 'apps/web/eslint.config.js', what: 'el lint', guard: true },
  { path: 'apps/web/eslint.rules.ts', what: 'el lint', guard: true },
  // The checks that keep the UI package to what the screens use, and what
  // writes down how the tests of the web render its components.
  { path: 'apps/web/ui-package.ts', what: 'las pruebas', guard: true },
  { path: 'apps/web/check-ui-package.ts', what: 'las pruebas', guard: true },
  { path: 'apps/web/src/testing/ui-renders.ts', what: 'las pruebas', guard: true },
  { path: 'packages/ui/eslint.config.js', what: 'el lint', guard: true },
  { path: 'packages/ui/stylelint.config.js', what: 'el lint', guard: true },
  { path: 'apps/api/ruff.toml', what: 'el lint', guard: true },
  { path: 'apps/api/.importlinter', what: 'el lint', guard: true },
  { path: 'apps/api/tools/vocabulary.py', what: 'el lint', guard: true },
  { path: 'apps/api/tools/lint_comments.py', what: 'el lint', guard: true },
  { path: 'apps/api/tools/mutants.py', what: 'los mutantes', guard: true },
  { path: 'apps/web/mutants.ts', what: 'los mutantes', guard: true },
  { path: 'apps/web/mutants-report.ts', what: 'los mutantes', guard: true },
  { path: 'apps/web/stryker.config.json', what: 'los mutantes', guard: true },
  // The lint of the web and the API reads the forbidden synonyms from the
  // glossary, and the root package.json runs the API's guards in check:api.
  { path: 'GLOSSARY.md', what: 'el glosario, que leen las guardas', guard: true },
  {
    path: 'package.json',
    what: 'las órdenes que lanzan las guardas',
    guard: true,
  },
  { path: 'apps/web/vitest.config.ts', what: 'las pruebas', guard: true },
  { path: 'packages/ui/vitest.config.ts', what: 'las pruebas', guard: true },
  { path: 'e2e/playwright.config.ts', what: 'las pruebas', guard: true },
  // The config of the demo script, which the CI of each pull request runs.
  {
    path: 'e2e/playwright.demo.config.ts',
    what: 'las pruebas',
    guard: true,
  },
  { path: 'apps/api/pytest.ini', what: 'las pruebas', guard: true },
  { path: 'apps/api/tests/conftest.py', what: 'las pruebas', guard: true },
  // The guards of the server's tests, of the migrations and of the bodies of
  // the contract's operations.
  { path: 'apps/api/tools/system_time.py', what: 'las pruebas', guard: true },
  { path: 'apps/api/tools/server_tests.py', what: 'las pruebas', guard: true },
  { path: 'apps/api/tools/route_bodies.py', what: 'las pruebas', guard: true },
  { path: 'apps/api/tools/migration_kinds.py', what: 'las pruebas', guard: true },
  { path: 'apps/api/tools/migrations.py', what: 'las pruebas', guard: true },
  // The steps that take each migration up and down, which the rehearsal runs.
  { path: 'apps/api/tools/database.py', what: 'las pruebas', guard: true },
  // How Alembic runs each migration, which the rehearsal reads.
  { path: 'apps/api/migrations/env.py', what: 'las pruebas', guard: true },
  { path: 'apps/api/alembic.ini', what: 'las pruebas', guard: true },
  // They say how each side is deployed, and keep Render and Vercel from
  // deploying on their own: the deploy workflow counts on it.
  { path: 'render.yaml', what: 'el despliegue', guard: true },
  { path: 'apps/web/vercel.json', what: 'el despliegue', guard: true },
  { path: 'apps/api/Dockerfile', what: 'el despliegue', guard: true },
]

// How the title of a ticket starts for its pull request to change what an
// entry protects. With none, only a pull request that changes nothing else
// changes it.
export function ticketsOf(entry: ProtectedEntry): string[] {
  if (entry.guard) return ['Entorno:', 'Esqueleto:']
  return entry.ticket ? [entry.ticket] : []
}

export function isBackground(env: Environment): boolean {
  return (
    Boolean(env.CLAUDE_JOB_DIR) ||
    env.CLAUDE_CODE_REMOTE === 'true' ||
    env.BACKLINE_BACKGROUND === '1'
  )
}

// The entry that protects `path`, relative to the root of its working copy.
// A path on the list is not protected until it exists on main.
export function protectedEntry(
  root: string,
  path: string,
): ProtectedEntry | null {
  // The disk of a Mac does not tell capitals apart, so neither does this.
  const lower = path.toLowerCase()
  const entry = PROTECTED.find((entry) => {
    const protectedPath = entry.path.toLowerCase()
    return protectedPath.endsWith('/')
      ? lower.startsWith(protectedPath)
      : lower === protectedPath
  })
  if (!entry) return null
  if (hasMainRef(root) && !existsOnMain(root, entry.path.replace(/\/$/, '')))
    return null
  return entry
}

function switchIsOpen(root: string): boolean {
  const content = readFromMain(root, SWITCH_PATH)
  if (content === null) return false
  try {
    return (JSON.parse(content) as Partial<Switch>).open === true
  } catch {
    return false
  }
}

// Why this session may not write `path`, relative to the root of its working
// copy.
export function writeRefusal(
  root: string,
  path: string,
  env: Environment,
): Refusal {
  if (!isBackground(env)) return null
  const entry = protectedEntry(root, path)
  if (!entry) return null
  const refused = `\`${path}\` está protegido (${entry.what}): una sesión de fondo no lo escribe.`
  if (!entry.guard)
    return `${refused} Si hace falta cambiarlo, déjalo comentado en el ticket.`
  if (env.BACKLINE_GUARDS !== '1')
    return `${refused} Solo lo toca un ticket de entorno, lanzado con ese permiso.`
  if (!switchIsOpen(root))
    return `${refused} El interruptor de \`${SWITCH_PATH}\` está cerrado en \`main\`, y solo David lo abre.`
  return null
}

// The same question for an absolute path that may be outside any working copy.
export function fileWriteRefusal(file: string, env: Environment): Refusal {
  if (!isBackground(env)) return null
  const located = locate(file)
  return located ? writeRefusal(located.root, located.path, env) : null
}
