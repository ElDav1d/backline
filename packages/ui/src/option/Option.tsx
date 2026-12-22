import { useId, type ChangeEvent, type ReactNode, type Ref } from 'react'
import { Check, Cross } from '../pictograms/Pictograms'
import styles from './Option.module.css'

interface OptionGroupProps {
  // What is chosen, said so that a screen reader announces it.
  question: string
  // What is wrong with the choice, said under the group.
  error?: string
  children: ReactNode
}

// The group of options: a `fieldset` with its question, which a screen reader
// says, and the error of the group under the options.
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
          <span className={styles.pictogram}>
            <Cross />
          </span>
          <span>{error}</span>
        </p>
      )}
    </fieldset>
  )
}

// One of the options of a group, which is chosen alone, or a box that is
// ticked on its own. A radio needs the name of its group, and a box does not.
type OptionProps =
  | {
      kind: 'radio'
      group: string
      label: string
      checked: boolean
      onChoose: () => void
      ref?: Ref<HTMLInputElement>
    }
  | {
      kind: 'checkbox'
      label: string
      checked: boolean
      onChange: (checked: boolean) => void
    }

// An option pressed in the whole row, native: the arrows move through the
// radios of a group, and a box is ticked with the space bar
// (contract-photo/option/option.md).
export function Option(props: OptionProps) {
  const { kind, label, checked } = props
  const groupName = () => {
    if (props.kind === 'radio') return props.group
    return undefined
  }
  const inputRef = () => {
    if (props.kind === 'radio') return props.ref
    return undefined
  }
  const onChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (props.kind === 'radio') props.onChoose()
    else props.onChange(event.target.checked)
  }
  const isBox = kind === 'checkbox'
  return (
    <label className={styles.root}>
      <input
        ref={inputRef()}
        className={styles.input}
        type={kind}
        name={groupName()}
        checked={checked}
        onChange={onChange}
      />
      <span className={styles.control} data-kind={kind} aria-hidden="true">
        {isBox && (
          <span className={styles.mark}>
            <Check />
          </span>
        )}
      </span>
      <span className={styles.label}>{label}</span>
    </label>
  )
}
