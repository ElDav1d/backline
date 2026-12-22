'use client'

import { useParams, useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { useFocusOnMount } from '@/shared/focus/useFocusWhen'
import { texts } from '@/shared/texts/es'
import { useGigSheet, type GigSheet } from './data/gig-sheet'
import { recallIdentity } from './data/identity'
import { loadListOf, type LoadedPiece, type Way } from './model/load-list'
import {
  LoadListView,
  type LoadedRowShown,
  type LoadListShown,
} from './views/LoadListView'

function datumOf(way: Way, sheet: GigSheet): string {
  const t = texts.gigSheet.loadList
  switch (way.kind) {
    case 'provide':
      return t.provideForAll
    case 'bring-own':
      return t.bringOwn
    case 'venue':
      return t.providedByVenue
    case 'other-band':
      return t.providedBy(
        sheet.bands.find((band) => band.id === way.band)?.name ?? '',
      )
  }
}

// Said only when it is true: with pieces still uncovered, nothing is said.
function nothingOf(list: ReturnType<typeof loadListOf>): string | null {
  if (list.carry.length === 0 && list.uncovered === 0) {
    return texts.gigSheet.loadList.nothing
  }
  return null
}

function shownOf(sheet: GigSheet, band: number): LoadListShown {
  const list = loadListOf(sheet.pieces, band)
  const rows = (loaded: LoadedPiece<GigSheet['pieces'][number]>[]) =>
    loaded.map(({ piece, way }): LoadedRowShown => ({
      id: piece.id,
      name: piece.name,
      datum: datumOf(way, sheet),
    }))
  return {
    band: String(band),
    bands: sheet.bands.map(({ id, name }) => ({
      value: String(id),
      label: name,
    })),
    carry: rows(list.carry),
    dontCarry: rows(list.dontCarry),
    nothing: nothingOf(list),
    noPieces: sheet.pieces.length === 0,
  }
}

// What a band loads and what it does not. It starts with the band of whoever
// looks, and follows the sheet: when who provides a piece changes, so does the
// list.
export function LoadListScreen() {
  const { link } = useParams<{ link: string }>()
  const router = useRouter()
  const read = useGigSheet(link)
  const [identity] = useState(() => recallIdentity(link))
  // The band whose list is shown, once the person picked another one.
  const [picked, setPicked] = useState<number | null>(null)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const failedRef = useRef<HTMLDivElement>(null)
  useFocusOnMount(titleRef)

  const back = `/hojas/${link}`
  // Nobody sees a list without saying who they are: it starts with their band.
  useEffect(() => {
    if (identity === null) router.replace(`${back}/quien`)
  }, [identity, router, back])

  const list = () => {
    if (read.data === undefined || identity === null) return null
    return shownOf(read.data, picked ?? identity.band)
  }

  return (
    <LoadListView
      list={list()}
      loading={read.isPending || identity === null}
      failed={read.isError && read.data === undefined}
      back={{
        href: back,
        name: read.data?.venue ?? texts.gigSheet.open.title,
        onGo: () => {
          router.push(back)
        },
      }}
      onChooseBand={(band) => {
        setPicked(Number(band))
      }}
      onTryAgain={() => void read.refetch()}
      titleRef={titleRef}
      failedRef={failedRef}
    />
  )
}
