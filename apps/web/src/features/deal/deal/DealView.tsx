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
import { DealTimes } from './DealTimes'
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
  // Reconfirming: it waits, and says so if it could not.
  reconfirming: boolean
  reconfirmFailed: boolean
  onReconfirm: () => void
  titleRef: Ref<HTMLHeadingElement>
  reconfirmFailedRef: Ref<HTMLDivElement>
}

// Where each of the two parties sees in what point the deal is and what is
// theirs to do. The screen of contract-photo/deal/deal.md.
export function DealView({
  deal,
  failed,
  lastUpdated,
  onTryAgain,
  onGo,
  reconfirming,
  reconfirmFailed,
  onReconfirm,
  titleRef,
  reconfirmFailedRef,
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
        <form
          noValidate
          onSubmit={(event) => {
            event.preventDefault()
            onReconfirm()
          }}
        >
          <DealPage
            deal={deal}
            lastUpdated={lastUpdated}
            onGo={onGo}
            reconfirming={reconfirming}
            reconfirmFailed={reconfirmFailed}
            reconfirmFailedRef={reconfirmFailedRef}
          />
        </form>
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
  reconfirming: boolean
  reconfirmFailed: boolean
  reconfirmFailedRef: Ref<HTMLDivElement>
}

function DealPage({
  deal,
  lastUpdated,
  onGo,
  reconfirming,
  reconfirmFailed,
  reconfirmFailedRef,
}: DealPageProps) {
  const { action } = deal
  const failedMessage = () => {
    if (!reconfirmFailed) return undefined
    return texts.deal.page.reconfirmFailed
  }
  // On the desktop «Reconfirmar» goes right under what is to be done, the
  // sentence that asks it and the deal (question 167 of the plan); every other
  // action, at the end.
  const actionAt = deal.reconfirm ? 'lead' : 'end'
  return (
    <div className={styles.main} data-action-at={actionAt}>
      <div className={styles.body}>
        <div className={styles.notice} ref={reconfirmFailedRef} tabIndex={-1}>
          <LastUpdatedNotice
            failed={failedMessage()}
            lastUpdated={lastUpdated}
            offlinePictogram={<Offline />}
          />
        </div>
        {deal.label !== null && <DealLabel label={deal.label} />}
        <div className={styles.what}>
          {deal.lead !== null && <p className={styles.lead}>{deal.lead}</p>}
          {deal.deal !== null && <p className={styles.text}>{deal.deal}</p>}
          {deal.nextSteps !== null && (
            <p className={styles.text}>{deal.nextSteps}</p>
          )}
        </div>
        {deal.times !== null && (
          <dl className={styles.times}>
            <DealTimes times={deal.times} />
          </dl>
        )}
        {deal.forTheDay !== null && <DealDay day={deal.forTheDay} />}
        {deal.whomToCall !== null && (
          <DealWhomToCall contact={deal.whomToCall} />
        )}
      </div>
      {deal.reconfirm && (
        <PageBarBottom label={texts.pageBar.actions}>
          <Button
            variant="primary"
            type="submit"
            waiting={reconfirming}
            waitingLabel={texts.deal.page.reconfirming}
          >
            {texts.deal.page.reconfirm}
          </Button>
        </PageBarBottom>
      )}
      {action !== null && (
        <PageBarBottom label={texts.pageBar.actions}>
          <ButtonLink
            primary={action.primary}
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
