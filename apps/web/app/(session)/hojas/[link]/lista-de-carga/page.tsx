import type { Metadata } from 'next'
import { Suspense } from 'react'
import { LoadListScreen } from '@/features/gig-sheet'
import { BrowserOnly } from '@/shared/data-cache/BrowserOnly'

// A gig sheet is not offered to the search engines: it carries an address, a
// phone number and a name, and it is opened with its link.
export const metadata: Metadata = {
  robots: { index: false, follow: false },
}

export default function LoadListPage() {
  return (
    <BrowserOnly>
      <Suspense>
        <LoadListScreen />
      </Suspense>
    </BrowserOnly>
  )
}
