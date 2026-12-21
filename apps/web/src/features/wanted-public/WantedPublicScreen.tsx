'use client'

import { useRef } from 'react'
import { useFocusOnMount } from '@/shared/focus/useFocusWhen'
import { pageOf, type Found } from './model/wanted-page'
import { WantedPublicView } from './views/WantedPublicView'

interface WantedPublicScreenProps {
  found: Found
  // When the page is served, as an instant.
  now: string
}

export function WantedPublicScreen({ found, now }: WantedPublicScreenProps) {
  const titleRef = useRef<HTMLHeadingElement>(null)
  useFocusOnMount(titleRef)
  return (
    <WantedPublicView {...pageOf(found, new Date(now))} titleRef={titleRef} />
  )
}
