// The parts a pull request touches, for the CI to run the check of each one
// and of no other, and whether it touches the permissions, for the CI to run
// their mutants, and whether it touches a story, for the CI to take its
// captures. It writes them as outputs of its step.
//
// Usage, from the root of a clone of the pull request:
//   node parts.ts

import { changedIn } from '../../.claude/hooks/lib/git.ts'
import { touchedParts } from '../../.claude/hooks/lib/parts.ts'
import { isStory } from './lib/story-captures.ts'

// The code of the API and its tests, since a route test kills mutants of the
// permissions too, the matrix the tests read, and what judges the mutants.
const PERMISSIONS = [
  'apps/api/app/',
  'apps/api/tests/',
  'specs/permissions.csv',
  'apps/api/tools/mutants.py',
  'apps/api/accepted_mutants.toml',
]

// A path that ends in `/` is a folder and covers everything under it.
function touchesPermissions(file: string): boolean {
  return PERMISSIONS.some((path) => (path.endsWith('/') ? file.startsWith(path) : file === path))
}

const changed = changedIn(process.cwd(), 'HEAD')
const touched = touchedParts(changed)
console.log(`parts=${JSON.stringify(touched.map(({ name }) => name))}`)
console.log(`permissions=${changed.some(touchesPermissions)}`)
console.log(`stories=${changed.some(isStory)}`)
