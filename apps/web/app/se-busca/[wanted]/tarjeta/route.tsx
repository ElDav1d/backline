import { connection } from 'next/server'
import { wantedCardImage, wantedIdOf } from '@/features/wanted-public/public'

// The card that is seen when the link of the page is shared.
export async function GET(
  _: Request,
  { params }: { params: Promise<{ wanted: string }> },
) {
  const { wanted } = await params
  const id = wantedIdOf(wanted)
  if (id === null) return new Response(null, { status: 404 })
  await connection()
  const image = await wantedCardImage(id, new Date())
  return image ?? new Response(null, { status: 404 })
}
