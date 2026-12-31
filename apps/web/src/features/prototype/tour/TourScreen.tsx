'use client'

import { useRouter } from 'next/navigation'
import { useRef } from 'react'
import { useFocusOnMount } from '@/shared/focus/useFocusWhen'
import { TourView } from './TourView'

// PROTOTYPE (#563). The index of the prototype.
export function TourScreen() {
  const router = useRouter()
  const titleRef = useRef<HTMLHeadingElement>(null)
  useFocusOnMount(titleRef)
  return (
    <TourView
      onGo={(href) => {
        router.push(href)
      }}
      titleRef={titleRef}
    />
  )
}
