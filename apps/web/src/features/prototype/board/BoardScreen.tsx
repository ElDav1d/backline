'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useRef, useState } from 'react'
import { useFocusOnMount } from '@/shared/focus/useFocusWhen'
import { useBoard } from '../data/board'
import {
  boardFailedOf,
  boardLoadingOf,
  boardShownOf,
  isSearching,
} from '../model/board-shown'
import { boardPathOf, searchedOf } from '../model/paths'
import { BoardView } from './BoardView'

// PROTOTYPE (#563). The public list of wanted. What is searched for lives in
// the address: `/tablon?ciudad=…&pieza=…`.
export function BoardScreen() {
  const router = useRouter()
  const params = useSearchParams()
  const searchedCity = searchedOf(params.get('ciudad'))
  const searchedPiece = searchedOf(params.get('pieza'))
  const [city, setCity] = useState(searchedCity)
  const [piece, setPiece] = useState(searchedPiece)
  const read = useBoard({ city: searchedCity, piece: searchedPiece })
  const titleRef = useRef<HTMLHeadingElement>(null)
  useFocusOnMount(titleRef)
  const searching = isSearching(searchedCity, searchedPiece)
  return (
    <BoardView
      board={boardShownOf(read.data, searching)}
      loading={boardLoadingOf(read)}
      failed={boardFailedOf(read)}
      searching={searching}
      city={city}
      piece={piece}
      onCityChange={setCity}
      onPieceChange={setPiece}
      onSearch={() => {
        router.push(boardPathOf(city, piece))
      }}
      onTryAgain={() => void read.refetch()}
      onGo={(href) => {
        if (href === boardPathOf('', '')) {
          setCity('')
          setPiece('')
        }
        router.push(href)
      }}
      titleRef={titleRef}
    />
  )
}
