import type { Metadata } from 'next'
import { Suspense } from 'react'
import { DealAcceptScreen } from '@/features/deal'
import { BrowserOnly } from '@/shared/data-cache/BrowserOnly'

export const metadata: Metadata = {
  robots: { index: false, follow: false },
}

export default function DealAcceptPage() {
  return (
    <BrowserOnly>
      <Suspense>
        <DealAcceptScreen />
      </Suspense>
    </BrowserOnly>
  )
}
