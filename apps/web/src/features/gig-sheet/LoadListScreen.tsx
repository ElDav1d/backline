'use client'

import { useParams, useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { useFocusOnMount } from '@/shared/focus/useFocusWhen'
import { texts } from '@/shared/texts/es'
import { useGigSheet } from './data/gig-sheet'
import { recallIdentity } from './data/identity'
import { loadListShownOf } from './model/load-list-shown'
import { LoadListView } from './views/LoadListView'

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
    return loadListShownOf(read.data, picked ?? identity.band)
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
