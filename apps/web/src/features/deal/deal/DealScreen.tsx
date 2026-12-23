'use client'

import { useParams, useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useRef } from 'react'
import { isWithoutSignal } from '@/shared/data-cache/without-signal'
import { useFocusOnMount } from '@/shared/focus/useFocusWhen'
import { DealNotAllowed, useDeal } from '../data/deal'
import { dealPageOf } from '../model/deal-page'
import { dealReadShownOf } from '../model/deal-read'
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
  const refused = read.error instanceof DealNotAllowed
  const mustIdentify = refused && !comesIdentified
  useEffect(() => {
    if (!mustIdentify) return
    const back = `/tratos/${deal}?identificado`
    router.replace(`/sign-in?volver=${encodeURIComponent(back)}`)
  }, [mustIdentify, router, deal])
  // Without signal, the deal the device kept shows with its date; with none
  // kept, it says it could not load.
  const readShown = dealReadShownOf(
    read,
    isWithoutSignal(read),
    mustIdentify,
    refused,
  )
  const shown = () => {
    if (read.data === undefined) return null
    return dealPageOf(read.data)
  }

  return (
    <DealView
      deal={shown()}
      failed={readShown.failed}
      lastUpdated={readShown.lastUpdated}
      onTryAgain={() => void read.refetch()}
      onGo={(href) => {
        router.push(href)
      }}
      titleRef={titleRef}
    />
  )
}
