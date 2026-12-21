import { revalidateTag } from 'next/cache'
import {
  generateWantedPage,
  wantedPageTag,
} from '@/features/wanted-public/public'

// Generates the page of a wanted again, right after it was published, edited
// or closed, while the API is awake. What was saved is not served any more:
// it may show a wanted that no longer admits replies. Then the page is asked
// for, so that it is saved again before anyone else asks.
export async function POST(
  incoming: Request,
  { params }: { params: Promise<{ wanted: string }> },
) {
  const { wanted } = await params
  if (!/^[1-9]\d*$/.test(wanted)) return new Response(null, { status: 404 })
  const id = Number(wanted)
  revalidateTag(wantedPageTag(id), { expire: 0 })
  const generated = await generateWantedPage(id, incoming.url)
  return new Response(null, { status: generated ? 204 : 502 })
}
