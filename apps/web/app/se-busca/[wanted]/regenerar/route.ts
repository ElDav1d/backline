import { revalidateTag } from 'next/cache'
import { after } from 'next/server'
import {
  boardTag,
  generateWantedPage,
  readBoardOnServer,
  wantedIdOf,
  wantedPageTag,
} from '@/features/wanted-public/public'

// Expires what was saved of the board of a city, and only of that one, and
// saves it again while the API is awake. What expires here reaches the cache
// when the answer ends: read before, the board would be saved and expired with
// the rest. Says whether it could be done.
async function regenerateBoard(city: string): Promise<boolean> {
  try {
    const board = await readBoardOnServer(city)
    // A city with no letter or digit has no board.
    if (board === null) return true
    const { key } = board
    revalidateTag(boardTag(key), { expire: 0 })
    after(() => readBoardOnServer(key))
    return true
  } catch {
    return false
  }
}

// Generates the page of a wanted again, right after it was published, edited
// or closed, while the API is awake. What was saved is not served any more:
// it may show a wanted that no longer admits replies. Then the page is asked
// for, so that it is saved again before anyone else asks. The board of its city,
// which whoever calls says, is generated again too.
export async function POST(
  incoming: Request,
  { params }: { params: Promise<{ wanted: string }> },
) {
  const { wanted } = await params
  const id = wantedIdOf(wanted)
  if (id === null) return new Response(null, { status: 404 })
  revalidateTag(wantedPageTag(id), { expire: 0 })
  const generated = await generateWantedPage(id, incoming.url)
  const city = new URL(incoming.url).searchParams.get('ciudad')
  const withBoard = city === null || (await regenerateBoard(city))
  if (!generated || !withBoard) return new Response(null, { status: 502 })
  return new Response(null, { status: 204 })
}
