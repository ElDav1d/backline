import type { Metadata } from 'next'
import { Suspense } from 'react'
import { DealDeclineScreen } from '@/features/deal'
import { BrowserOnly } from '@/shared/data-cache/BrowserOnly'

export const metadata: Metadata = {
  robots: { index: false, follow: false },
}

export default function DealDeclinePage() {
  return (
    <BrowserOnly>
      <Suspense>
        <DealDeclineScreen />
      </Suspense>
    </BrowserOnly>
  )
}
