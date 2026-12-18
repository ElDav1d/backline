import type { Metadata } from 'next'
import { Suspense } from 'react'
import { WhoScreen } from '@/features/gig-sheet'
import { BrowserOnly } from '@/shared/data-cache/BrowserOnly'

// A gig sheet is not offered to the search engines: it carries an address, a
// phone number and a name, and it is opened with its link.
export const metadata: Metadata = {
  robots: { index: false, follow: false },
}

export default function WhoPage() {
  return (
    <BrowserOnly>
      <Suspense>
        <WhoScreen />
      </Suspense>
    </BrowserOnly>
  )
}
