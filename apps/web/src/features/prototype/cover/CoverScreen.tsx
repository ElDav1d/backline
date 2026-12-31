'use client'

import { useRouter } from 'next/navigation'
import { useRef, useState } from 'react'
import { useFocusOnMount } from '@/shared/focus/useFocusWhen'
import { boardPathOf } from '../model/paths'
import { CoverView } from './CoverView'

// PROTOTYPE (#563). The cover, for whoever has no session.
export function CoverScreen() {
  const router = useRouter()
  const [city, setCity] = useState('')
  const [piece, setPiece] = useState('')
  const titleRef = useRef<HTMLHeadingElement>(null)
  useFocusOnMount(titleRef)
  return (
    <CoverView
      city={city}
      piece={piece}
      onCityChange={setCity}
      onPieceChange={setPiece}
      onSearch={() => {
        router.push(boardPathOf(city, piece))
      }}
      onGo={(href) => {
        router.push(href)
      }}
      titleRef={titleRef}
    />
  )
}
