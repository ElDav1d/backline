import { useId, type Ref } from 'react'
import styles from './Select.module.css'

interface SelectProps {
  label: string
  value: string
  onChange: (value: string) => void
  options: { value: string; label: string }[]
  error?: string
  // The person cannot change it, as a field that the API would refuse.
  disabled?: boolean
  ref?: Ref<HTMLSelectElement>
}

// The pictogram of contract-photo/pictograms/chevron.svg, turned 90° to point
// down. It takes the colour of the value.
function Chevron() {
  return (
    <svg
      className={styles.chevron}
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
      aria-hidden="true"
    >
      <path d="m7.5 4 6 6-6 6" />
    </svg>
  )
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

// A native `select`: it opens and is chosen with the keyboard and with a
// screen reader, and its open list is the one of the system.
export function Select({
  label,
  value,
  onChange,
  options,
  error,
  disabled = false,
  ref,
}: SelectProps) {
  const id = useId()
  const messageId = `${id}-message`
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
    <div className={styles.root}>
      <label htmlFor={id} className={styles.label}>
        {label}
      </label>
      <div className={styles.field}>
        <select
          ref={ref}
          id={id}
          className={styles.box}
          value={value}
          disabled={disabled}
          aria-invalid={invalid()}
          aria-describedby={describedBy()}
          onChange={(event) => {
            onChange(event.target.value)
          }}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <Chevron />
      </div>
      {hasError && (
        <p id={messageId} className={styles.message}>
          <Cross />
          <span>{error}</span>
        </p>
      )}
    </div>
  )
}
