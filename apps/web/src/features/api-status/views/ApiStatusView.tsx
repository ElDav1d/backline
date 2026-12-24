import Link from 'next/link'
import { TabTitle } from '@/shared/tab-title/TabTitle'
import { texts } from '@/shared/texts/es'
import type { ApiStatus } from '../model/api-status'

interface ApiStatusViewProps {
  status: ApiStatus
  // The other example screen: going from one to the other is what has to be
  // read without a network too.
  link: { href: string; label: string }
}

export function ApiStatusView({ status, link }: ApiStatusViewProps) {
  return (
    <main>
      <TabTitle />
      <h1>{texts.apiStatus.title}</h1>
      <p role="status">{texts.apiStatus[status]}</p>
      <Link href={link.href}>{link.label}</Link>
    </main>
  )
}
