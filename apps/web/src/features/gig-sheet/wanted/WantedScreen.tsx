'use client'

import { useParams, useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { useFocusOnMount, useFocusWhen } from '@/shared/focus/useFocusWhen'
import { useGigSheet, useReplies } from '../data/gig-sheet'
import { pieceNameOf } from '../model/pieces'
import { sheetBackNameOf } from '../model/sheet-read'
import { wantedShown } from '../model/wanted-shown'
import { WantedView } from './WantedView'

// The wanted of a piece, read by whoever organizes: until when it admits
// replies, its plan B, how to share it and what was replied.
export function WantedScreen() {
  const { link, wanted } = useParams<{ link: string; wanted: string }>()
  const router = useRouter()
  const searchParams = useSearchParams()
  const read = useGigSheet(link)
  const replies = useReplies(link, Number(wanted))
  const [copied, setCopied] = useState(false)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const failedRef = useRef<HTMLDivElement>(null)
  // Closing it failed in the screen that confirms it, and sent here.
  const [closeFailed] = useState(() => searchParams.get('cierre') === 'fallido')
  // Once it is said, the address forgets it: reloading or coming back does not
  // say it again.
  useEffect(() => {
    if (closeFailed) router.replace(`/hojas/${link}/se-busca/${wanted}`)
  }, [closeFailed, router, link, wanted])
  useFocusOnMount(titleRef)
  useFocusWhen(failedRef, closeFailed ? 1 : 0)

  const sheet = read.data
  const found = replies.data
  const shownOf = () => {
    if (sheet === undefined || found === undefined) return null
    return wantedShown(sheet, Number(wanted), found)
  }
  const shown = shownOf()
  const piece = sheet?.pieces.find(
    ({ wanted: asked }) => String(asked?.id) === wanted,
  )

  const unavailableOf = () => {
    if (shown !== null) return null
    if (read.isError || replies.isError) return 'failed'
    // Both were read and the sheet has no such wanted.
    if (sheet !== undefined && found !== undefined) return 'failed'
    return 'loading'
  }

  async function share() {
    if (shown === null) return
    const url = `${window.location.origin}${shown.publicPath}`
    // Not every device offers a way to share.
    const device: Partial<Navigator> = navigator
    // On a computer the link is copied even if the browser has a share menu:
    // whoever is there wants to paste it.
    const onComputer = () =>
      window.matchMedia('(hover: hover) and (pointer: fine)').matches
    if (device.share !== undefined && !onComputer()) {
      // Whoever cancels it has nothing more to see.
      await device.share({ url }).catch(() => undefined)
      return
    }
    // Copied or not, the screen says only what happened.
    const done = await navigator.clipboard.writeText(url).then(
      () => true,
      () => false,
    )
    setCopied(done)
  }

  return (
    <WantedView
      title={pieceNameOf(piece)}
      back={{
        href: `/hojas/${link}`,
        name: sheetBackNameOf(sheet),
      }}
      wanted={shown}
      unavailable={unavailableOf()}
      closeFailed={closeFailed}
      copied={copied}
      onShare={() => void share()}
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
