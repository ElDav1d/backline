import { connection } from 'next/server'
import { pageOf, readWantedOnServer } from '@/features/wanted-public/public'

// Whether a wanted admits replies, for whoever asks without opening its page.
export async function GET(
  _: Request,
  { params }: { params: Promise<{ wanted: string }> },
) {
  const { wanted } = await params
  if (!/^[1-9]\d*$/.test(wanted)) return new Response(null, { status: 404 })
  await connection()
  const found = await readWantedOnServer(Number(wanted))
  if (found === null) return new Response(null, { status: 404 })
  const { open } = pageOf(found, new Date())
  return Response.json({ admits_replies: open !== null })
}
