// Labels the pull request that changes the stored contract of the API, so
// that whoever reviews it sees so before reading the files. The workflow runs
// main's copy of this script.
//
// Usage, from the root of a clone that has the commit:
//   node contract-label.ts <number of the pull request> <last commit of the pull request>

import { changedIn } from '../../.claude/hooks/lib/git.ts'
import { gh } from './lib/github.ts'

const CONTRACT = 'apps/api/openapi.json'
const LABEL = 'contract-changed'

const [pullRequest, head = 'HEAD'] = process.argv.slice(2)

if (changedIn(process.cwd(), head).includes(CONTRACT)) {
  // By REST, which creates the label the first time.
  const labelled = gh(
    'api',
    '--method',
    'POST',
    `repos/{owner}/{repo}/issues/${pullRequest}/labels`,
    '-f',
    `labels[]=${LABEL}`,
  )
  if (labelled === null) {
    console.log(`::error::No se ha podido poner la etiqueta \`${LABEL}\` a la PR.`)
    process.exitCode = 1
  }
}
