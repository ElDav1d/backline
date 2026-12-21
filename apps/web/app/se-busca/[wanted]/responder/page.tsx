import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'
import { ReplyScreen } from '@/features/reply'
import { readWantedOnServer } from '@/features/wanted-public/public'

// Nobody with a session is needed to reply, and the screen is nobody's but
// whoever writes in it: it is not left in the search engines.
export const metadata: Metadata = {
  robots: { index: false, follow: false },
}

// As the public page of the wanted, it waits for its wanted before anything is
// sent.
export const instant = false

interface ReplyPageProps {
  params: Promise<{ wanted: string }>
}

export default async function ReplyPage({ params }: ReplyPageProps) {
  const { wanted } = await params
  const id = Number(wanted)
  if (!/^[1-9]\d*$/.test(wanted) || !Number.isSafeInteger(id)) notFound()
  const found = await readWantedOnServer(id)
  if (found === null) notFound()
  // One that no longer admits replies says why on its own public page, which
  // is also where it is told to the person.
  if (
    found.kind === 'closed' ||
    new Date().getTime() >= new Date(found.wanted.deadline).getTime()
  )
    redirect(`/se-busca/${wanted}`)
  return <ReplyScreen wanted={found.wanted} />
}
