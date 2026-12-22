import { useId, type Ref } from 'react'
import styles from './DateTime.module.css'

interface DateTimeProps {
  kind: 'date' | 'time'
  label: string
  // The day as `2030-02-01` and the time as `21:30`, which is what the fields
  // of the system give and take.
  value: string
  onChange: (value: string) => void
  error?: string
  ref?: Ref<HTMLInputElement>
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

export function DateTime({
  kind,
  label,
  value,
  onChange,
  error,
  ref,
}: DateTimeProps) {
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
    <div className={styles.root} data-kind={kind}>
      <label htmlFor={id} className={styles.label}>
        {label}
      </label>
      <input
        ref={ref}
        id={id}
        className={styles.box}
        type={kind}
        value={value}
        onChange={(event) => {
          onChange(event.target.value)
        }}
        aria-invalid={invalid()}
        aria-describedby={describedBy()}
      />
      {hasError && (
        <p id={messageId} className={styles.message}>
          <Cross />
          <span>{error}</span>
        </p>
      )}
    </div>
  )
}
