import type { Metadata } from 'next'
import { Suspense } from 'react'
import { GigsScreen } from '@/features/gig-sheet'
import { BrowserOnly } from '@/shared/data-cache/BrowserOnly'

// The list of gigs carries the cities, the days and the venues of one person:
// it is not offered to the search engines.
export const metadata: Metadata = {
  robots: { index: false, follow: false },
}

export default function GigsPage() {
  return (
    <BrowserOnly>
      <Suspense>
        <GigsScreen />
      </Suspense>
    </BrowserOnly>
  )
}
