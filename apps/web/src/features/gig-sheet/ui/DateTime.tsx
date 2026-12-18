import { useId, type Ref } from 'react'
import './DateTime.css'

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
      className="date-time__pictogram"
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

  return (
    <div className={`date-time date-time--${kind}`}>
      <label htmlFor={id} className="date-time__label">
        {label}
      </label>
      <input
        ref={ref}
        id={id}
        className="date-time__box"
        type={kind}
        value={value}
        onChange={(event) => {
          onChange(event.target.value)
        }}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? messageId : undefined}
      />
      {error ? (
        <p id={messageId} className="date-time__message">
          <Cross />
          <span>{error}</span>
        </p>
      ) : null}
    </div>
  )
}
