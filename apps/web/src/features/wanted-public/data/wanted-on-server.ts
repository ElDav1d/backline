import { cacheLife, cacheTag } from 'next/cache'
import { apiUrl } from '@/shared/api/api-url'
import type { components } from '@/shared/api/schema'
import { isClosedReason, type Found } from '../model/wanted-page'

type WantedPage = components['schemas']['WantedPageResponse']

// The tag of the saved page of a wanted. Publishing it, editing it or closing
// it regenerates it through this tag.
export function wantedPageTag(wanted: number): string {
  return `wanted-page-${String(wanted)}`
}

// What the API answers about a wanted to whoever has no session, saved on the
// web's server. It is generated while the API is awake: when the wanted is
// published, edited or closed, and in the background from then on. So the
// page is served without waiting for the API. The server talks to the API
// directly: only the browser goes through the web. `null` is a wanted that
// does not exist.
export async function readWantedOnServer(
  wanted: number,
): Promise<Found | null> {
  // The shared cache: the default one lives in the memory of each process of
  // the server, and where the web runs a process is shut down with no traffic.
  'use cache: remote'
  cacheTag(wantedPageTag(wanted))
  const response = await fetch(`${apiUrl()}/wanted/${String(wanted)}`)
  if (response.ok) {
    // Served at once while it is refreshed in the background: what is saved
    // stops being shown at its deadline, and a closure regenerates it.
    cacheLife({ stale: 300, revalidate: 900, expire: 60 * 60 * 24 * 365 })
    const { id, piece, specs, gig_date, venue, city, deadline } =
      (await response.json()) as WantedPage
    return {
      kind: 'open',
      wanted: { id, piece, specs, gig_date, venue, city, deadline },
    }
  }
  const { code } = (await response.json()) as { code?: unknown }
  // A wanted that no longer admits replies never admits them again.
  cacheLife('max')
  if (response.status === 403 && isClosedReason(code))
    return { kind: 'closed', reason: code }
  if (response.status === 404) return null
  throw new Error(`GET /wanted/${String(wanted)}: ${String(response.status)}`)
}
