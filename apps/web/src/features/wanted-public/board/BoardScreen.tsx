'use client'

import { useRef } from 'react'
import { useFocusOnMount } from '@/shared/focus/useFocusWhen'
import type { BoardShown } from '../model/board-page'
import { BoardView } from './BoardView'

interface BoardScreenProps {
  // Only what the page shows, worked out on the server: a wanted that no
  // longer admits replies never reaches the browser.
  board: BoardShown | null
}

export function BoardScreen({ board }: BoardScreenProps) {
  const titleRef = useRef<HTMLHeadingElement>(null)
  useFocusOnMount(titleRef)
  return <BoardView board={board} titleRef={titleRef} />
}
