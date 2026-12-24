import { useId, type Ref } from 'react'
import { Cross } from 'ui/pictograms'
import { Chevron } from 'ui/pictograms'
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
        <span className={styles.chevron}>
          <Chevron />
        </span>
      </div>
      {hasError && (
        <p id={messageId} className={styles.message}>
          <span className={styles.pictogram}>
            <Cross />
          </span>
          <span>{error}</span>
        </p>
      )}
    </div>
  )
}
