'use client'

import { useRef } from 'react'
import { useFocusOnMount } from '@/shared/focus/useFocusWhen'
import type { PageShown } from './model/wanted-page'
import { WantedPublicView } from './views/WantedPublicView'

interface WantedPublicScreenProps {
  // Only what the page shows, worked out on the server: a wanted that no
  // longer admits replies never reaches the browser.
  page: PageShown
}

export function WantedPublicScreen({ page }: WantedPublicScreenProps) {
  const titleRef = useRef<HTMLHeadingElement>(null)
  useFocusOnMount(titleRef)
  return <WantedPublicView {...page} titleRef={titleRef} />
}
