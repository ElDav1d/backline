'use client'

import { useParams, useRouter } from 'next/navigation'
import { useRef } from 'react'
import { useFocusOnMount } from '@/shared/focus/useFocusWhen'
import { isWithoutSignal } from '@/shared/data-cache/without-signal'
import { useGigSheet } from '../data/gig-sheet'
import { useIdentity } from '../data/identity'
import { gigSheetShownOf } from '../model/gig-sheet-shown'
import { sheetReadShownOf } from '../model/sheet-read'
import { GigSheetView } from './GigSheetView'

// The gig sheet that its link opens. Whoever has the link reads it without
// signing in, once they have said who they are.
export function GigSheetScreen() {
  const { link } = useParams<{ link: string }>()
  const router = useRouter()
  const read = useGigSheet(link)
  // Whoever has not said who they are on this device says it before anything.
  const identity = useIdentity(link)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const failedRef = useRef<HTMLDivElement>(null)
  useFocusOnMount(titleRef)

  // A read that does not arrive, or that waits for the signal, leaves the
  // last data on the screen, and says it could not load when there are none.
  const readShown = sheetReadShownOf(read, isWithoutSignal(read), identity)
  const shown = () => {
    if (read.data === undefined || identity === null) return null
    return gigSheetShownOf(read.data)
  }

  return (
    <GigSheetView
      sheet={shown()}
      loading={readShown.loading}
      failed={readShown.failed}
      lastUpdated={readShown.lastUpdated}
      onTryAgain={() => void read.refetch()}
      onGo={(href) => {
        router.push(href)
      }}
      titleRef={titleRef}
      failedRef={failedRef}
    />
  )
}
