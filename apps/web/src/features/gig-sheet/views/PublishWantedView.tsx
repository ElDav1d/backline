import type { Ref } from 'react'
import { texts } from '@/shared/texts/es'
import { Button } from 'ui/button'
import { Notice } from 'ui/notice'
import { PageBarBottom, PageBarTop } from 'ui/page-bar'
import { PageHeader } from 'ui/page-header'
import { TextField } from 'ui/text-field'
import type { PlanBKind, WantedProblems } from '../model/wanted-form'
import { DateTime } from '../ui/DateTime'
import { Option, OptionGroup } from '../ui/Option'
import { Select } from '../ui/Select'
import styles from './gig-sheet-page.module.css'

// What the sheet already knows of the piece, shown and not asked again.
export interface WantedPieceShown {
  name: string
  specs: string | null
  // The day, the venue and the city, already written for the screen.
  where: string
}

interface PublishWantedViewProps {
  piece: WantedPieceShown | null
  back: { href: string; name: string; onGo: () => void }
  // The sheet cannot be shown until it is read.
  unavailable: 'loading' | 'failed' | null
  deadline: string
  planB: PlanBKind | null
  who: string
  whoOptions: { value: string; label: string }[]
  playedWith: string
  // What is wrong, once the person tried to publish.
  problems: WantedProblems | null
  waiting: boolean
  failed: boolean
  onDeadlineChange: (deadline: string) => void
  onPlanBChange: (planB: PlanBKind) => void
  onWhoChange: (who: string) => void
  onPlayedWithChange: (playedWith: string) => void
  onPublish: () => void
  titleRef: Ref<HTMLHeadingElement>
  failedRef: Ref<HTMLDivElement>
  deadlineRef: Ref<HTMLInputElement>
  planBRef: Ref<HTMLInputElement>
  whoRef: Ref<HTMLSelectElement>
  playedWithRef: Ref<HTMLInputElement>
}

export function PublishWantedView({
  piece,
  back,
  unavailable,
  deadline,
  planB,
  who,
  whoOptions,
  playedWith,
  problems,
  waiting,
  failed,
  onDeadlineChange,
  onPlanBChange,
  onWhoChange,
  onPlayedWithChange,
  onPublish,
  titleRef,
  failedRef,
  deadlineRef,
  planBRef,
  whoRef,
  playedWithRef,
}: PublishWantedViewProps) {
  const t = texts.gigSheet.publish
  const deadlineError = () => {
    if (problems?.deadline === 'missing') return t.deadlineMissing
    if (problems?.deadline === 'out-of-range') return t.deadlineOutOfRange
    return undefined
  }
  const failedMessage = () => {
    if (!failed) return undefined
    return t.failed
  }
  const planBError = () => {
    if (!problems?.planB) return undefined
    return t.planBMissing
  }
  const whoError = () => {
    if (!problems?.who) return undefined
    return t.whoMissing
  }
  const playedWithError = () => {
    if (!problems?.playedWith) return undefined
    return t.playedWithMissing
  }
  const whoOptionsWithPrompt = [
    { value: '', label: t.chooseWho },
    ...whoOptions,
  ]
  const asksWho = planB === 'provides'
  const asksPlayedWith = planB === 'other'
  const unavailableBody = () => {
    if (unavailable === 'failed') {
      return <Notice kind="error">{texts.gigSheet.open.failed}</Notice>
    }
    return <p className={styles.text}>{texts.gigSheet.open.loading}</p>
  }
  const screenBody = () => {
    if (unavailable !== null || piece === null) {
      return <div className={styles.body}>{unavailableBody()}</div>
    }
    const hasSpecs = piece.specs !== null
    return (
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          onPublish()
        }}
      >
        <div className={styles.body}>
          <div className={styles.notice} ref={failedRef} tabIndex={-1}>
            <Notice kind="error">{failedMessage()}</Notice>
          </div>
          <section className={styles.section} aria-labelledby="wanted-what">
            <h2 id="wanted-what" className={styles.sectionTitle}>
              {t.whatSection}
            </h2>
            <p className={styles.lead}>{piece.name}</p>
            {hasSpecs && <p className={styles.text}>{piece.specs}</p>}
            <p className={styles.text}>{piece.where}</p>
            <p className={styles.text}>{t.whoSees}</p>
          </section>
          <section className={styles.section} aria-labelledby="wanted-until">
            <h2 id="wanted-until" className={styles.sectionTitle}>
              {t.untilSection}
            </h2>
            <DateTime
              kind="date"
              label={t.deadline}
              value={deadline}
              onChange={onDeadlineChange}
              error={deadlineError()}
              ref={deadlineRef}
            />
            <p className={styles.text}>{t.deadlineHelp}</p>
          </section>
          <section className={styles.section} aria-labelledby="wanted-plan-b">
            <h2 id="wanted-plan-b" className={styles.sectionTitle}>
              {t.planBSection}
            </h2>
            <OptionGroup question={t.planBQuestion} error={planBError()}>
              <Option
                group="plan-b"
                label={t.planBProvides}
                checked={planB === 'provides'}
                onChoose={() => {
                  onPlanBChange('provides')
                }}
                ref={planBRef}
              />
              {asksWho && (
                <Select
                  label={t.who}
                  value={who}
                  onChange={onWhoChange}
                  options={whoOptionsWithPrompt}
                  error={whoError()}
                  ref={whoRef}
                />
              )}
              <Option
                group="plan-b"
                label={t.planBOther}
                checked={planB === 'other'}
                onChoose={() => {
                  onPlanBChange('other')
                }}
              />
              {asksPlayedWith && (
                <TextField
                  label={t.playedWith}
                  value={playedWith}
                  onChange={onPlayedWithChange}
                  error={playedWithError()}
                  ref={playedWithRef}
                />
              )}
            </OptionGroup>
          </section>
        </div>
        <PageBarBottom label={texts.pageBar.actions}>
          <Button
            variant="primary"
            type="submit"
            waiting={waiting}
            waitingLabel={t.publishing}
          >
            {t.publish}
          </Button>
        </PageBarBottom>
      </form>
    )
  }
  return (
    <div className={styles.screen}>
      <PageHeader href="/" name={texts.brand.name} label={texts.brand.toGigs} />
      <PageBarTop title={t.title} titleRef={titleRef} back={back} />
      {screenBody()}
    </div>
  )
}
