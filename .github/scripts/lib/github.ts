import { spawnSync } from 'node:child_process'

// The number of the ticket a pull request links in its description, with
// `Closes #<number>` or `Part of #<number>`.
export function linkedTicket(description: string): string | null {
  return description.match(/\b(?:Closes|Part of) #(\d+)/i)?.[1] ?? null
}

// What a gh command answers, or null when gh fails.
export function gh(...args: string[]): string | null {
  const result = spawnSync('gh', args, {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'inherit'],
  })
  return result.status === 0 ? result.stdout.replace(/\n$/, '') : null
}
