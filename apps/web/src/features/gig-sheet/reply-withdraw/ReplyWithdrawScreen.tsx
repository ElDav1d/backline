'use client'

import { useParams, useRouter } from 'next/navigation'
import { useRef, useState } from 'react'
import { useFocusOnMount, useFocusWhen } from '@/shared/focus/useFocusWhen'
import { useGigSheet, useReplies, useWithdrawChoice } from '../data/gig-sheet'
import {
  replyShown,
  replyTitleOf,
  replyUnavailableOf,
} from '../model/wanted-shown'
import { ReplyWithdrawView } from './ReplyWithdrawView'

// Confirms that whoever organizes withdraws the choice of a reply. Once it is
// withdrawn, it goes back to the reply, which says so.
export function ReplyWithdrawScreen() {
  const { link, wanted, reply } = useParams<{
    link: string
    wanted: string
    reply: string
  }>()
  const router = useRouter()
  const read = useGigSheet(link)
  const replies = useReplies(link, Number(wanted))
  const withdraw = useWithdrawChoice(link, Number(wanted))
  const [failures, setFailures] = useState(0)
  const [failed, setFailed] = useState(false)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const failedRef = useRef<HTMLDivElement>(null)
  useFocusOnMount(titleRef)
  useFocusWhen(failedRef, failures)

  const ofReply = `/hojas/${link}/se-busca/${wanted}/respuestas/${reply}`
  const shownOf = () => {
    if (read.data === undefined || replies.data === undefined) return null
    return replyShown(read.data, Number(wanted), Number(reply), replies.data)
  }
  const shown = shownOf()

  async function withdrawIt() {
    if (withdraw.isPending) return
    setFailed(false)
    const outcome = await withdraw.mutateAsync()
    if (outcome.kind === 'done') {
      router.push(`${ofReply}?eleccion=retirada`)
      return
    }
    setFailed(true)
    setFailures((turn) => turn + 1)
  }

  return (
    <ReplyWithdrawView
      back={{
        href: ofReply,
        name: replyTitleOf(shown),
        onGo: () => {
          router.push(ofReply)
        },
      }}
      reply={shown}
      unavailable={replyUnavailableOf(shown, {
        sheet: read.data,
        replies: replies.data,
        sheetFailed: read.isError,
        repliesFailed: replies.isError,
      })}
      onTryAgain={() => {
        void read.refetch()
        void replies.refetch()
      }}
      waiting={withdraw.isPending}
      failed={failed}
      onWithdraw={() => void withdrawIt()}
      titleRef={titleRef}
      failedRef={failedRef}
    />
  )
}
