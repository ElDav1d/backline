import type { Metadata } from 'next'
import { notFound, permanentRedirect } from 'next/navigation'
import { connection } from 'next/server'
import {
  BoardScreen,
  boardAddress,
  boardOf,
  readBoardOnServer,
} from '@/features/wanted-public/public'
import { texts } from '@/shared/texts/es'

// The page waits for its board, like the one of a wanted. Whoever only reads
// HTML, such as a chat that shows the link, gets a redirect or a 404 with its
// status; a browser has already been sent the start of the page, and the page
// itself takes it there.
export const instant = false

interface BoardPageProps {
  params: Promise<{ city: string }>
}

// The board of the address, from what is saved on the web's server. An address
// that names no city is not found, and one that writes it in another way leads
// to the only one its board has. The API says which one it is.
async function foundOf(params: BoardPageProps['params']) {
  // Worked out in each request, and never saved: what is saved is compared with
  // the clock, so a wanted is not shown past its deadline.
  await connection()
  const { city } = await params
  // Next gives it as it goes in the address: «Val%C3%A8ncia».
  const written = decodeURIComponent(city)
  const found = await readBoardOnServer(written)
  if (found === null) notFound()
  if (found.key !== written) permanentRedirect(boardAddress(found.key))
  return boardOf(found, new Date())
}

export async function generateMetadata({
  params,
}: BoardPageProps): Promise<Metadata> {
  const board = await foundOf(params)
  // With nothing wanted, or for a city that does not exist, it is not left in
  // the search engines.
  if (board === null)
    return {
      title: texts.board.emptyTab,
      robots: { index: false, follow: false },
    }
  return {
    title: texts.board.tab(board.city),
    description: texts.board.whatToDo,
  }
}

export default async function BoardPage({ params }: BoardPageProps) {
  // Worked out here, so that a wanted past its deadline is not sent in the
  // page at all.
  return <BoardScreen board={await foundOf(params)} />
}
