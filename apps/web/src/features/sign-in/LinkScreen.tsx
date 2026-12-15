'use client'

import { useRouter } from 'next/navigation'
import { useRef, useState } from 'react'
import { useConfirmLink } from './data/sign-in'
import { takeWhereToReturn } from './data/where-to-return'
import { returnPathOf } from './model/sign-in'
import { useFocusOnMount, useFocusWhen } from './useFocusWhen'
import { useSlowWait } from './useSlowWait'
import { IdentifyLinkView } from './views/IdentifyLinkView'

export function LinkScreen({ token }: { token: string }) {
  const router = useRouter()
  const confirm = useConfirmLink()
  const [expired, setExpired] = useState(false)
  const [failed, setFailed] = useState(false)
  const [failures, setFailures] = useState(0)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const failedRef = useRef<HTMLDivElement>(null)
  // The title says what happens: it has the focus when the page opens and
  // again when the link no longer works.
  useFocusOnMount(titleRef)
  useFocusWhen(titleRef, expired ? 1 : 0)
  useFocusWhen(failedRef, failures)
  const slow = useSlowWait(confirm.isPending)

  async function enter() {
    if (confirm.isPending) return
    setFailed(false)
    const outcome = await confirm.mutateAsync(token)
    if (outcome.ok) {
      router.replace(returnPathOf(takeWhereToReturn()))
      return
    }
    if (outcome.reason === 'link_expired') {
      setExpired(true)
    } else {
      setFailed(true)
      setFailures((count) => count + 1)
    }
  }

  return (
    <IdentifyLinkView
      askAnotherHref="/sign-in"
      onEnter={() => void enter()}
      waiting={confirm.isPending}
      slow={slow}
      expired={expired}
      failed={failed}
      titleRef={titleRef}
      failedRef={failedRef}
    />
  )
}
