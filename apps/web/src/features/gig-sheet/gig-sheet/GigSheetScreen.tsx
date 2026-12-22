'use client'

import { useParams, useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { useFocusOnMount } from '@/shared/focus/useFocusWhen'
import { isWithoutSignal, useGigSheet } from '../data/gig-sheet'
import { recallIdentity } from '../data/identity'
import { gigSheetShownOf } from '../model/gig-sheet-shown'
import { lastUpdatedOf } from '../model/last-updated'
import { GigSheetView } from './GigSheetView'

// The gig sheet that its link opens. Whoever has the link reads it without
// signing in, once they have said who they are.
export function GigSheetScreen() {
  const { link } = useParams<{ link: string }>()
  const router = useRouter()
  const read = useGigSheet(link)
  const [identity] = useState(() => recallIdentity(link))
  // Whoever has not said who they are on this device says it before anything.
  useEffect(() => {
    if (identity === null) router.replace(`/hojas/${link}/quien`)
  }, [identity, router, link])
  const titleRef = useRef<HTMLHeadingElement>(null)
  const failedRef = useRef<HTMLDivElement>(null)
  useFocusOnMount(titleRef)

  // A read that does not arrive, or that waits for the signal, leaves the
  // last data on the screen, and says it could not load when there are none.
  const withoutSignal = isWithoutSignal(read)
  const shown = () => {
    if (read.data === undefined || identity === null) return null
    return gigSheetShownOf(read.data)
  }
  const lastUpdated = () => {
    if (read.data === undefined) return null
    return lastUpdatedOf(read.dataUpdatedAt, withoutSignal)
  }

  return (
    <GigSheetView
      sheet={shown()}
      loading={(read.isPending && !withoutSignal) || identity === null}
      failed={read.data === undefined && withoutSignal}
      lastUpdated={lastUpdated()}
      onTryAgain={() => void read.refetch()}
      onGo={(href) => {
        router.push(href)
      }}
      titleRef={titleRef}
      failedRef={failedRef}
    />
  )
}
