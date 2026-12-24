// The parts of the repository and the paths whose change makes the check of
// each one run, `pnpm check:<name>`. The hook that runs when an agent finishes
// and the CI read the same table.

export interface Part {
  name: string
  // A path that ends in `/` is a folder and covers everything under it.
  paths: string[]
}

// What every part is checked with: the CI itself, the pinned versions and the
// dependencies.
const SHARED = [
  '.github/',
  '.nvmrc',
  'package.json',
  'pnpm-lock.yaml',
  'pnpm-workspace.yaml',
]
const FORMAT = ['.prettierrc.json', '.prettierignore']
const GLOSSARY = 'GLOSSARY.md'

export const PARTS: Part[] = [
  // The web uses the UI package, so a change there can break it. Its types
  // are generated from the API contract, and its check fails if they are out
  // of date. Its lint reads the names that the glossary forbids.
  {
    name: 'web',
    paths: [
      'apps/web/',
      'packages/ui/',
      'apps/api/openapi.json',
      GLOSSARY,
      ...FORMAT,
      ...SHARED,
    ],
  },
  // Its tokens and the states of its stories are checked against the photo.
  // Its lint names things with the web's vocabulary rule, which reads the
  // glossary.
  {
    name: 'ui',
    paths: [
      'packages/ui/',
      'contract-photo/',
      GLOSSARY,
      'apps/web/eslint.rules.ts',
      ...FORMAT,
      ...SHARED,
    ],
  },
  // The specifications are tables that the API's tests read, and its check
  // reads the names that the glossary forbids. render.yaml says how it is
  // deployed, and lives at the root.
  {
    name: 'api',
    paths: ['apps/api/', 'specs/', 'render.yaml', GLOSSARY, ...SHARED],
  },
  // Its check also reads the documents, for what they leave to close before
  // someone else uses the product.
  {
    name: 'guards',
    paths: [
      'docs/',
      '.claude/hooks/',
      'scripts/agents/',
      '.claude/settings.json',
      '.githooks/',
      'tsconfig.json',
      ...SHARED,
    ],
  },
  // The tests of the deployed system. Those of e2e/tests/ run after each
  // deploy: in a pull request, only their format and their types are checked.
  // The demo script, e2e/demo/, runs in the CI of each pull request that
  // touches the web, the UI package, the API or this part (.github/scripts/
  // parts.ts decides it).
  { name: 'e2e', paths: ['e2e/', ...FORMAT, ...SHARED] },
]

export function touchedParts(files: string[]): Part[] {
  return PARTS.filter(({ paths }) =>
    files.some((file) =>
      paths.some((path) =>
        path.endsWith('/') ? file.startsWith(path) : file === path,
      ),
    ),
  )
}
