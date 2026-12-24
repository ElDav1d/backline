import type { Ref } from 'react'
import { TabTitle } from '@/shared/tab-title/TabTitle'
import { texts } from '@/shared/texts/es'
import { PageBarTop } from 'ui/page-bar'
import { PageHeader } from 'ui/page-header'
import type {
  AcceptForm,
  AcceptProblems,
  DealGoneShown,
  DealShown,
} from '../model/deal-shown'
import { DealAcceptForm } from './DealAcceptForm'
import { DealAcceptGone } from './DealAcceptGone'
import { DealLoadFailed } from '../views/DealLoadFailed'
import styles from '../views/deal.module.css'

interface DealAcceptViewProps {
  // The deal, while it waits for whoever was chosen to accept it.
  deal: DealShown | null
  // What may still be read of a deal that is gone for them.
  gone: DealGoneShown | null
  // Opening the link failed: it says so, and it is tried again.
  loadFailed: boolean
  onTryAgain: () => void
  form: AcceptForm
  problems: AcceptProblems | null
  waiting: boolean
  failed: boolean
  onNameChange: (value: string) => void
  onPhoneChange: (value: string) => void
  onAccept: () => void
  // Where saying they cannot bring it is confirmed.
  declineHref: string
  onGo: (href: string) => void
  titleRef: Ref<HTMLHeadingElement>
  failedRef: Ref<HTMLDivElement>
  nameRef: Ref<HTMLInputElement>
  phoneRef: Ref<HTMLInputElement>
}

// What whoever was chosen sees when they open the link of the email: the
// deal, to accept it or say they cannot bring the piece, or what became of
// it. The screen of contract-photo/deal-accept/deal-accept.md.
export function DealAcceptView({
  deal,
  gone,
  loadFailed,
  onTryAgain,
  titleRef,
  ...accepting
}: DealAcceptViewProps) {
  const t = texts.deal.accept
  const isGone = gone !== null
  const openingFailed = !isGone && loadFailed
  const waitsForAcceptance = !isGone && !loadFailed
  return (
    <div className={styles.screen}>
      <PageHeader href="/" name={texts.brand.name} label={texts.brand.toGigs} />
      <main className={styles.landmark}>
        <TabTitle bar={t.title} />
        <PageBarTop title={t.title} titleRef={titleRef} />
        {gone !== null && <DealAcceptGone gone={gone} />}
        {openingFailed && <DealLoadFailed onTryAgain={onTryAgain} />}
        {waitsForAcceptance && deal !== null && (
          <DealAcceptForm deal={deal} {...accepting} />
        )}
      </main>
    </div>
  )
}
