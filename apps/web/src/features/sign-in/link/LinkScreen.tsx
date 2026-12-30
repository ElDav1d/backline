'use client'

import { useRouter } from 'next/navigation'
import { useRef, useState } from 'react'
import { useConfirmLink } from '../data/sign-in'
import { recallWhereToReturn, takeWhereToReturn } from '../data/where-to-return'
import { askAnotherHrefOf, returnPathOf } from '../model/sign-in'
import { useFocusOnMount, useFocusWhen } from '@/shared/focus/useFocusWhen'
import { useSlowWait } from '../views/useSlowWait'
import { IdentifyLinkView } from './IdentifyLinkView'

export function LinkScreen({ token }: { token: string }) {
  const router = useRouter()
  const confirm = useConfirmLink()
  const [returnTo] = useState(recallWhereToReturn)
  const [expired, setExpired] = useState(false)
  const titleRef = useRef<HTMLHeadingElement>(null)
  // The title says what happens: it has the focus when the page opens and
  // again when the link no longer works.
  useFocusOnMount(titleRef)
  useFocusWhen(titleRef, expired ? 1 : 0)
  const slow = useSlowWait(confirm.isPending)

  async function enter() {
    if (confirm.isPending) return
    const outcome = await confirm.mutateAsync(token)
    if (outcome.ok) {
      router.replace(returnPathOf(takeWhereToReturn()))
      return
    }
    if (outcome.reason === 'link_expired') setExpired(true)
  }

  return (
    <IdentifyLinkView
      askAnotherHref={askAnotherHrefOf(returnTo)}
      onEnter={() => void enter()}
      waiting={confirm.isPending}
      slow={slow}
      expired={expired}
      titleRef={titleRef}
    />
  )
}
