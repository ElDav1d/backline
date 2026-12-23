'use client'

import { useState } from 'react'
import {
  forgetCodeStep,
  recallCodeStep,
  rememberCodeStep,
} from '../data/code-step'
import { cameFromOf, returnPathOf } from '../model/sign-in'
import { CodeStepScreen } from './CodeStepScreen'
import { EmailStepScreen } from './EmailStepScreen'

interface IdentifyScreenProps {
  // Where the person was, if they come from a task: its address.
  from: { path: string } | null
}

export function IdentifyScreen({ from }: IdentifyScreenProps) {
  const [sentTo, setSentTo] = useState<string | null>(recallCodeStep)
  const returnTo = cameFromOf(from)
  if (sentTo === null)
    return (
      <EmailStepScreen
        from={from}
        onSent={(email) => {
          rememberCodeStep(email)
          setSentTo(email)
        }}
      />
    )
  return (
    <CodeStepScreen
      from={from}
      email={sentTo}
      returnTo={returnPathOf(returnTo)}
      onBackToEmail={() => {
        forgetCodeStep()
        setSentTo(null)
      }}
    />
  )
}
