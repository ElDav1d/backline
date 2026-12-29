import { cacheLife, cacheTag } from 'next/cache'
import { apiUrl } from '@/shared/api/api-url'
import type { components } from '@/shared/api/schema'
import type { FoundBoard } from '../model/board-page'

// The tag of every saved board. A wanted that is published, edited or closed
// expires them all through it: the web does not know in which one it is.
export const BOARDS_TAG = 'boards'

// What the API answers about the board of a city, which is the same for
// everybody, saved on the web's server like the page of a wanted. `null` is an
// address that names no city: with no letter or digit, or longer than a city
// may be.
export async function readBoardOnServer(
  city: string,
): Promise<FoundBoard | null> {
  // The shared cache, as in `readWantedOnServer`.
  'use cache: remote'
  cacheTag(BOARDS_TAG)
  const response = await fetch(`${apiUrl()}/board/${encodeURIComponent(city)}`)
  if (response.ok) {
    // Served at once while it is refreshed in the background: what is saved
    // stops being shown at its deadline, and a closure expires it.
    cacheLife({ stale: 300, revalidate: 900, expire: 60 * 60 * 24 * 365 })
    const board =
      (await response.json()) as components['schemas']['BoardResponse']
    return {
      key: board.key,
      city: board.city,
      wanted: board.wanted.map(({ id, piece, gig_date, venue, deadline }) => ({
        id,
        piece,
        gig_date,
        venue,
        deadline,
      })),
    }
  }
  cacheLife('max')
  if (response.status === 404 || response.status === 422) return null
  throw new Error(`GET /board: ${String(response.status)}`)
}
