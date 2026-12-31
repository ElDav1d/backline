import { useId, type Ref } from 'react'
import { Cross } from 'ui/pictograms'
import styles from './PasswordField.module.css'

interface PasswordFieldProps {
  label: string
  value: string
  onChange: (value: string) => void
  error?: string
  // A line under the box that says what the password needs.
  help?: string
  // A new password, or the one the person already has.
  autoComplete: 'new-password' | 'current-password'
  ref?: Ref<HTMLInputElement>
}

// PROTOTYPE (#563). The field of a password: the text field of the package
// does not hide what is written. It looks like it.
export function PasswordField({
  label,
  value,
  onChange,
  error,
  help,
  autoComplete,
  ref,
}: PasswordFieldProps) {
  const id = useId()
  const messageId = `${id}-message`
  const helpId = `${id}-help`
  const hasHelp = Boolean(help)
  const hasError = Boolean(error)
  const describedBy = [hasHelp && helpId, hasError && messageId]
    .filter((part) => part !== false)
    .join(' ')
  const invalid = () => {
    if (!hasError) return undefined
    return true
  }
  const describedByShown = () => {
    if (describedBy === '') return undefined
    return describedBy
  }
  return (
    <div className={styles.root}>
      <label htmlFor={id} className={styles.label}>
        {label}
      </label>
      <input
        id={id}
        ref={ref}
        className={styles.box}
        type="password"
        autoComplete={autoComplete}
        value={value}
        aria-invalid={invalid()}
        aria-describedby={describedByShown()}
        onChange={(event) => {
          onChange(event.target.value)
        }}
      />
      {hasHelp && (
        <p id={helpId} className={styles.help}>
          {help}
        </p>
      )}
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
