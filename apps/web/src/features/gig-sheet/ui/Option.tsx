import type { ReactNode } from 'react'
import './Option.css'

interface OptionGroupProps {
  // What is chosen, said so that a screen reader announces it.
  question: string
  children: ReactNode
}

// A group of options of which one is chosen: a `fieldset` with its question,
// which a screen reader says.
export function OptionGroup({ question, children }: OptionGroupProps) {
  return (
    <fieldset className="option-group">
      <legend className="option-group__question">{question}</legend>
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
    <label className="option">
      <input
        className="option__input"
        type="radio"
        name={group}
        checked={checked}
        onChange={onChoose}
      />
      <span className="option__control" aria-hidden="true" />
      <span className="option__label">{label}</span>
    </label>
  )
}
