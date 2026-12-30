'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useRef } from 'react'
import { isWithoutSignal } from '@/shared/data-cache/without-signal'
import { useFocusOnMount } from '@/shared/focus/useFocusWhen'
import { NotSignedIn } from '@/shared/identify/not-signed-in'
import { mustIdentifyFor } from '@/shared/identify/must-identify'
import { useIdentifyAndReturn } from '@/shared/identify/useIdentifyAndReturn'
import { useSignOut } from '@/shared/sign-out/useSignOut'
import { useGigSheets } from '../data/gig-sheet'
import { gigsFailedOf, gigsLoadingOf, gigsShownOf } from '../model/gigs-shown'
import { GigsView } from './GigsView'

// The gigs of whoever is identified, which the brand leads to.
export function GigsScreen() {
  const router = useRouter()
  const read = useGigSheets()
  const titleRef = useRef<HTMLHeadingElement>(null)
  const failedRef = useRef<HTMLDivElement>(null)
  useFocusOnMount(titleRef)
  const { signingOut, forgetFailure } = useSignOut(failedRef)
  // Whoever has no session identifies themselves and comes back here. Back
  // with one and still refused, the list could not be loaded.
  const comesIdentified = useSearchParams().has('identificado')
  const mustIdentify = mustIdentifyFor(
    read.error instanceof NotSignedIn,
    comesIdentified,
  )
  useIdentifyAndReturn(mustIdentify, '/?identificado')
  // The mark is of the trip: once the list arrives it goes from the address,
  // or a session that runs out later would be taken for one refused again.
  // The list kept from before the trip has not arrived: its read is refused.
  const listArrived = read.isSuccess
  useEffect(() => {
    if (listArrived && comesIdentified) router.replace('/')
  }, [listArrived, comesIdentified, router])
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
      onTryAgain={() => {
        forgetFailure()
        void read.refetch()
      }}
      onGo={(href) => {
        router.push(href)
      }}
      signingOut={signingOut}
      titleRef={titleRef}
      failedRef={failedRef}
    />
  )
}
