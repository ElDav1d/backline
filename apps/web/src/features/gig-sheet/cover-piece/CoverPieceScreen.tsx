'use client'

import { useParams, useRouter, useSearchParams } from 'next/navigation'
import { useRef, useState } from 'react'
import { useFocusOnMount, useFocusWhen } from '@/shared/focus/useFocusWhen'
import { texts } from '@/shared/texts/es'
import {
  useCloseWanted,
  useCoverPiece,
  useGigSheet,
  useReplies,
} from '../data/gig-sheet'
import { bandNameInSheet } from '../model/bands'
import { whoOf } from '../model/piece-form'
import { coverIsWaiting, pieceBackNameOf, wantedIdOf } from '../model/pieces'
import { replyCountOf } from '../model/wanted-shown'
import { CoverPieceView } from './CoverPieceView'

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
  const wantedId = wantedIdOf(asked)
  const replies = useReplies(link, wantedId)
  const closeWanted = useCloseWanted(link, wantedId)
  // Without who provides it, it closes the wanted and nothing else.
  const choosing = who.kind !== 'nobody'
  // Where it was left: the wanted when closing it without choosing, else the
  // piece.
  const back = choosing
    ? `/hojas/${link}/piezas/${piece}`
    : `/hojas/${link}/se-busca/${String(asked?.wanted?.id)}`
  // A wanted that no longer admits replies has nothing to close.
  const nothingToClose = !choosing && asked?.wanted?.state === 'closed'

  const provider = (): string => {
    if (who.kind === 'venue') return t.providedByVenue
    if (who.kind === 'band') {
      return t.providedBy(bandNameInSheet(sheet, who.band))
    }
    return t.uncovered
  }
  const count = replyCountOf(replies.data)
  const repliesSaid = (): string | null => {
    if (count === 0) return null
    if (count === 1) return t.repliedOne
    return t.repliedMany(count)
  }
  const unavailable = (): 'failed' | 'loading' | null => {
    if (nothingToClose) return 'failed'
    if (read.isError || replies.isError) return 'failed'
    if (sheet !== undefined && asked === undefined) return 'failed'
    if (asked === undefined || replies.isLoading) return 'loading'
    return null
  }

  const title = choosing ? t.title : t.titleWithoutChoosing

  async function close() {
    if (cover.isPending || closeWanted.isPending) return
    setFailed(false)
    if (!choosing) {
      const closing = await closeWanted.mutateAsync()
      if (closing.kind === 'closed') {
        router.push(`/hojas/${link}`)
        return
      }
      // It is not said here: it is said in the wanted, which stays open.
      router.push(
        `/hojas/${link}/se-busca/${String(asked?.wanted?.id)}?cierre=fallido`,
      )
      return
    }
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
      title={title}
      provider={provider()}
      replies={repliesSaid()}
      back={{
        href: back,
        name: pieceBackNameOf(asked),
        onGo: () => {
          router.push(back)
        },
      }}
      unavailable={unavailable()}
      waiting={coverIsWaiting({
        covering: cover.isPending,
        closing: closeWanted.isPending,
      })}
      failed={failed}
      onClose={() => void close()}
      titleRef={titleRef}
      failedRef={failedRef}
    />
  )
}
