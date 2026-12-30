import type { Metadata } from 'next'
import { Suspense } from 'react'
import { CopyGigSheetScreen } from '@/features/gig-sheet'
import { BrowserOnly } from '@/shared/data-cache/BrowserOnly'

export const metadata: Metadata = {
  robots: { index: false, follow: false },
}

export default function CopyGigSheetPage() {
  return (
    <BrowserOnly>
      <Suspense>
        <CopyGigSheetScreen />
      </Suspense>
    </BrowserOnly>
  )
}
