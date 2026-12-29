import type { Ref } from 'react'
import { TabTitle } from '@/shared/tab-title/TabTitle'
import { texts } from '@/shared/texts/es'
import { LastUpdatedNotice } from '@/shared/last-updated/LastUpdatedNotice'
import { Offline } from 'ui/pictograms'
import type { LastUpdated } from '@/shared/last-updated/last-updated'
import { Button } from 'ui/button'
import { PageBarBottom, PageBarTop } from 'ui/page-bar'
import { PageHeader } from 'ui/page-header'
import type {
  OutcomeChoice,
  OutcomeForm,
  OutcomeProblems,
} from '../model/deal-outcome'
import type { DealPageShown, ReconfirmFailure } from '../model/deal-page'
import { ButtonLink } from '../ui/ButtonLink'
import { DealAgreed } from './DealAgreed'
import { DealDay } from './DealDay'
import { DealLabel } from './DealLabel'
import { DealMarked } from './DealMarked'
import { DealMessage } from './DealMessage'
import { DealOutcome } from './DealOutcome'
import { DealTimes } from './DealTimes'
import { DealWhomToCall } from './DealWhomToCall'
import { DealLoadFailed } from '../views/DealLoadFailed'
import styles from '../views/deal.module.css'

interface DealViewProps {
  // The deal, once it is read. With none and no failure, it is opening.
  deal: DealPageShown | null
  // The page does not arrive: it says so, and it is tried again.
  failed: boolean
  // From when the data shown are; `null` while there are none.
  lastUpdated: LastUpdated | null
  onTryAgain: () => void
  onGo: (href: string) => void
  // Reconfirming: it waits, and says why if it could not.
  reconfirming: boolean
  reconfirmFailure: ReconfirmFailure | null
  onReconfirm: () => void
  // The day after the gig, whoever reads the deal says whether the other party
  // fulfilled it: what they chose so far, what is wrong with it, and the wait
  // and the failure of saving it.
  outcomeForm: OutcomeForm
  outcomeProblems: OutcomeProblems | null
  marking: boolean
  markFailed: boolean
  onChoose: (choice: OutcomeChoice) => void
  onReasonChange: (reason: string, checked: boolean) => void
  onNoteChange: (note: string) => void
  onMark: () => void
  // The message to send by hand was copied: on a computer, or if the device has
  // no share menu.
  messageCopied: boolean
  onShareMessage: () => void
  titleRef: Ref<HTMLHeadingElement>
  reconfirmFailedRef: Ref<HTMLDivElement>
  reconfirmRef: Ref<HTMLButtonElement>
  markedRef: Ref<HTMLParagraphElement>
  labelRef: Ref<HTMLParagraphElement>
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
  reconfirmFailure,
  onReconfirm,
  outcomeForm,
  outcomeProblems,
  marking,
  markFailed,
  onChoose,
  onReasonChange,
  onNoteChange,
  onMark,
  messageCopied,
  onShareMessage,
  titleRef,
  reconfirmFailedRef,
  reconfirmRef,
  markedRef,
  labelRef,
}: DealViewProps) {
  const title = () => {
    if (deal === null) return texts.deal.page.title
    return deal.title
  }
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
  const loading = deal === null && !failed
  return (
    <div className={styles.screen}>
      <PageHeader href="/" name={texts.brand.name} label={texts.brand.toGigs} />
      <main className={styles.landmark}>
        <TabTitle bar={title()} />
        <PageBarTop title={title()} titleRef={titleRef} back={back()} />
        {failed && <DealLoadFailed onTryAgain={onTryAgain} />}
        {loading && (
          <div className={styles.body}>
            <p className={styles.text}>{texts.deal.page.loading}</p>
          </div>
        )}
        {deal !== null && (
          <form
            noValidate
            onSubmit={(event) => {
              event.preventDefault()
              if (deal.outcome === null) onReconfirm()
              else onMark()
            }}
          >
            <DealPage
              deal={deal}
              lastUpdated={lastUpdated}
              onGo={onGo}
              reconfirming={reconfirming}
              reconfirmFailure={reconfirmFailure}
              outcomeForm={outcomeForm}
              outcomeProblems={outcomeProblems}
              marking={marking}
              markFailed={markFailed}
              onChoose={onChoose}
              onReasonChange={onReasonChange}
              onNoteChange={onNoteChange}
              messageCopied={messageCopied}
              onShareMessage={onShareMessage}
              reconfirmFailedRef={reconfirmFailedRef}
              reconfirmRef={reconfirmRef}
              markedRef={markedRef}
              labelRef={labelRef}
            />
          </form>
        )}
      </main>
    </div>
  )
}

