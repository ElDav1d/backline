import type { Metadata } from 'next'
import { Suspense } from 'react'
import { CoverPieceScreen } from '@/features/gig-sheet'
import { BrowserOnly } from '@/shared/data-cache/BrowserOnly'

export const metadata: Metadata = {
  robots: { index: false, follow: false },
}

export default function CoverPiecePage() {
  return (
    <BrowserOnly>
      <Suspense>
        <CoverPieceScreen />
      </Suspense>
    </BrowserOnly>
  )
}
