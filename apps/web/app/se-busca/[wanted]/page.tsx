import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import {
  WantedPublicScreen,
  cardOf,
  pageOf,
  readWantedOnServer,
  titleOf,
  wantedIdOf,
  wantedPageAddress,
} from '@/features/wanted-public/public'
import { texts } from '@/shared/texts/es'

// The page waits for its wanted before anything is sent: it reads it from what
// is saved on the web's server, and a search engine or a chat that asks for
// the card gets the whole page at once.
export const instant = false

interface WantedPublicPageProps {
  params: Promise<{ wanted: string }>
}

// The wanted of the address, from what is saved on the web's server. An
// address that is no wanted is not found.
async function foundOf(params: WantedPublicPageProps['params']) {
  const { wanted } = await params
  const id = wantedIdOf(wanted)
  if (id === null) notFound()
  const found = await readWantedOnServer(id)
  if (found === null) notFound()
  // What is saved is compared with the clock of each request: a page saved
  // while the wanted admitted replies is not shown past its deadline.
  return { id, found, now: new Date() }
}

export async function generateMetadata({
  params,
}: WantedPublicPageProps): Promise<Metadata> {
  const { id, found, now } = await foundOf(params)
  const title = titleOf(found, now)
  const card = cardOf(found, now)
  // A wanted that no longer admits replies is not left in the search engines.
  if (title === null || card === null)
    return { robots: { index: false, follow: false } }
  // Next writes the whole address of the card with the domain of the web.
  const image = {
    url: `/se-busca/${String(id)}/tarjeta`,
    width: 1200,
    height: 630,
    alt: card.alt,
  }
  return {
    title,
    description: texts.wantedPublic.whatToDo,
    openGraph: {
      title,
      type: 'website',
      url: wantedPageAddress(id),
      images: [image],
    },
    twitter: { card: 'summary_large_image', title, images: [image] },
  }
}

export default async function WantedPublicPage({
  params,
}: WantedPublicPageProps) {
  const { found, now } = await foundOf(params)
  // Worked out here, so that a wanted past its deadline is not sent in the
  // page at all.
  return <WantedPublicScreen page={pageOf(found, now)} />
}
