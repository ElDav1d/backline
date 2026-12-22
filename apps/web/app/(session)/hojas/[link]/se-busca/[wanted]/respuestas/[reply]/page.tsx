import type { Metadata } from 'next'
import { Suspense } from 'react'
import { ReplyDetailScreen } from '@/features/gig-sheet'
import { BrowserOnly } from '@/shared/data-cache/BrowserOnly'

export const metadata: Metadata = {
  robots: { index: false, follow: false },
}

export default function ReplyDetailPage() {
  return (
    <BrowserOnly>
      <Suspense>
        <ReplyDetailScreen />
      </Suspense>
    </BrowserOnly>
  )
}
