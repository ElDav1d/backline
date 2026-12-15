'use client'

import { useSearchParams } from 'next/navigation'
import { texts } from '@/shared/texts/es'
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
  const name = params.get('de')
  const from =
    path === null
      ? null
      : {
          path,
          name: name === null || name === '' ? texts.signIn.backToWhere : name,
        }
  return <IdentifyScreen from={from} />
}
