import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { git, workingCopy } from '../../../.claude/hooks/test/helpers.ts'
import { commit, github, runScript, type ScriptResult } from './helpers.ts'

const SWITCH = '.claude/guard-switch.json'
const LINT_CONFIG = 'apps/web/eslint.config.js'
const SPECIFICATION = 'specs/permisos-por-año.csv'
const RUNNER = 'apps/api/tests/specs/test_permissions.py'
const PHOTO = 'contract-photo/tokens.json'
const PAGE = 'apps/web/src/page.ts'
const GLOSSARY = 'GLOSSARY.md'
const ROOT_PACKAGE = 'package.json'
const DEPLOYMENT = [
  'render.yaml',
  'apps/web/vercel.json',
  'apps/api/Dockerfile',
]
const E2E_CONFIGS = [
  'e2e/playwright.config.ts',
  'e2e/playwright.demo.config.ts',
]
const ON_MAIN = {
  [LINT_CONFIG]: '',
  [SPECIFICATION]: '',
  [RUNNER]: '',
  [PHOTO]: '',
  [SWITCH]: '',
  [GLOSSARY]: '',
  [ROOT_PACKAGE]: '',
  ...Object.fromEntries(DEPLOYMENT.map((path) => [path, ''])),
  ...Object.fromEntries(E2E_CONFIGS.map((path) => [path, ''])),
}
const TICKETS = {
  7: { title: 'Hoja: crear una hoja y abrirla por su enlace' },
  18: { title: 'Entorno: hooks y reglas de rama' },
  20: { title: 'Diseño: sesión 1: los tokens, el botón y el enlace' },
  21: { title: 'Esqueleto: la API' },
  32: { title: 'Especificación: la matriz de permisos' },
}

// What the CI answers to a pull request with that description that changes
// those paths.
function pullRequest(
  description: string,
  paths: string[],
  root = workingCopy(ON_MAIN),
): ScriptResult {
  const changes = paths.map((path) => [path, 'changed\n'])
  const head = commit(root, Object.fromEntries(changes))
  return runScript('protected-paths.ts', root, [head], {
    ...github(root, TICKETS).env,
    PR_BODY: description,
  })
}

