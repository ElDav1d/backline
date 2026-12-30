import type { Metadata } from 'next'
import { Suspense } from 'react'
import { DealCancelScreen } from '@/features/deal'
import { BrowserOnly } from '@/shared/data-cache/BrowserOnly'

export const metadata: Metadata = {
  robots: { index: false, follow: false },
}

export default function DealCancelPage() {
  return (
    <BrowserOnly>
      <Suspense>
        <DealCancelScreen />
      </Suspense>
    </BrowserOnly>
  )
}
