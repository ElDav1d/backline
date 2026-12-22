import type { Metadata } from 'next'
import { Suspense } from 'react'
import { EditWantedScreen } from '@/features/gig-sheet'
import { BrowserOnly } from '@/shared/data-cache/BrowserOnly'

export const metadata: Metadata = {
  robots: { index: false, follow: false },
}

export default function EditWantedPage() {
  return (
    <BrowserOnly>
      <Suspense>
        <EditWantedScreen />
      </Suspense>
    </BrowserOnly>
  )
}
