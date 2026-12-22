'use client'

import { useParams, useRouter, useSearchParams } from 'next/navigation'
import { useRef, useState } from 'react'
import { useFocusOnMount, useFocusWhen } from '@/shared/focus/useFocusWhen'
import { texts } from '@/shared/texts/es'
import {
  useChooseReply,
  useGigSheet,
  useReplies,
  useSessionEmail,
} from './data/gig-sheet'
import { replyShown } from './model/wanted-shown'
import { ReplyDetailView } from './views/ReplyDetailView'

// A reply to a wanted, read by whoever organizes, who chooses it here: its
// piece, its price and whether somebody of the lineup knows who replied.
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
  const session = useSessionEmail()
  const choose = useChooseReply(link, Number(wanted))
  const [failures, setFailures] = useState(0)
  const [chooseFailed, setChooseFailed] = useState(false)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const failedRef = useRef<HTMLDivElement>(null)
  useFocusOnMount(titleRef)
  useFocusWhen(failedRef, failures)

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

  // Back from withdrawing the choice, the reply says so until it is chosen.
  const withdrawn =
    searchParams.get('eleccion') === 'retirada' && shown?.standing === 'open'

  async function chooseIt() {
    if (choose.isPending) return
    setChooseFailed(false)
    const outcome = await choose.mutateAsync(Number(reply))
    if (outcome.kind === 'done') {
      router.replace(`/hojas/${link}/se-busca/${wanted}/respuestas/${reply}`)
      return
    }
    setChooseFailed(true)
    setFailures((turn) => turn + 1)
  }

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
      email={session.data ?? ''}
      withdrawn={withdrawn}
      waiting={choose.isPending}
      chooseFailed={chooseFailed}
      onChoose={() => void chooseIt()}
      onTryAgain={() => {
        void read.refetch()
        void replies.refetch()
      }}
      onGo={(href) => {
        router.push(href)
      }}
      titleRef={titleRef}
      failedRef={failedRef}
    />
  )
}
