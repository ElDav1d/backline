// @vitest-environment node

import { spawnSync } from 'node:child_process'
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, expect, it } from 'vitest'

// The steps of the web's check that measure the UI package and then check it.
const steps = (
  JSON.parse(
    readFileSync(join(import.meta.dirname, 'package.json'), 'utf8'),
  ) as {
    scripts: { check: string }
  }
).scripts.check
  .split('&&')
  .map((step) => step.trim())
const checking = steps.findIndex((step) =>
  step.startsWith('node check-ui-package.ts'),
)

const folders: string[] = []

afterEach(() => {
  for (const folder of folders.splice(0))
    rmSync(folder, { recursive: true, force: true })
})

interface Repository {
  // Each file of the web, from its folder, with what it holds.
  web: Record<string, string>
  // The code of the button, if it is not the default one.
  button?: string
}

// A repository with a UI package that exports a button with one story,
// and with the web given. Returns the web's folder.
function repositoryWith({ web, button }: Repository): string {
  const root = mkdtempSync(join(tmpdir(), 'check-ui-package-'))
  folders.push(root)
  const files: Record<string, string> = {
    'packages/ui/package.json': JSON.stringify({
      name: 'ui',
      exports: { './button': './src/button/Button.tsx' },
    }),
    'packages/ui/src/button/Button.tsx':
      button ??
      `export function Button(props: {
        label: string
        variant: 'primary' | 'secondary'
      }) {
        return props.label
      }`,
    'packages/ui/src/button/Button.stories.tsx': `
      const meta = { component: Button, args: { label: 'Guardar' } }
      export default meta
      export const PrimaryRest = { args: { variant: 'primary' } }`,
    ...Object.fromEntries(
      Object.entries(web).map(([file, code]) => [`apps/web/${file}`, code]),
    ),
  }
  for (const [file, code] of Object.entries(files)) {
    mkdirSync(dirname(join(root, file)), { recursive: true })
    writeFileSync(join(root, file), code)
  }
  return join(root, 'apps/web')
}

const IMPORTS_BUTTON = "import { Button } from 'ui/button'\n"

const COVERED = JSON.stringify({
  '/repo/packages/ui/src/button/Button.tsx': {
    path: '/repo/packages/ui/src/button/Button.tsx',
    branchMap: {},
    b: {},
    fnMap: { '0': { name: 'Button', loc: { start: { line: 1 } } } },
    f: { '0': 3 },
  },
})

const RENDERED_PRIMARY = JSON.stringify([
  { component: 'Button', props: { label: 'Enviar', variant: 'primary' } },
])

// The step as the check runs it, from the web's folder given.
function check(web: string) {
  const command = (steps[checking] ?? 'false').replace(
    'check-ui-package.ts',
    join(import.meta.dirname, 'check-ui-package.ts'),
  )
  return spawnSync(command, { cwd: web, encoding: 'utf8', shell: true })
}

it('checks the UI package right after the web tests measure it', () => {
  expect(steps[checking - 1]).toMatch(/^vitest run\b.*\s--coverage\b/)
})

it('accepts a UI package whose button two journeys import, every test runs and a screen renders like its story', () => {
  const web = repositoryWith({
    web: {
      'src/features/sign-in/identify/IdentifyEmailView.tsx': IMPORTS_BUTTON,
      'src/features/gig-sheet/gig-sheet/GigSheetView.tsx': IMPORTS_BUTTON,
      'coverage/coverage-final.json': COVERED,
      'coverage/ui-renders/one.json': RENDERED_PRIMARY,
    },
  })

  const checked = check(web)

  expect(checked.stderr).toBe('')
  expect(checked.status).toBe(0)
}, 60_000)

it('rejects a button that only one journey imports in its code, whatever its tests and stories import', () => {
  const web = repositoryWith({
    web: {
      'src/features/sign-in/identify/IdentifyEmailView.tsx': IMPORTS_BUTTON,
      'src/features/gig-sheet/__tests__/GigSheet.test.tsx': IMPORTS_BUTTON,
      'src/features/gig-sheet/gig-sheet/GigSheetView.stories.tsx':
        IMPORTS_BUTTON,
      'coverage/coverage-final.json': COVERED,
      'coverage/ui-renders/one.json': RENDERED_PRIMARY,
    },
  })

  const checked = check(web)

  expect(checked.stderr).toContain('  Button: sign-in\n')
  expect(checked.status).toBe(1)
}, 60_000)

