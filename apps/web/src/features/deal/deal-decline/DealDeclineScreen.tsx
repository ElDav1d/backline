'use client'

import { useParams, useRouter, useSearchParams } from 'next/navigation'
import { useRef, useState } from 'react'
import { useFocusOnMount, useFocusWhen } from '@/shared/focus/useFocusWhen'
import { defaultLocale } from '@/shared/texts/locale'
import { useDealLink, useDeclineDeal } from '../data/deal'
import { organizerNameOf } from '../model/deal-page'
import { DealDeclineView } from './DealDeclineView'

// Confirms that whoever was chosen cannot bring the piece. Once whoever
// organizes is told, it goes back to the deal, which says so.
export function DealDeclineScreen() {
  const { deal } = useParams<{ deal: string }>()
  const router = useRouter()
  const searchParams = useSearchParams()
  const token = searchParams.get('token') ?? ''
  const read = useDealLink(Number(deal), token)
  const decline = useDeclineDeal(Number(deal))
  const [failures, setFailures] = useState(0)
  const [failed, setFailed] = useState(false)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const failedRef = useRef<HTMLDivElement>(null)
  useFocusOnMount(titleRef)
  useFocusWhen(failedRef, failures)

  const ofDeal = `/tratos/${deal}?token=${encodeURIComponent(token)}`
  const terms = () => {
    if (read.data?.kind !== 'open') return null
    return read.data.deal.terms
  }

  async function declineIt() {
    if (decline.isPending) return
    setFailed(false)
    const outcome = await decline.mutateAsync()
    if (outcome.kind === 'done') {
      router.push(ofDeal)
      return
    }
    setFailed(true)
    setFailures((turn) => turn + 1)
  }

  return (
    <DealDeclineView
      piece={(terms()?.piece ?? '').toLocaleLowerCase(defaultLocale)}
      organizer={organizerNameOf(terms())}
      back={{
        href: ofDeal,
        onGo: () => {
          router.push(ofDeal)
        },
      }}
      waiting={decline.isPending}
      failed={failed}
      onDecline={() => void declineIt()}
      titleRef={titleRef}
      failedRef={failedRef}
    />
  )
}
