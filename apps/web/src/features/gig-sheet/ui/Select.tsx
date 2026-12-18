import { useId, type Ref } from 'react'
import './Select.css'

interface SelectProps {
  label: string
  value: string
  onChange: (value: string) => void
  options: { value: string; label: string }[]
  ref?: Ref<HTMLSelectElement>
}

// The pictogram of contract-photo/pictograms/chevron.svg, turned 90° to point
// down. It takes the colour of the value.
function Chevron() {
  return (
    <svg
      className="select__chevron"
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

// A native `select`: it opens and is chosen with the keyboard and with a
// screen reader, and its open list is the one of the system.
export function Select({ label, value, onChange, options, ref }: SelectProps) {
  const id = useId()
  return (
    <div className="select">
      <label htmlFor={id} className="select__label">
        {label}
      </label>
      <div className="select__field">
        <select
          ref={ref}
          id={id}
          className="select__box"
          value={value}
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
    </div>
  )
}
