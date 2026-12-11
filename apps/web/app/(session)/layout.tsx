import type { ReactNode } from 'react'
import { SessionDataCache } from '@/shared/data-cache/DataCacheProvider'

export default function SessionLayout({ children }: { children: ReactNode }) {
  return <SessionDataCache>{children}</SessionDataCache>
}
