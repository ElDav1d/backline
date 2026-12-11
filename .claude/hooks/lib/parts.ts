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

export const PARTS: Part[] = [
  // The web uses the UI package, so a change there can break it.
  { name: 'web', paths: ['apps/web/', 'packages/ui/', ...FORMAT, ...SHARED] },
  // Its tokens and the states of its stories are checked against the photo.
  {
    name: 'ui',
    paths: ['packages/ui/', 'contract-photo/', ...FORMAT, ...SHARED],
  },
  { name: 'api', paths: ['apps/api/', ...SHARED] },
  {
    name: 'guards',
    paths: [
      '.claude/hooks/',
      'scripts/agents/',
      '.claude/settings.json',
      '.githooks/',
      'tsconfig.json',
      ...SHARED,
    ],
  },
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
