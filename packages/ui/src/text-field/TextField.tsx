import { useId, type Ref } from 'react'
import styles from './TextField.module.css'

interface CommonProps {
  label: string
  value: string
  onChange: (value: string) => void
  error?: string
  placeholder?: string
  // The most it lets be written.
  maxLength?: number
  type?: 'email' | 'tel'
  autoComplete?: string
  // A line under the box that says what the field is for.
  help?: string
  // The currency of an amount, inside the box, on the right.
  suffix?: string
}

// The area of text is a `textarea`, and the rest are an `input`: the ref is
// of the element the variant is.
type TextFieldProps = CommonProps &
  (
    | { variant?: 'text' | 'amount' | 'code'; ref?: Ref<HTMLInputElement> }
    | { variant: 'textarea'; ref?: Ref<HTMLTextAreaElement> }
  )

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

export function TextField(props: TextFieldProps) {
  const {
    label,
    value,
    onChange,
    error,
    placeholder,
    maxLength,
    type,
    autoComplete,
    help,
    suffix,
  } = props
  const variant = props.variant ?? 'text'
  const id = useId()
  const messageId = `${id}-message`
  const helpId = `${id}-help`
  const isCode = variant === 'code'
  const describedBy = [help ? helpId : null, error ? messageId : null]
    .filter((part) => part !== null)
    .join(' ')
  const shared = {
    id,
    className: styles.box,
    placeholder,
    maxLength,
    value,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': describedBy === '' ? undefined : describedBy,
  }

  return (
    <div className={styles.root} data-variant={variant}>
      <label htmlFor={id} className={styles.label}>
        {label}
      </label>
      {props.variant === 'textarea' ? (
        <textarea
          {...shared}
          ref={props.ref}
          rows={3}
          onChange={(event) => {
            onChange(event.target.value)
          }}
        />
      ) : (
        <div className={styles.control}>
          <input
            {...shared}
            ref={props.ref}
            type={isCode || variant === 'amount' ? 'text' : (type ?? 'text')}
            inputMode={
              isCode ? 'numeric' : variant === 'amount' ? 'decimal' : undefined
            }
            autoComplete={isCode ? 'one-time-code' : autoComplete}
            onChange={(event) => {
              onChange(event.target.value)
            }}
          />
          {suffix === undefined ? null : (
            <span className={styles.suffix} aria-hidden="true">
              {suffix}
            </span>
          )}
        </div>
      )}
      {help ? (
        <p id={helpId} className={styles.help}>
          {help}
        </p>
      ) : null}
      {error ? (
        <p id={messageId} className={styles.message}>
          <Cross />
          <span>{error}</span>
        </p>
      ) : null}
    </div>
  )
}