interface DealPageProps {
  deal: DealPageShown
  lastUpdated: LastUpdated | null
  onGo: (href: string) => void
  reconfirming: boolean
  reconfirmFailure: ReconfirmFailure | null
  outcomeForm: OutcomeForm
  outcomeProblems: OutcomeProblems | null
  marking: boolean
  markFailed: boolean
  onChoose: (choice: OutcomeChoice) => void
  onReasonChange: (reason: string, checked: boolean) => void
  onNoteChange: (note: string) => void
  messageCopied: boolean
  onShareMessage: () => void
  reconfirmFailedRef: Ref<HTMLDivElement>
  reconfirmRef: Ref<HTMLButtonElement>
  markedRef: Ref<HTMLParagraphElement>
  labelRef: Ref<HTMLParagraphElement>
}

function DealPage({
  deal,
  lastUpdated,
  onGo,
  reconfirming,
  reconfirmFailure,
  outcomeForm,
  outcomeProblems,
  marking,
  markFailed,
  onChoose,
  onReasonChange,
  onNoteChange,
  messageCopied,
  onShareMessage,
  reconfirmFailedRef,
  reconfirmRef,
  markedRef,
  labelRef,
}: DealPageProps) {
  const { action, outcome } = deal
  const failedMessage = () => {
    if (reconfirmFailure === 'offline') return texts.deal.page.reconfirmOffline
    if (reconfirmFailure === 'failed') return texts.deal.page.reconfirmFailed
    if (markFailed) return texts.deal.outcome.markFailed
    return undefined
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
        {deal.label !== null && (
          <DealLabel label={deal.label} labelRef={labelRef} />
        )}
        <div className={styles.what}>
          {deal.lead !== null && <p className={styles.lead}>{deal.lead}</p>}
          {deal.deal !== null && <p className={styles.text}>{deal.deal}</p>}
          {deal.nextSteps !== null && (
            <p className={styles.text}>{deal.nextSteps}</p>
          )}
        </div>
        {deal.message !== null && (
          <DealMessage
            message={deal.message}
            copied={messageCopied}
            onShare={onShareMessage}
          />
        )}
        {deal.times !== null && (
          <dl className={styles.times}>
            <DealTimes times={deal.times} />
          </dl>
        )}
        {deal.marked !== null && (
          <DealMarked marked={deal.marked} sentenceRef={markedRef} />
        )}
        {outcome !== null && (
          <DealOutcome
            outcome={outcome}
            form={outcomeForm}
            problems={outcomeProblems}
            onChoose={onChoose}
            onReasonChange={onReasonChange}
            onNoteChange={onNoteChange}
          />
        )}
        {deal.forTheDay !== null && <DealDay day={deal.forTheDay} />}
        {deal.whomToCall !== null && (
          <DealWhomToCall contact={deal.whomToCall} />
        )}
        {deal.agreed !== null && <DealAgreed agreed={deal.agreed} />}
      </div>
      {deal.reconfirm && (
        <PageBarBottom label={texts.pageBar.actions}>
          <Button
            variant="primary"
            type="submit"
            waiting={reconfirming}
            waitingLabel={texts.deal.page.reconfirming}
            ref={reconfirmRef}
          >
            {texts.deal.page.reconfirm}
          </Button>
        </PageBarBottom>
      )}
      {outcome !== null && (
        <PageBarBottom label={texts.pageBar.actions}>
          <Button
            variant="primary"
            type="submit"
            waiting={marking}
            waitingLabel={texts.deal.outcome.marking}
          >
            {texts.deal.outcome.mark}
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
