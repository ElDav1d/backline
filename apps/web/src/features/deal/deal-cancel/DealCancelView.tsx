import type { Ref } from 'react'
import { TabTitle } from '@/shared/tab-title/TabTitle'
import { texts } from '@/shared/texts/es'
import { PageBarTop } from 'ui/page-bar'
import { PageHeader } from 'ui/page-header'
import { DealLoadFailed } from '../views/DealLoadFailed'
import styles from '../views/deal.module.css'
import { DealCancelForm } from './DealCancelForm'

interface DealCancelViewProps {
  // Who is told and what happens, once the deal is read.
  consequence: string | null
  loadFailed: boolean
  onTryAgain: () => void
  back: { href: string; name: string; onGo: () => void }
  waiting: boolean
  failed: boolean
  onCancel: () => void
  titleRef: Ref<HTMLHeadingElement>
  failedRef: Ref<HTMLDivElement>
}

// Confirms that the deal is cancelled, which emails the other party and cannot
// be undone: the screen of contract-photo/deal-cancel/deal-cancel.md.
export function DealCancelView({
  consequence,
  loadFailed,
  onTryAgain,
  back,
  waiting,
  failed,
  onCancel,
  titleRef,
  failedRef,
}: DealCancelViewProps) {
  const { title } = texts.deal.cancel
  return (
    <div className={styles.screen}>
      <PageHeader href="/" name={texts.brand.name} label={texts.brand.toGigs} />
      <main className={styles.landmark}>
        <TabTitle bar={title} />
        <PageBarTop title={title} titleRef={titleRef} back={back} />
        {loadFailed && <DealLoadFailed onTryAgain={onTryAgain} />}
        {consequence !== null && (
          <DealCancelForm
            consequence={consequence}
            waiting={waiting}
            failed={failed}
            onCancel={onCancel}
            failedRef={failedRef}
          />
        )}
      </main>
    </div>
  )
}
