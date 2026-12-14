// The parts a pull request touches, for the CI to run the check of each one
// and of no other, and whether it touches the permissions, for the CI to run
// their mutants. It writes both as outputs of its step.
//
// Usage, from the root of a clone of the pull request:
//   node parts.ts

import { changedIn } from '../../.claude/hooks/lib/git.ts'
import { touchedParts } from '../../.claude/hooks/lib/parts.ts'

// The permissions module, its tests, the matrix they read, and what judges
// their mutants.
const PERMISSIONS = [
  'apps/api/app/domain/permissions.py',
  'apps/api/tests/domain/test_permissions.py',
  'apps/api/tests/specs/test_permissions.py',
  'specs/permissions.csv',
  'apps/api/tools/mutants.py',
  'apps/api/accepted_mutants.toml',
]

const changed = changedIn(process.cwd(), 'HEAD')
const touched = touchedParts(changed)
console.log(`parts=${JSON.stringify(touched.map(({ name }) => name))}`)
console.log(`permissions=${changed.some((file) => PERMISSIONS.includes(file))}`)
