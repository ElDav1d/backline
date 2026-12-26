'use client'

import { useRef } from 'react'
import { useFocusOnMount } from '@/shared/focus/useFocusWhen'
import { PrivacyView } from './PrivacyView'

export function PrivacyScreen() {
  const titleRef = useRef<HTMLHeadingElement>(null)
  useFocusOnMount(titleRef)
  return <PrivacyView titleRef={titleRef} />
}
