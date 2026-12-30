// What the chain of phases reads and writes in GitHub. It runs for hours
// without anyone looking, so a call that fails is tried again.

import { BOARD } from '../../../.claude/hooks/lib/board.ts'
import { verified } from './phases.ts'
import { config, run } from './session.ts'
import { sleep } from './sleep.ts'

const TRIES = 3

export function gh(cwd: string, ...args: string[]): string {
  for (let attempt = 1; ; attempt++) {
    const result = run('gh', args, cwd)
    if (result.ok) return result.stdout
    if (attempt === TRIES)
      throw new Error(
        `\`gh ${args.slice(0, 2).join(' ')}\` falla:\n${result.output}`,
      )
    sleep(config().pollSeconds * 1000)
  }
}

export interface PullRequest {
  number: number
  state: string
  body: string
  // Its last commit.
  headRefOid: string
}

// The PR of a branch of this repository: the open one, or else the last. A
// fork may have a branch with the same name.
export function pullRequestOf(cwd: string, branch: string): PullRequest | null {
  const all = JSON.parse(
    gh(
      cwd,
      'pr',
      'list',
      '--head',
      branch,
      '--state',
      'all',
      '--json',
      'number,state,body,headRefOid,isCrossRepository',
    ),
  ) as (PullRequest & { isCrossRepository: boolean })[]
  const ours = all.filter((pr) => !pr.isCrossRepository)
  return ours.find((pr) => pr.state === 'OPEN') ?? ours[0] ?? null
}

export interface VerificationComment {
  id: number
  url: string
  commit: string
  mustFix: number
}

// The verifications of a PR, in order. Only those of David's account count:
// anyone can comment on a public repository.
export function verificationsOf(
  cwd: string,
  pr: number,
): VerificationComment[] {
  const comments = JSON.parse(
    gh(
      cwd,
      'api',
      `repos/${BOARD.owner}/${BOARD.repository}/issues/${pr}/comments?per_page=100`,
    ),
  ) as {
    id: number
    html_url: string
    body: string
    user: { login: string } | null
  }[]
  return comments.flatMap(({ id, html_url, body, user }) => {
    const found = user?.login === BOARD.owner ? verified(body) : null
    return found ? [{ id, url: html_url, ...found }] : []
  })
}
