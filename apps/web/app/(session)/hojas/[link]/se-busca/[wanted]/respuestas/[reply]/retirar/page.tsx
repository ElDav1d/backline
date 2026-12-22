import type { Metadata } from 'next'
import { Suspense } from 'react'
import { ReplyWithdrawScreen } from '@/features/gig-sheet'
import { BrowserOnly } from '@/shared/data-cache/BrowserOnly'

export const metadata: Metadata = {
  robots: { index: false, follow: false },
}

export default function ReplyWithdrawPage() {
  return (
    <BrowserOnly>
      <Suspense>
        <ReplyWithdrawScreen />
      </Suspense>
    </BrowserOnly>
  )
}
