import { connection } from 'next/server'
import { wantedCardImage } from '@/features/wanted-public/public'

// The card that is seen when the link of the page is shared.
export async function GET(
  _: Request,
  { params }: { params: Promise<{ wanted: string }> },
) {
  const { wanted } = await params
  if (!/^[1-9]\d*$/.test(wanted)) return new Response(null, { status: 404 })
  await connection()
  const image = await wantedCardImage(Number(wanted), new Date())
  return image ?? new Response(null, { status: 404 })
}
