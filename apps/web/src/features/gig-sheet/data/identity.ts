import { DECLARED_IDENTITY_KEY_PREFIX } from '@/shared/data-cache/data-cache-key'
import type { Identity } from '../model/identity'

// Who the person said they were in the gig sheet of `link`, kept on the
// device: nobody identifies themselves, so this is all that is known of them.
function key(link: string): string {
  return `${DECLARED_IDENTITY_KEY_PREFIX}${link}`
}

export function rememberIdentity(link: string, identity: Identity): void {
  localStorage.setItem(key(link), JSON.stringify(identity))
}

export function recallIdentity(link: string): Identity | null {
  const saved = localStorage.getItem(key(link))
  if (saved === null) return null
  try {
    return JSON.parse(saved) as Identity
  } catch {
    return null
  }
}