it('rejects a component with the same name in the ui of two journeys', () => {
  const web = repositoryWith({
    web: {
      'src/features/sign-in/identify/IdentifyEmailView.tsx': IMPORTS_BUTTON,
      'src/features/gig-sheet/gig-sheet/GigSheetView.tsx': IMPORTS_BUTTON,
      'src/features/sign-in/ui/Datum.tsx':
        'export function Datum() {\n  return null\n}\n',
      'src/features/gig-sheet/ui/Datum.tsx':
        'export function Datum() {\n  return null\n}\n',
      'coverage/coverage-final.json': COVERED,
      'coverage/ui-renders/one.json': RENDERED_PRIMARY,
    },
  })

  const checked = check(web)

  expect(checked.stderr).toContain('  Datum: gig-sheet, sign-in.')
  expect(checked.status).toBe(1)
}, 60_000)

it('lets ButtonLink be in the ui of two journeys', () => {
  const web = repositoryWith({
    web: {
      'src/features/sign-in/identify/IdentifyEmailView.tsx': IMPORTS_BUTTON,
      'src/features/gig-sheet/gig-sheet/GigSheetView.tsx': IMPORTS_BUTTON,
      'src/features/sign-in/ui/ButtonLink.tsx':
        'export function ButtonLink() {\n  return null\n}\n',
      'src/features/gig-sheet/ui/ButtonLink.tsx':
        'export function ButtonLink() {\n  return null\n}\n',
      'coverage/coverage-final.json': COVERED,
      'coverage/ui-renders/one.json': RENDERED_PRIMARY,
    },
  })

  const checked = check(web)

  expect(checked.stderr).toBe('')
  expect(checked.status).toBe(0)
}, 60_000)

it('rejects the UI package when the web tests have not measured it', () => {
  const web = repositoryWith({
    web: {
      'src/features/sign-in/identify/IdentifyEmailView.tsx': IMPORTS_BUTTON,
      'src/features/gig-sheet/gig-sheet/GigSheetView.tsx': IMPORTS_BUTTON,
      'coverage/ui-renders/one.json': RENDERED_PRIMARY,
    },
  })

  const checked = check(web)

  expect(checked.stderr).toContain('Falta la cobertura del paquete')
  expect(checked.status).toBe(1)
}, 60_000)

it('rejects a story of the button that the web tests write down no render like', () => {
  const web = repositoryWith({
    web: {
      'src/features/sign-in/identify/IdentifyEmailView.tsx': IMPORTS_BUTTON,
      'src/features/gig-sheet/gig-sheet/GigSheetView.tsx': IMPORTS_BUTTON,
      'coverage/coverage-final.json': COVERED,
      'coverage/ui-renders/one.json': JSON.stringify([
        {
          component: 'Button',
          props: { label: 'Volver', variant: 'secondary' },
        },
      ]),
    },
  })

  const checked = check(web)

  expect(checked.stderr).toContain('  Button: PrimaryRest, con ')
  expect(checked.status).toBe(1)
}, 60_000)

it('rejects a button that accepts className, and says where the rule is', () => {
  const web = repositoryWith({
    web: {
      'src/features/sign-in/identify/IdentifyEmailView.tsx': IMPORTS_BUTTON,
      'src/features/gig-sheet/gig-sheet/GigSheetView.tsx': IMPORTS_BUTTON,
      'coverage/coverage-final.json': COVERED,
      'coverage/ui-renders/one.json': RENDERED_PRIMARY,
    },
    button: `export function Button(props: {
        label: string
        variant: 'primary' | 'secondary'
        className?: string
      }) {
        return props.label
      }`,
  })

  const checked = check(web)

  expect(checked.stderr).toContain(
    'aceptan `className` o `style` (docs/agents/web/styles.md, «Los estilos»)',
  )
  expect(checked.stderr).toContain('  Button: className\n')
  expect(checked.status).toBe(1)
}, 60_000)
