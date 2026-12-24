import type { Ref } from 'react'
import { TabTitle } from '@/shared/tab-title/TabTitle'
import { texts } from '@/shared/texts/es'
import { PageBarTop } from 'ui/page-bar'
import { PageHeader } from 'ui/page-header'
import type { DeclineShown } from '../model/deal-shown'
import { DealLoadFailed } from '../views/DealLoadFailed'
import styles from '../views/deal.module.css'
import { DealDeclineForm } from './DealDeclineForm'

interface DealDeclineViewProps {
  // What is asked, once the deal is read.
  terms: DeclineShown | null
  // The deal cannot be asked about until it is read: it is still opening, or it
  // did not open, or it cannot be declined any more.
  unavailable: 'loading' | 'failed' | null
  onTryAgain: () => void
  back: { href: string; onGo: () => void }
  waiting: boolean
  failed: boolean
  onDecline: () => void
  titleRef: Ref<HTMLHeadingElement>
  failedRef: Ref<HTMLDivElement>
}

// Confirms that whoever was chosen cannot bring the piece, which emails
// whoever organizes and cannot be undone: the screen of
// contract-photo/deal-decline/deal-decline.md.
export function DealDeclineView({
  terms,
  unavailable,
  onTryAgain,
  back,
  waiting,
  failed,
  onDecline,
  titleRef,
  failedRef,
}: DealDeclineViewProps) {
  const t = texts.deal.decline
  const title = () => {
    if (terms === null) return texts.deal.page.title
    return t.title(terms.piece)
  }
  return (
    <div className={styles.screen}>
      <PageHeader href="/" name={texts.brand.name} label={texts.brand.toGigs} />
      <main className={styles.landmark}>
        <TabTitle bar={title()} />
        <PageBarTop
          title={title()}
          titleRef={titleRef}
          back={{ ...back, name: t.back }}
        />
        {unavailable === 'failed' && <DealLoadFailed onTryAgain={onTryAgain} />}
        {terms !== null && (
          <DealDeclineForm
            terms={terms}
            waiting={waiting}
            failed={failed}
            onDecline={onDecline}
            failedRef={failedRef}
          />
        )}
      </main>
    </div>
  )
}
