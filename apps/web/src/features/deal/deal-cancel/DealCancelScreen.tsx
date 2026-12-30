'use client'

import { useParams, useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { isWithoutSignal } from '@/shared/data-cache/without-signal'
import { useFocusOnMount, useFocusWhen } from '@/shared/focus/useFocusWhen'
import { useCancelDeal, useDeal } from '../data/deal'
import {
  cancelConsequenceOf,
  cannotBeCancelled,
  dealNameOf,
} from '../model/deal-cancel'
import { dealReadShownOf } from '../model/deal-read'
import { DealCancelView } from './DealCancelView'

// Either party of the deal confirms that they cancel it. Once cancelled, it
// goes back to the deal, which says so.
export function DealCancelScreen() {
  const { deal } = useParams<{ deal: string }>()
  const router = useRouter()
  const read = useDeal(Number(deal))
  const cancel = useCancelDeal(Number(deal))
  const [failures, setFailures] = useState(0)
  const [failed, setFailed] = useState(false)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const failedRef = useRef<HTMLDivElement>(null)
  useFocusOnMount(titleRef)
  useFocusWhen(failedRef, failures)

  const ofDeal = `/tratos/${deal}`
  const readShown = dealReadShownOf(read, isWithoutSignal(read), false, false)

  // Going back from the deal must not lead here again: there is nothing left to
  // cancel.
  const nothingToCancel = cannotBeCancelled(read.data)
  useEffect(() => {
    if (nothingToCancel) router.replace(ofDeal)
  }, [nothingToCancel, router, ofDeal])

  async function cancelIt() {
    if (cancel.isPending) return
    setFailed(false)
    const cancelled = await cancel.mutateAsync()
    if (cancelled !== null) return
    setFailed(true)
    setFailures((turn) => turn + 1)
  }

  return (
    <DealCancelView
      consequence={cancelConsequenceOf(read.data)}
      loadFailed={readShown.failed}
      onTryAgain={() => void read.refetch()}
      back={{
        href: ofDeal,
        name: dealNameOf(read.data),
        onGo: () => {
          router.push(ofDeal)
        },
      }}
      waiting={cancel.isPending}
      failed={failed}
      onCancel={() => void cancelIt()}
      titleRef={titleRef}
      failedRef={failedRef}
    />
  )
}
