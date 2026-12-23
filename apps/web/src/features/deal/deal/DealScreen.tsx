'use client'

import { useParams, useRouter, useSearchParams } from 'next/navigation'
import { useRef } from 'react'
import { useFocusOnMount } from '@/shared/focus/useFocusWhen'
import { useIdentifyAndReturn } from '@/shared/identify/useIdentifyAndReturn'
import { DealNotAllowed, useDeal } from '../data/deal'
import { dealPageOf } from '../model/deal-page'
import { DealView } from './DealView'

// The page of the deal, where each of its two parties sees in what point it is.
export function DealScreen() {
  const { deal } = useParams<{ deal: string }>()
  const router = useRouter()
  const read = useDeal(Number(deal))
  const titleRef = useRef<HTMLHeadingElement>(null)
  const searchParams = useSearchParams()
  useFocusOnMount(titleRef)
  // Whoever is not allowed to read it may only lack a session: they identify
  // themselves and come back. Back with one and still refused, they are not a
  // party, and it is not tried again.
  const comesIdentified = searchParams.has('identificado')
  const mustIdentify = read.error instanceof DealNotAllowed && !comesIdentified
  useIdentifyAndReturn(mustIdentify, `/tratos/${deal}?identificado`)
  const shown = () => {
    if (read.data === undefined) return null
    return dealPageOf(read.data)
  }

  return (
    <DealView
      deal={shown()}
      failed={read.data === undefined && read.isError && !mustIdentify}
      onTryAgain={() => void read.refetch()}
      onGo={(href) => {
        router.push(href)
      }}
      titleRef={titleRef}
    />
  )
}
