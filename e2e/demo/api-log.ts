import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { expect } from '@playwright/test'

// Where the API writes its log. With MAIL_TO_LOG=true it writes there the body
// of each email instead of sending it.
export const API_LOG = fileURLToPath(
  new URL('../test-results/api.log', import.meta.url),
)

// What the last email that matches says: the first group of the pattern. The
// log does not say who each email is for, so it is read right after the action
// that sends it.
export async function lastInTheEmails(pattern: RegExp): Promise<string> {
  let found: string | undefined
  await expect(async () => {
    const log = await readFile(API_LOG, 'utf8')
    found = [...log.matchAll(new RegExp(pattern, 'g'))].at(-1)?.[1]
    expect(found, `no email with ${String(pattern)}`).toBeDefined()
  }).toPass({ timeout: 10_000 })
  return found ?? ''
}
