import { useId, type Ref } from 'react'
import './TextField.css'

interface TextFieldProps {
  label: string
  variant?: 'text' | 'code'
  value: string
  onChange: (value: string) => void
  error?: string
  placeholder?: string
  type?: 'text' | 'email'
  autoComplete?: string
  ref?: Ref<HTMLInputElement>
  name?: string
}

// The pictogram of contract-photo/pictograms/cross.svg. It takes the colour of
// the text around it.
function Cross() {
  return (
    <svg
      className="text-field__pictogram"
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

export function TextField({
  label,
  variant = 'text',
  value,
  onChange,
  error,
  placeholder,
  type = 'text',
  autoComplete,
  ref,
  name,
}: TextFieldProps) {
  const id = useId()
  const messageId = `${id}-message`
  const isCode = variant === 'code'

  return (
    <div className={`text-field text-field--${variant}`}>
      <label htmlFor={id} className="text-field__label">
        {label}
      </label>
      <input
        ref={ref}
        id={id}
        name={name}
        className="text-field__box"
        type={isCode ? 'text' : type}
        inputMode={isCode ? 'numeric' : undefined}
        autoComplete={isCode ? 'one-time-code' : autoComplete}
        maxLength={isCode ? 6 : undefined}
        placeholder={placeholder}
        value={value}
        onChange={(event) => {
          onChange(event.target.value)
        }}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? messageId : undefined}
      />
      {error ? (
        <p id={messageId} className="text-field__message">
          <Cross />
          <span>{error}</span>
        </p>
      ) : null}
    </div>
  )
}
