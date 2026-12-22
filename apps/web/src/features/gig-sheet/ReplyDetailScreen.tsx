'use client'

import { useParams, useRouter, useSearchParams } from 'next/navigation'
import { useRef } from 'react'
import { useFocusOnMount } from '@/shared/focus/useFocusWhen'
import { texts } from '@/shared/texts/es'
import { useGigSheet, useReplies } from './data/gig-sheet'
import { replyShown } from './model/wanted-shown'
import { ReplyDetailView } from './views/ReplyDetailView'

// A reply to a wanted, read by whoever organizes: its piece, its price,
// whether somebody of the lineup knows who replied, and where its choice
// stands.
export function ReplyDetailScreen() {
  const { link, wanted, reply } = useParams<{
    link: string
    wanted: string
    reply: string
  }>()
  const router = useRouter()
  const searchParams = useSearchParams()
  const read = useGigSheet(link)
  const replies = useReplies(link, Number(wanted))
  const titleRef = useRef<HTMLHeadingElement>(null)
  useFocusOnMount(titleRef)

  const sheet = read.data
  const found = replies.data
  const shownOf = () => {
    if (sheet === undefined || found === undefined) return null
    return replyShown(sheet, Number(wanted), Number(reply), found)
  }
  const shown = shownOf()

  const unavailableOf = () => {
    if (shown !== null) return null
    if (read.isError || replies.isError) return 'failed'
    // Both were read and the wanted has no such reply.
    if (sheet !== undefined && found !== undefined) return 'failed'
    return 'loading'
  }

  // Back from withdrawing the choice, the reply says so.
  const withdrawn =
    searchParams.get('eleccion') === 'retirada' && shown?.standing === 'open'

  return (
    <ReplyDetailView
      title={shown?.title ?? texts.gigSheet.open.title}
      back={
        shown?.back ?? {
          href: `/hojas/${link}/se-busca/${wanted}`,
          name: texts.gigSheet.open.title,
        }
      }
      reply={shown}
      unavailable={unavailableOf()}
      withdrawn={withdrawn}
      onTryAgain={() => {
        void read.refetch()
        void replies.refetch()
      }}
      onGo={(href) => {
        router.push(href)
      }}
      titleRef={titleRef}
    />
  )
}
