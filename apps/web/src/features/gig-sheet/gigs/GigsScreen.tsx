'use client'

import { useRouter } from 'next/navigation'
import { useRef } from 'react'
import { isWithoutSignal } from '@/shared/data-cache/without-signal'
import { useFocusOnMount } from '@/shared/focus/useFocusWhen'
import { useGigSheets } from '../data/gig-sheet'
import { gigsFailedOf, gigsShownOf } from '../model/gigs-shown'
import { GigsView } from './GigsView'

// The gigs of whoever is identified, which the brand leads to.
export function GigsScreen() {
  const router = useRouter()
  const read = useGigSheets()
  const titleRef = useRef<HTMLHeadingElement>(null)
  useFocusOnMount(titleRef)

  const shown = () => {
    if (read.data === undefined) return null
    return gigsShownOf(read.data)
  }

  return (
    <GigsView
      gigs={shown()}
      failed={gigsFailedOf(read, isWithoutSignal(read))}
      addHref="/hojas/nueva"
      onTryAgain={() => void read.refetch()}
      onGo={(href) => {
        router.push(href)
      }}
      titleRef={titleRef}
    />
  )
}
