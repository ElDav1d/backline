import { useId, type Ref } from 'react'
import { Cross } from '../pictograms/Pictograms'
import styles from './DateTime.module.css'

// A day or a time: the fields of the system, with their label above and their
// error under them. The component of contract-photo/date-time/date-time.md.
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
  // Empty, it shows its format in the colour of an example.
  const shown = value === '' ? 'empty' : 'filled'

  return (
    <div className={styles.root} data-kind={kind} data-value={shown}>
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
          <span className={styles.pictogram}>
            <Cross />
          </span>
          <span>{error}</span>
        </p>
      )}
    </div>
  )
}
