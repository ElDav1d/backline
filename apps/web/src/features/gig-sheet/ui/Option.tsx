import type { ReactNode } from 'react'
import styles from './Option.module.css'

interface OptionGroupProps {
  // What is chosen, said so that a screen reader announces it.
  question: string
  children: ReactNode
}

// A group of options of which one is chosen: a `fieldset` with its question,
// which a screen reader says.
export function OptionGroup({ question, children }: OptionGroupProps) {
  return (
    <fieldset className={styles.group}>
      <legend className={styles.question}>{question}</legend>
      {children}
    </fieldset>
  )
}

interface OptionProps {
  group: string
  label: string
  checked: boolean
  onChoose: () => void
}

// One of the options of a group, pressed in the whole row. A native radio:
// the arrows move through the group.
export function Option({ group, label, checked, onChoose }: OptionProps) {
  return (
    <label className={styles.root}>
      <input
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
