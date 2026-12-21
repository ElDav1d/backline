import { useId, type ReactNode, type Ref } from 'react'
import styles from './Option.module.css'

interface OptionGroupProps {
  // What is chosen, said so that a screen reader announces it.
  question: string
  // What is wrong with the choice, said under the group.
  error?: string
  children: ReactNode
}

// The pictogram of contract-photo/pictograms/cross.svg. It takes the colour of
// the text around it.
function Cross() {
  return (
    <svg
      className={styles.pictogram}
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2.5"
      aria-hidden="true"
    >
      <path d="M5 5l10 10M15 5 5 15" />
    </svg>
  )
}

// A group of options of which one is chosen: a `fieldset` with its question,
// which a screen reader says.
export function OptionGroup({ question, error, children }: OptionGroupProps) {
  const messageId = `${useId()}-message`
  const hasError = Boolean(error)
  const invalid = () => {
    if (!hasError) return undefined
    return true
  }
  const describedBy = () => {
    if (!hasError) return undefined
    return messageId
  }
  return (
    <fieldset
      className={styles.group}
      aria-invalid={invalid()}
      aria-describedby={describedBy()}
    >
      <legend className={styles.question}>{question}</legend>
      {children}
      {hasError && (
        <p id={messageId} className={styles.message}>
          <Cross />
          <span>{error}</span>
        </p>
      )}
    </fieldset>
  )
}

interface OptionProps {
  group: string
  label: string
  checked: boolean
  onChoose: () => void
  ref?: Ref<HTMLInputElement>
}

// One of the options of a group, pressed in the whole row. A native radio:
// the arrows move through the group.
export function Option({ group, label, checked, onChoose, ref }: OptionProps) {
  return (
    <label className={styles.root}>
      <input
        ref={ref}
        className={styles.input}
        type="radio"
        name={group}
        checked={checked}
        onChange={onChoose}
      />
      <span className={styles.control} aria-hidden="true" />
      <span className={styles.label}>{label}</span>
    </label>
  )
}
