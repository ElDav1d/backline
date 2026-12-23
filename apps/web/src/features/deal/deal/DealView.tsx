import type { Ref } from 'react'
import { texts } from '@/shared/texts/es'
import { LastUpdatedNotice } from '@/shared/last-updated/LastUpdatedNotice'
import { Offline } from 'ui/pictograms'
import type { LastUpdated } from '@/shared/last-updated/last-updated'
import { Button } from 'ui/button'
import { Notice } from 'ui/notice'
import { PageBarBottom, PageBarTop } from 'ui/page-bar'
import { PageHeader } from 'ui/page-header'
import type { DealPageShown } from '../model/deal-page'
import { ButtonLink } from '../ui/ButtonLink'
import { DealDay } from './DealDay'
import { DealLabel } from './DealLabel'
import { DealWhomToCall } from './DealWhomToCall'
import styles from '../views/deal.module.css'

interface DealViewProps {
  // The deal, once it is read.
  deal: DealPageShown | null
  // The page does not arrive: it says so, and it is tried again.
  failed: boolean
  // From when the data shown are; `null` while there are none.
  lastUpdated: LastUpdated | null
  onTryAgain: () => void
  onGo: (href: string) => void
  titleRef: Ref<HTMLHeadingElement>
}

// Where each of the two parties sees in what point the deal is and what is
// theirs to do. The screen of contract-photo/deal/deal.md.
export function DealView({
  deal,
  failed,
  lastUpdated,
  onTryAgain,
  onGo,
  titleRef,
}: DealViewProps) {
  const title = deal?.title ?? texts.deal.page.title
  const back = () => {
    if (deal?.back == null) return undefined
    const { href, name } = deal.back
    return {
      href,
      name,
      onGo: () => {
        onGo(href)
      },
    }
  }
  return (
    <div className={styles.screen}>
      <PageHeader href="/" name={texts.brand.name} label={texts.brand.toGigs} />
      <PageBarTop title={title} titleRef={titleRef} back={back()} />
      {failed && <DealLoadFailed onTryAgain={onTryAgain} />}
      {deal !== null && (
        <DealPage deal={deal} lastUpdated={lastUpdated} onGo={onGo} />
      )}
    </div>
  )
}

function DealLoadFailed({ onTryAgain }: { onTryAgain: () => void }) {
  const t = texts.deal.accept
  return (
    <div className={styles.body}>
      <div className={styles.notice}>
        <Notice kind="error">{t.loadFailed}</Notice>
      </div>
      <div className={styles.actions}>
        <Button variant="secondary" onPress={onTryAgain}>
          {t.tryAgain}
        </Button>
      </div>
    </div>
  )
}

interface DealPageProps {
  deal: DealPageShown
  lastUpdated: LastUpdated | null
  onGo: (href: string) => void
}

function DealPage({ deal, lastUpdated, onGo }: DealPageProps) {
  const { action } = deal
  return (
    <div className={styles.main}>
      <div className={styles.body}>
        <div className={styles.notice}>
          <LastUpdatedNotice
            failed={undefined}
            lastUpdated={lastUpdated}
            offlinePictogram={<Offline />}
          />
        </div>
        {deal.label !== null && <DealLabel label={deal.label} />}
        {deal.lead !== null && <p className={styles.lead}>{deal.lead}</p>}
        {deal.deal !== null && <p className={styles.text}>{deal.deal}</p>}
        {deal.nextSteps !== null && (
          <p className={styles.text}>{deal.nextSteps}</p>
        )}
        {deal.forTheDay !== null && <DealDay day={deal.forTheDay} />}
        {deal.whomToCall !== null && (
          <DealWhomToCall contact={deal.whomToCall} />
        )}
      </div>
      {action !== null && (
        <PageBarBottom label={texts.pageBar.actions}>
          <ButtonLink
            primary
            href={action.href}
            onGo={() => {
              onGo(action.href)
            }}
          >
            {action.label}
          </ButtonLink>
        </PageBarBottom>
      )}
    </div>
  )
}
