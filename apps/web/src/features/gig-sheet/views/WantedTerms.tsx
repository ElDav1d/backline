import type { Ref } from 'react'
import { texts } from '@/shared/texts/es'
import { TextField } from 'ui/text-field'
import type { PlanBKind, WantedProblems } from '../model/wanted-form'
import { DateTime } from '../ui/DateTime'
import { Option, OptionGroup } from 'ui/option'
import { Select } from '../ui/Select'
import styles from './gig-sheet-page.module.css'

interface WantedTermsProps {
  deadline: string
  planB: PlanBKind | null
  who: string
  whoOptions: { value: string; label: string }[]
  playedWith: string
  // What is wrong, once the person tried to send it.
  problems: WantedProblems | null
  onDeadlineChange: (deadline: string) => void
  onPlanBChange: (planB: PlanBKind) => void
  onWhoChange: (who: string) => void
  onPlayedWithChange: (playedWith: string) => void
  deadlineRef: Ref<HTMLInputElement>
  planBRef: Ref<HTMLInputElement>
  whoRef: Ref<HTMLSelectElement>
  playedWithRef: Ref<HTMLInputElement>
}

// Until when a wanted admits replies and its plan B: the two sections that
// publishing a wanted and changing it share.
export function WantedTerms({
  deadline,
  planB,
  who,
  whoOptions,
  playedWith,
  problems,
  onDeadlineChange,
  onPlanBChange,
  onWhoChange,
  onPlayedWithChange,
  deadlineRef,
  planBRef,
  whoRef,
  playedWithRef,
}: WantedTermsProps) {
  const t = texts.gigSheet.publish
  const deadlineError = () => {
    if (problems?.deadline === 'missing') return t.deadlineMissing
    if (problems?.deadline === 'out-of-range') return t.deadlineOutOfRange
    return undefined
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
  return (
    <>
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
            kind="radio"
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
            kind="radio"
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
    </>
  )
}
