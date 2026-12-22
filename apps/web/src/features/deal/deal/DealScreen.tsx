'use client'

import { useParams, useRouter } from 'next/navigation'
import { useRef } from 'react'
import { useFocusOnMount } from '@/shared/focus/useFocusWhen'
import { useDeal } from '../data/deal'
import { dealPageOf } from '../model/deal-page'
import { DealView } from './DealView'

// The page of the deal, where each of its two parties sees in what point it is.
export function DealScreen() {
  const { deal } = useParams<{ deal: string }>()
  const router = useRouter()
  const read = useDeal(Number(deal))
  const titleRef = useRef<HTMLHeadingElement>(null)
  useFocusOnMount(titleRef)
  const shown = () => {
    if (read.data === undefined) return null
    return dealPageOf(read.data)
  }

  return (
    <DealView
      deal={shown()}
      failed={read.data === undefined && read.isError}
      onTryAgain={() => void read.refetch()}
      onGo={(href) => {
        router.push(href)
      }}
      titleRef={titleRef}
    />
  )
}