describe('a pull request that changes a protected path', () => {
  it('fails when its ticket is not of the kind that changes it, and says why', () => {
    const result = pullRequest('Closes #7', [LINT_CONFIG, PAGE])

    assert.equal(result.status, 1)
    assert.match(result.stdout, /eslint\.config\.js` está protegido \(el lint\)/)
    assert.match(result.stdout, /«Entorno:» o «Esqueleto:»/)
    assert.match(result.stdout, /#7, «Hoja: crear una hoja/)
    assert.doesNotMatch(result.stdout, /page\.ts/)
  })

  it('fails when it changes the glossary or the root package.json for a ticket that is not an environment or a skeleton one', () => {
    const result = pullRequest('Closes #7', [GLOSSARY, ROOT_PACKAGE])

    assert.equal(result.status, 1)
    assert.match(result.stdout, /`GLOSSARY\.md` está protegido/)
    assert.match(result.stdout, /`package\.json` está protegido/)
    assert.match(result.stdout, /«Entorno:» o «Esqueleto:»/)
  })

  for (const path of DEPLOYMENT) {
    it(`fails when it changes ${path} for a ticket that is not an environment or a skeleton one`, () => {
      const result = pullRequest('Closes #7', [path])

      assert.equal(result.status, 1)
      assert.match(result.stdout, /está protegido \(el despliegue\)/)
      assert.match(result.stdout, /«Entorno:» o «Esqueleto:»/)
    })

    for (const link of ['Closes #18', 'Closes #21']) {
      it(`passes when it changes ${path} and ${link.toLowerCase()}`, () => {
        const result = pullRequest(link, [path])

        assert.equal(result.status, 0, result.stdout)
      })
    }
  }

  for (const path of E2E_CONFIGS) {
    it(`fails when it changes ${path} for a ticket that is not an environment or a skeleton one`, () => {
      const result = pullRequest('Closes #7', [path])

      assert.equal(result.status, 1)
      assert.match(result.stdout, /está protegido \(las pruebas\)/)
      assert.match(result.stdout, /«Entorno:» o «Esqueleto:»/)
    })

    for (const link of ['Closes #18', 'Closes #21']) {
      it(`passes when it changes ${path} and ${link.toLowerCase()}`, () => {
        const result = pullRequest(link, [path])

        assert.equal(result.status, 0, result.stdout)
      })
    }
  }

  it('fails when it links no ticket, and says so', () => {
    const result = pullRequest('A change with no ticket', [LINT_CONFIG])

    assert.equal(result.status, 1)
    assert.match(result.stdout, /no enlaza ningún ticket/)
  })

  it('fails when the ticket it links does not exist', () => {
    const result = pullRequest('Closes #999', [LINT_CONFIG])

    assert.equal(result.status, 1)
    assert.match(result.stdout, /#999/)
  })

  const allowed: [description: string, link: string, path: string][] = [
    ['the guard configuration for an environment ticket', 'Closes #18', LINT_CONFIG],
    ['the guard configuration for a skeleton ticket', 'Part of #21', LINT_CONFIG],
    ['the glossary for an environment ticket', 'Closes #18', GLOSSARY],
    ['the root package.json for a skeleton ticket', 'Part of #21', ROOT_PACKAGE],
    ['the specifications for a specification ticket', 'Closes #32', SPECIFICATION],
    ['the runner of the specifications for a specification ticket', 'Closes #32', RUNNER],
    ['the contract photo for a design ticket', 'Part of #20', PHOTO],
  ]
  for (const [description, link, path] of allowed) {
    it(`passes when it changes ${description}`, () => {
      const result = pullRequest(`${link}\n\nWhat was done`, [path, PAGE])

      assert.equal(result.status, 0, result.stdout)
    })
  }

  const refused: [description: string, link: string, path: string][] = [
    ['the specifications for an environment ticket', 'Closes #18', SPECIFICATION],
    ['the runner of the specifications for an environment ticket', 'Closes #18', RUNNER],
    ['the contract photo for a skeleton ticket', 'Closes #21', PHOTO],
    ['the guard configuration for a design ticket', 'Closes #20', LINT_CONFIG],
  ]
  for (const [description, link, path] of refused) {
    it(`fails when it changes ${description}`, () => {
      const result = pullRequest(link, [path])

      assert.equal(result.status, 1)
      assert.match(result.stdout, /protegido/)
    })
  }

  it('passes when it changes the switch and nothing else', () => {
    const result = pullRequest('Open the switch', [SWITCH])

    assert.equal(result.status, 0, result.stdout)
  })

  it('fails when it changes the switch together with anything else', () => {
    const result = pullRequest('Closes #18', [SWITCH, PAGE])

    assert.equal(result.status, 1)
    assert.match(result.stdout, /interruptor.+no toca nada más/)
  })

  it('passes when it creates a protected path that main does not have yet', () => {
    const root = workingCopy({ [LINT_CONFIG]: '' })

    const result = pullRequest('Closes #7', [PHOTO], root)

    assert.equal(result.status, 0, result.stdout)
  })

  it('fails when it renames a protected path', () => {
    const root = workingCopy({ ...ON_MAIN, [LINT_CONFIG]: 'content\n' })
    git(root, 'mv', LINT_CONFIG, 'apps/web/eslint.off.js')
    git(root, 'commit', '--quiet', '-m', 'rename')
    const head = git(root, 'rev-parse', 'HEAD')

    const result = runScript('protected-paths.ts', root, [head], {
      ...github(root, TICKETS).env,
      PR_BODY: 'Closes #7',
    })

    assert.equal(result.status, 1)
    assert.match(result.stdout, /eslint\.config\.js/)
  })

  it('answers only for what it changed, not for what main changed meanwhile', () => {
    const root = workingCopy(ON_MAIN)
    git(root, 'switch', '--quiet', 'main')
    commit(root, { [LINT_CONFIG]: 'changed on main\n' })
    git(root, 'push', '--quiet', 'origin', 'main')
    git(root, 'switch', '--quiet', 'ticket/7-example')

    const result = pullRequest('Closes #7', [PAGE], root)

    assert.equal(result.status, 0, result.stdout)
  })
})

describe('a pull request that changes no protected path', () => {
  it('passes without a ticket', () => {
    const result = pullRequest('A change with no ticket', [PAGE])

    assert.equal(result.status, 0, result.stdout)
  })
})
