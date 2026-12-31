import { Check, Cross, Dash } from 'ui/pictograms'
import { StatusLabel } from 'ui/status-label'
import { Knob } from '@/shared/knob/Knob'
import type { ReputationState } from '../model/panel-shown'
import styles from './prototype-page.module.css'

interface ReputationSaidProps {
  state: ReputationState
  // «De fiar», «Por conocer» or «En entredicho».
  word: string
  // What the state means, and anything else said under it.
  lines: readonly string[]
}

interface ReputationLabelProps {
  state: ReputationState
  word: string
}

const KNOB_POSITION = {
  trusted: 'high',
  unknown: 'middle',
  questioned: 'low',
} as const

function ReputationLabel({ state, word }: ReputationLabelProps) {
  if (state === 'trusted')
    return <StatusLabel level="solved" pictogram={<Check />} word={word} />
  if (state === 'questioned')
    return <StatusLabel level="pending" pictogram={<Cross />} word={word} />
  return <StatusLabel level="none" pictogram={<Dash />} word={word} />
}

// One state of the reputation: the knob at the 10, half way or at the 1, and
// next to it its word and what it means. The knob is a drawing: the word says
// it all.
export function ReputationSaid({ state, word, lines }: ReputationSaidProps) {
  return (
    <div className={styles.reputation}>
      <span className={styles.reputationKnob}>
        <Knob position={KNOB_POSITION[state]} />
      </span>
      <div className={styles.reputationSaid}>
        <ReputationLabel state={state} word={word} />
        {lines.map((line) => (
          <p key={line} className={styles.text}>
            {line}
          </p>
        ))}
      </div>
    </div>
  )
}
