import type { ReactNode } from 'react'
import { Check } from 'ui/pictograms'
import styles from './Option.module.css'

interface OptionGroupProps {
  // What is chosen, said so that a screen reader announces it.
  question: string
  children: ReactNode
}

// A group of options: a `fieldset` with its question, which a screen reader
// says.
export function OptionGroup({ question, children }: OptionGroupProps) {
  return (
    <fieldset className={styles.group}>
      <legend className={styles.question}>{question}</legend>
      {children}
    </fieldset>
  )
}

interface OptionProps {
  label: string
  checked: boolean
  onChange: (checked: boolean) => void
}

// A box to tick, pressed in the whole row. A native checkbox.
export function Option({ label, checked, onChange }: OptionProps) {
  return (
    <label className={styles.root}>
      <input
        className={styles.input}
        type="checkbox"
        checked={checked}
        onChange={(event) => {
          onChange(event.target.checked)
        }}
      />
      <span className={styles.control} aria-hidden="true">
        <span className={styles.mark}>
          <Check />
        </span>
      </span>
      <span className={styles.label}>{label}</span>
    </label>
  )
}
