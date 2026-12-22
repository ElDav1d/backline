'use client'

import { useSearchParams } from 'next/navigation'
import { IdentifyScreen } from '../identify/IdentifyScreen'
import { LinkScreen } from '../link/LinkScreen'
import { returnPathOf } from '../model/sign-in'

// One address, `/sign-in`, which is the one the email links to. With a token
// it is the page of the link; without it, the person asks for their email and
// then writes the code.
export function SignInScreen() {
  const params = useSearchParams()
  const token = params.get('token')
  if (token !== null) return <LinkScreen token={token} />
  const requested = params.get('volver')
  const fromPath = () => {
    if (requested === null) return null
    return returnPathOf(requested)
  }
  const path = fromPath()
  const fromOf = () => {
    if (path === null) return null
    return { path }
  }
  return <IdentifyScreen from={fromOf()} />
}
