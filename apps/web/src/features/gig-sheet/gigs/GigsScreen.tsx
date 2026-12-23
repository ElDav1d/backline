'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useRef } from 'react'
import { useFocusOnMount } from '@/shared/focus/useFocusWhen'
import { mustIdentifyFor } from '@/shared/identify/must-identify'
import { useIdentifyAndReturn } from '@/shared/identify/useIdentifyAndReturn'
import {
  GigsNotSignedIn,
  isWithoutSignal,
  useGigSheets,
} from '../data/gig-sheet'
import { gigsFailedOf, gigsLoadingOf, gigsShownOf } from '../model/gigs-shown'
import { GigsView } from './GigsView'

// The gigs of whoever is identified, which the brand leads to.
export function GigsScreen() {
  const router = useRouter()
  const read = useGigSheets()
  const titleRef = useRef<HTMLHeadingElement>(null)
  useFocusOnMount(titleRef)
  // Whoever has no session identifies themselves and comes back here. Back
  // with one and still refused, the list could not be loaded.
  const comesIdentified = useSearchParams().has('identificado')
  const mustIdentify = mustIdentifyFor(
    read.error instanceof GigsNotSignedIn,
    comesIdentified,
  )
  useIdentifyAndReturn(mustIdentify, '/?identificado')
  const withoutSignal = isWithoutSignal(read)

  const shown = () => {
    if (read.data === undefined) return null
    return gigsShownOf(read.data)
  }

  return (
    <GigsView
      gigs={shown()}
      loading={gigsLoadingOf(read, withoutSignal)}
      failed={gigsFailedOf(read, withoutSignal, mustIdentify)}
      addHref="/hojas/nueva"
      onTryAgain={() => void read.refetch()}
      onGo={(href) => {
        router.push(href)
      }}
      titleRef={titleRef}
    />
  )
}
