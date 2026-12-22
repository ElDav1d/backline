import type { Metadata } from 'next'
import { Suspense } from 'react'
import { DealTimesScreen } from '@/features/deal'
import { BrowserOnly } from '@/shared/data-cache/BrowserOnly'

export const metadata: Metadata = {
  robots: { index: false, follow: false },
}

export default function DealTimesPage() {
  return (
    <BrowserOnly>
      <Suspense>
        <DealTimesScreen />
      </Suspense>
    </BrowserOnly>
  )
}
