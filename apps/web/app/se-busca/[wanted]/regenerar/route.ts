import { revalidateTag } from 'next/cache'
import {
  BOARDS_TAG,
  generateWantedPage,
  wantedIdOf,
  wantedPageTag,
} from '@/features/wanted-public/public'

// Generates the page of a wanted again, right after it was published, edited
// or closed, while the API is awake. What was saved is not served any more:
// it may show a wanted that no longer admits replies. Then the page is asked
// for, so that it is saved again before anyone else asks. The boards are not
// asked for: the next one to open each of them does it.
export async function POST(
  incoming: Request,
  { params }: { params: Promise<{ wanted: string }> },
) {
  const { wanted } = await params
  const id = wantedIdOf(wanted)
  if (id === null) return new Response(null, { status: 404 })
  revalidateTag(wantedPageTag(id), { expire: 0 })
  revalidateTag(BOARDS_TAG, { expire: 0 })
  const generated = await generateWantedPage(id, incoming.url)
  return new Response(null, { status: generated ? 204 : 502 })
}
