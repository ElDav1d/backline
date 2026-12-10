// What a background session may not write, and who lifts the ban.
//
// A path on the list is protected from the moment it exists on main, so the
// ticket that creates it can create it. The specifications, the contract photo
// and the switch are never writable from a background session. The guard
// configuration is writable only when whoever launched the session granted it
// and the switch, read from main, is open.

import { existsOnMain, hasMainRef, locate, readFromMain } from './git.mjs'

export const SWITCH_PATH = '.claude/guard-switch.json'

// A path that ends in `/` is a folder and covers everything under it.
export const PROTECTED = [
  { path: 'specs/', what: 'las especificaciones' },
  { path: 'contract-photo/', what: 'la foto del contrato' },
  { path: SWITCH_PATH, what: 'el interruptor de las salvaguardas' },
  { path: '.claude/settings.json', what: 'los hooks', guard: true },
  { path: '.claude/hooks/', what: 'los hooks', guard: true },
  { path: '.githooks/', what: 'los hooks', guard: true },
  { path: '.github/', what: 'la CI', guard: true },
  { path: '.prettierrc.json', what: 'el formato', guard: true },
  { path: '.prettierignore', what: 'el formato', guard: true },
  { path: 'apps/web/eslint.config.js', what: 'el lint', guard: true },
  { path: 'packages/ui/eslint.config.js', what: 'el lint', guard: true },
  { path: 'apps/api/ruff.toml', what: 'el lint', guard: true },
  { path: 'apps/web/vitest.config.ts', what: 'las pruebas', guard: true },
  { path: 'packages/ui/vitest.config.ts', what: 'las pruebas', guard: true },
  { path: 'apps/api/pytest.ini', what: 'las pruebas', guard: true },
  { path: 'apps/api/tests/conftest.py', what: 'las pruebas', guard: true },
]

export function isBackground(env) {
  return (
    Boolean(env.CLAUDE_JOB_DIR) ||
    env.CLAUDE_CODE_REMOTE === 'true' ||
    env.BACKLINE_BACKGROUND === '1'
  )
}

function entryFor(path) {
  return PROTECTED.find((entry) =>
    entry.path.endsWith('/')
      ? path.startsWith(entry.path)
      : path === entry.path,
  )
}

function switchIsOpen(root) {
  try {
    return JSON.parse(readFromMain(root, SWITCH_PATH)).open === true
  } catch {
    return false
  }
}

// Returns why this session may not write `path`, relative to the root of its
// working copy, or null when it may.
export function writeRefusal(root, path, env) {
  if (!isBackground(env)) return null
  const entry = entryFor(path)
  if (!entry) return null
  if (hasMainRef(root) && !existsOnMain(root, entry.path.replace(/\/$/, '')))
    return null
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
export function fileWriteRefusal(file, env) {
  if (!isBackground(env)) return null
  const located = locate(file)
  return located ? writeRefusal(located.root, located.path, env) : null
}
