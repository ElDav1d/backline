'use client'

import { useSearchParams } from 'next/navigation'
import { IdentifyScreen } from './IdentifyScreen'
import { LinkScreen } from './LinkScreen'
import { returnPathOf } from './model/sign-in'

// One address, `/sign-in`, which is the one the email links to. With a token
// it is the page of the link; without it, the person asks for their email and
// then writes the code.
export function SignInScreen() {
  const params = useSearchParams()
  const token = params.get('token')
  if (token !== null) return <LinkScreen token={token} />
  const requested = params.get('volver')
  const path = requested === null ? null : returnPathOf(requested)
  const from = path === null ? null : { path }
  return <IdentifyScreen from={from} />
}
