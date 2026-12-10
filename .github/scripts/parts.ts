// The parts a pull request touches, for the CI to run the check of each one
// and of no other. It writes them as an output of its step.
//
// Usage, from the root of a clone of the pull request:
//   node parts.ts

import { changedIn } from '../../.claude/hooks/lib/git.ts'
import { touchedParts } from '../../.claude/hooks/lib/parts.ts'

const touched = touchedParts(changedIn(process.cwd(), 'HEAD'))
console.log(`parts=${JSON.stringify(touched.map(({ name }) => name))}`)
