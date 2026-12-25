import type { Ref } from 'react'
import { TabTitle } from '@/shared/tab-title/TabTitle'
import { texts } from '@/shared/texts/es'
import { Button } from 'ui/button'
import { DateTime } from 'ui/date-time'
import { Notice } from 'ui/notice'
import { PageBarBottom, PageBarTop } from 'ui/page-bar'
import { PageHeader } from 'ui/page-header'
import type {
  DealTimesForm,
  DealTimesProblems,
  DealTimesShown,
} from '../model/deal-times'
import { DealLoadFailed } from '../views/DealLoadFailed'
import styles from '../views/deal.module.css'

interface DealTimesViewProps {
  // The deal, once it is read.
  shown: DealTimesShown | null
  // The deal does not arrive: it says so, and it is tried again.
  loadFailed: boolean
  onTryAgain: () => void
  form: DealTimesForm
  problems: DealTimesProblems | null
  // What the last day says when it is wrong: it names the day of the gig.
  reconfirmUntilError: string
  waiting: boolean
  failed: boolean
  onFieldChange: (field: keyof DealTimesForm, value: string) => void
  onSend: () => void
  onGo: (href: string) => void
  titleRef: Ref<HTMLHeadingElement>
  failedRef: Ref<HTMLDivElement>
  // The fields whose error takes the focus.
  deliveryRef: Ref<HTMLInputElement>
  pickupRef: Ref<HTMLInputElement>
  reconfirmUntilRef: Ref<HTMLInputElement>
}

// Whoever organizes sets the time of delivery, the time of pickup and the last
// day to reconfirm them, and changes them afterwards: the screen of
// contract-photo/deal-times/deal-times.md.
export function DealTimesView({
  shown,
  loadFailed,
  onTryAgain,
  form,
  problems,
  reconfirmUntilError,
  waiting,
  failed,
  onFieldChange,
  onSend,
  onGo,
  titleRef,
  failedRef,
  deliveryRef,
  pickupRef,
  reconfirmUntilRef,
}: DealTimesViewProps) {
  const t = texts.deal.times
  const title = () => {
    if (loadFailed) return t.notLoaded
    if (shown === null) return t.set
    return shown.title
  }
  const back = () => {
    if (shown === null) return undefined
    const href = shown.dealHref
    return {
      href,
      name: shown.dealName,
      onGo: () => {
        onGo(href)
      },
    }
  }
  const failedMessage = () => {
    if (!failed) return undefined
    return t.failed
  }
  return (
    <div className={styles.screen}>
      <PageHeader href="/" name={texts.brand.name} label={texts.brand.toGigs} />
      <main className={styles.landmark}>
        <TabTitle bar={title()} />
        <PageBarTop title={title()} titleRef={titleRef} back={back()} />
        {loadFailed && <DealLoadFailed onTryAgain={onTryAgain} />}
        {!loadFailed && (
          <form
            noValidate
            onSubmit={(event) => {
              event.preventDefault()
              onSend()
            }}
          >
            <div className={styles.main}>
              <div className={styles.body}>
                <div className={styles.notice} ref={failedRef} tabIndex={-1}>
                  <Notice kind="error">{failedMessage()}</Notice>
                </div>
                {shown !== null && (
                  <DealTimesFields
                    shown={shown}
                    form={form}
                    problems={problems}
                    reconfirmUntilError={reconfirmUntilError}
                    onFieldChange={onFieldChange}
                    deliveryRef={deliveryRef}
                    pickupRef={pickupRef}
                    reconfirmUntilRef={reconfirmUntilRef}
                  />
                )}
              </div>
              {shown !== null && (
                <PageBarBottom label={texts.pageBar.actions}>
                  <Button
                    variant="primary"
                    type="submit"
                    waiting={waiting}
                    waitingLabel={t.setting}
                  >
                    {shown.title}
                  </Button>
                </PageBarBottom>
              )}
            </div>
          </form>
        )}
      </main>
    </div>
  )
}

interface DealTimesFieldsProps {
  shown: DealTimesShown
  form: DealTimesForm
  problems: DealTimesProblems | null
  reconfirmUntilError: string
  onFieldChange: (field: keyof DealTimesForm, value: string) => void
  deliveryRef: Ref<HTMLInputElement>
  pickupRef: Ref<HTMLInputElement>
  reconfirmUntilRef: Ref<HTMLInputElement>
}

function DealTimesFields({
  shown,
  form,
  problems,
  reconfirmUntilError,
  onFieldChange,
  deliveryRef,
  pickupRef,
  reconfirmUntilRef,
}: DealTimesFieldsProps) {
  const t = texts.deal.times
  const deliveryError = () => {
    if (problems?.delivery !== true) return undefined
    return t.deliveryMissing
  }
  const pickupError = () => {
    if (problems?.pickup !== true) return undefined
    return t.pickupMissing
  }
  const reconfirmUntilProblem = () => {
    if (problems?.reconfirmUntil !== true) return undefined
    return reconfirmUntilError
  }
  return (
    <>
      <p className={styles.text}>{shown.sentence}</p>
      <div className={styles.hours}>
        <DateTime
          kind="time"
          label={t.delivery}
          value={form.delivery}
          onChange={(value) => {
            onFieldChange('delivery', value)
          }}
          error={deliveryError()}
          ref={deliveryRef}
        />
        <DateTime
          kind="time"
          label={t.pickup}
          value={form.pickup}
          onChange={(value) => {
            onFieldChange('pickup', value)
          }}
          error={pickupError()}
          ref={pickupRef}
        />
      </div>
      {shown.reconfirmUntilHelp !== null && (
        <div className={styles.field}>
          <div className={styles.day}>
            <DateTime
              kind="date"
              label={t.reconfirmUntil}
              value={form.reconfirmUntil}
              onChange={(value) => {
                onFieldChange('reconfirmUntil', value)
              }}
              error={reconfirmUntilProblem()}
              ref={reconfirmUntilRef}
            />
          </div>
          <p className={styles.text}>{shown.reconfirmUntilHelp}</p>
        </div>
      )}
      {shown.consequences.map((consequence) => (
        <p key={consequence} className={styles.text}>
          {consequence}
        </p>
      ))}
    </>
  )
}
