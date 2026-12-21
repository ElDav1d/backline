'use client'

import { useParams, useRouter, useSearchParams } from 'next/navigation'
import { useRef, useState } from 'react'
import { useFocusOnMount, useFocusWhen } from '@/shared/focus/useFocusWhen'
import { texts } from '@/shared/texts/es'
import { useCoverPiece, useGigSheet, useReplies } from './data/gig-sheet'
import { whoOf } from './model/piece-form'
import { CoverPieceView } from './views/CoverPieceView'

// Confirms that a piece that is asked for is covered, which closes its wanted:
// who provides it comes in the address, from the screen of the piece.
export function CoverPieceScreen() {
  const { link, piece } = useParams<{ link: string; piece: string }>()
  const router = useRouter()
  const searchParams = useSearchParams()
  const read = useGigSheet(link)
  const cover = useCoverPiece(link, Number(piece))
  const [failures, setFailures] = useState(0)
  const [failed, setFailed] = useState(false)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const failedRef = useRef<HTMLDivElement>(null)
  useFocusOnMount(titleRef)
  useFocusWhen(failedRef, failures)

  const t = texts.gigSheet.cover
  const sheet = read.data
  const asked = sheet?.pieces.find(({ id }) => String(id) === piece)
  const who = whoOf(searchParams.get('quien') ?? '')
  const replies = useReplies(link, asked?.wanted?.id ?? null)
  const back = `/hojas/${link}/piezas/${piece}`

  const provider =
    who.kind === 'venue'
      ? t.providedByVenue
      : who.kind === 'band'
        ? t.providedBy(
            sheet?.bands.find((band) => band.id === who.band)?.name ?? '',
          )
        : null
  const count = replies.data ?? 0

  async function close() {
    if (cover.isPending) return
    setFailed(false)
    const outcome = await cover.mutateAsync(who)
    if (outcome.kind === 'covered') {
      router.push(`/hojas/${link}`)
      return
    }
    setFailed(true)
    setFailures((turn) => turn + 1)
  }

  return (
    <CoverPieceView
      provider={provider}
      replies={
        count === 0 ? null : count === 1 ? t.repliedOne : t.repliedMany(count)
      }
      back={{
        href: back,
        name: asked?.name ?? texts.gigSheet.open.title,
        onGo: () => {
          router.push(back)
        },
      }}
      unavailable={
        read.isError ||
        replies.isError ||
        (sheet !== undefined && asked === undefined)
          ? 'failed'
          : asked === undefined || replies.isLoading
            ? 'loading'
            : null
      }
      waiting={cover.isPending}
      failed={failed}
      onClose={() => void close()}
      titleRef={titleRef}
      failedRef={failedRef}
    />
  )
}
