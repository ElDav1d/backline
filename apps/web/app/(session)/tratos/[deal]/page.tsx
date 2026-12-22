import type { Metadata } from 'next'
import { Suspense } from 'react'
import { DealPageScreen } from '@/features/deal'
import { BrowserOnly } from '@/shared/data-cache/BrowserOnly'

export const metadata: Metadata = {
  robots: { index: false, follow: false },
}

export default function DealPage() {
  return (
    <BrowserOnly>
      <Suspense>
        <DealPageScreen />
      </Suspense>
    </BrowserOnly>
  )
}
