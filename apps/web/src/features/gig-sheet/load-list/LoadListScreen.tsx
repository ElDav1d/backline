'use client'

import { useParams, useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { useFocusOnMount } from '@/shared/focus/useFocusWhen'
import { texts } from '@/shared/texts/es'
import { isWithoutSignal } from '@/shared/data-cache/without-signal'
import { useGigSheet } from '../data/gig-sheet'
import { recallIdentity } from '../data/identity'
import { loadListShownOf } from '../model/load-list-shown'
import { sheetReadShownOf } from '../model/sheet-read'
import { LoadListView } from './LoadListView'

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

  // A read that does not arrive, or that waits for the signal, leaves the
  // last data on the screen, and says it could not load when there are none.
  const readShown = sheetReadShownOf(read, isWithoutSignal(read), identity)
  const list = () => {
    if (read.data === undefined || identity === null) return null
    return loadListShownOf(read.data, picked ?? identity.band)
  }

  return (
    <LoadListView
      list={list()}
      loading={readShown.loading}
      failed={readShown.failed}
      lastUpdated={readShown.lastUpdated}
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
