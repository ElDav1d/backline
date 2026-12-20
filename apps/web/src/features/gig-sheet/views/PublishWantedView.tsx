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
  const deadlineError =
    problems?.deadline === 'missing'
      ? t.deadlineMissing
      : problems?.deadline === 'out-of-range'
        ? t.deadlineOutOfRange
        : undefined
  return (
    <div className={styles.screen}>
      <PageHeader href="/" name={texts.brand.name} label={texts.brand.toGigs} />
      <PageBarTop title={t.title} titleRef={titleRef} back={back} />
      {unavailable === null && piece !== null ? (
        <form
          noValidate
          onSubmit={(event) => {
            event.preventDefault()
            onPublish()
          }}
        >
          <div className={styles.body}>
            <div className={styles.notice} ref={failedRef} tabIndex={-1}>
              <Notice kind="error">{failed ? t.failed : undefined}</Notice>
            </div>
            <section className={styles.section} aria-labelledby="wanted-what">
              <h2 id="wanted-what" className={styles.sectionTitle}>
                {t.whatSection}
              </h2>
              <p className={styles.lead}>{piece.name}</p>
              {piece.specs === null ? null : (
                <p className={styles.text}>{piece.specs}</p>
              )}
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
                error={deadlineError}
                ref={deadlineRef}
              />
              <p className={styles.text}>{t.deadlineHelp}</p>
            </section>
            <section className={styles.section} aria-labelledby="wanted-plan-b">
              <h2 id="wanted-plan-b" className={styles.sectionTitle}>
                {t.planBSection}
              </h2>
              <OptionGroup
                question={t.planBQuestion}
                error={problems?.planB ? t.planBMissing : undefined}
              >
                <Option
                  group="plan-b"
                  label={t.planBProvides}
                  checked={planB === 'provides'}
                  onChoose={() => {
                    onPlanBChange('provides')
                  }}
                  ref={planBRef}
                />
                {planB === 'provides' ? (
                  <Select
                    label={t.who}
                    value={who}
                    onChange={onWhoChange}
                    options={[{ value: '', label: t.chooseWho }, ...whoOptions]}
                    error={problems?.who ? t.whoMissing : undefined}
                    ref={whoRef}
                  />
                ) : null}
                <Option
                  group="plan-b"
                  label={t.planBOther}
                  checked={planB === 'other'}
                  onChoose={() => {
                    onPlanBChange('other')
                  }}
                />
                {planB === 'other' ? (
                  <TextField
                    label={t.playedWith}
                    value={playedWith}
                    onChange={onPlayedWithChange}
                    error={
                      problems?.playedWith ? t.playedWithMissing : undefined
                    }
                    ref={playedWithRef}
                  />
                ) : null}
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
      ) : (
        <div className={styles.body}>
          {unavailable === 'failed' ? (
            <Notice kind="error">{texts.gigSheet.open.failed}</Notice>
          ) : (
            <p className={styles.text}>{texts.gigSheet.open.loading}</p>
          )}
        </div>
      )}
    </div>
  )
}
