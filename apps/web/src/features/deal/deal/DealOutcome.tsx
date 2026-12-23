import { texts } from '@/shared/texts/es'
import { Option, OptionGroup } from 'ui/option'
import { TextField } from 'ui/text-field'
import type {
  OutcomeChoice,
  OutcomeForm,
  OutcomeProblems,
  OutcomeShown,
} from '../model/deal-outcome'
import { outcomeNoteLimit } from '../model/deal-outcome'
import styles from '../views/deal.module.css'

interface DealOutcomeProps {
  outcome: OutcomeShown
  form: OutcomeForm
  problems: OutcomeProblems | null
  onChoose: (choice: OutcomeChoice) => void
  onReasonChange: (reason: string, checked: boolean) => void
  onNoteChange: (note: string) => void
}

// The question of the day after the gig, in the page of the deal: whether the
// other party fulfilled it, and, if not, why. Without a screen to confirm.
export function DealOutcome({
  outcome,
  form,
  problems,
  onChoose,
  onReasonChange,
  onNoteChange,
}: DealOutcomeProps) {
  const t = texts.deal.outcome
  const choiceError = () => {
    if (problems?.choice !== true) return undefined
    return t.choiceMissing
  }
  const reasonsError = () => {
    if (problems?.reasons !== true) return undefined
    return t.reasonsMissing
  }
  const failed = form.choice === 'failed'
  return (
    <div className={styles.outcome}>
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>{outcome.question}</h2>
        <p className={styles.text}>{outcome.whatIs}</p>
      </section>
      <div className={styles.question}>
        <OptionGroup question={outcome.question} error={choiceError()}>
          <Option
            kind="radio"
            group="outcome"
            label={t.fulfilled}
            checked={form.choice === 'fulfilled'}
            onChoose={() => {
              onChoose('fulfilled')
            }}
          />
          <Option
            kind="radio"
            group="outcome"
            label={t.failed}
            checked={failed}
            onChoose={() => {
              onChoose('failed')
            }}
          />
        </OptionGroup>
      </div>
      {failed && (
        <div className={styles.reasons}>
          <OptionGroup question={t.reasonsQuestion} error={reasonsError()}>
            {outcome.reasons.map((reason) => (
              <Option
                key={reason.value}
                kind="checkbox"
                label={reason.label}
                checked={form.reasons.includes(reason.value)}
                onChange={(checked) => {
                  onReasonChange(reason.value, checked)
                }}
              />
            ))}
          </OptionGroup>
          <TextField
            variant="textarea"
            label={t.note}
            value={form.note}
            onChange={onNoteChange}
            maxLength={outcomeNoteLimit}
          />
        </div>
      )}
      <p className={styles.text}>{outcome.promise}</p>
    </div>
  )
}
