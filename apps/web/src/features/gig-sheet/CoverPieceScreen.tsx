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

  const provider = (): string | null => {
    if (who.kind === 'venue') return t.providedByVenue
    if (who.kind === 'band') {
      const name = sheet?.bands.find((band) => band.id === who.band)?.name
      return t.providedBy(name ?? '')
    }
    return null
  }
  const count = replies.data ?? 0
  const repliesSaid = (): string | null => {
    if (count === 0) return null
    if (count === 1) return t.repliedOne
    return t.repliedMany(count)
  }
  const unavailable = (): 'failed' | 'loading' | null => {
    if (read.isError || replies.isError) return 'failed'
    if (sheet !== undefined && asked === undefined) return 'failed'
    if (asked === undefined || replies.isLoading) return 'loading'
    return null
  }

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
      provider={provider()}
      replies={repliesSaid()}
      back={{
        href: back,
        name: asked?.name ?? texts.gigSheet.open.title,
        onGo: () => {
          router.push(back)
        },
      }}
      unavailable={unavailable()}
      waiting={cover.isPending}
      failed={failed}
      onClose={() => void close()}
      titleRef={titleRef}
      failedRef={failedRef}
    />
  )
}
