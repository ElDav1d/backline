import type { HTMLInputAutoCompleteAttribute, Ref } from 'react'
import styles from './TextField.module.css'

// What the box of any variant carries.
export interface Shared {
  id: string
  className: string | undefined
  placeholder: string | undefined
  maxLength: number | undefined
  value: string
  'aria-invalid': boolean | undefined
  'aria-describedby': string | undefined
}

interface TextAreaProps {
  shared: Shared
  inputRef: Ref<HTMLTextAreaElement> | undefined
  onChange: (value: string) => void
}

// The box of the `textarea` variant.
export function TextArea({ shared, inputRef, onChange }: TextAreaProps) {
  return (
    <textarea
      {...shared}
      ref={inputRef}
      rows={3}
      onChange={(event) => {
        onChange(event.target.value)
      }}
    />
  )
}

interface InputBoxProps {
  shared: Shared
  inputRef: Ref<HTMLInputElement> | undefined
  type: string
  inputMode: 'numeric' | 'decimal' | undefined
  autoComplete: HTMLInputAutoCompleteAttribute | undefined
  // The currency of an amount, inside the box, on the right.
  suffix: string | undefined
  onChange: (value: string) => void
}

// The box of the other variants, with the suffix of an amount inside it.
export function InputBox({
  shared,
  inputRef,
  type,
  inputMode,
  autoComplete,
  suffix,
  onChange,
}: InputBoxProps) {
  const hasSuffix = suffix !== undefined
  return (
    <div className={styles.control}>
      <input
        {...shared}
        ref={inputRef}
        type={type}
        inputMode={inputMode}
        autoComplete={autoComplete}
        onChange={(event) => {
          onChange(event.target.value)
        }}
      />
      {hasSuffix && (
        <span className={styles.suffix} aria-hidden="true">
          {suffix}
        </span>
      )}
    </div>
  )
}
