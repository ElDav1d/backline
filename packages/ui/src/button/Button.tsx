import type { Ref } from 'react'
import styles from './Button.module.css'

// The main action sends the form it is in; the secondary one does what it is
// told when pressed. The one of danger confirms what cannot be undone, in its
// own screen, and sends the form it is in as the main one does.
type ButtonProps = { children: string } & (
  | {
      variant: 'primary' | 'danger'
      type: 'button' | 'submit'
      waiting: boolean
      waitingLabel: string
      ref?: Ref<HTMLButtonElement>
    }
  | {
      variant: 'secondary'
      onPress: () => void
      waiting?: boolean
      waitingLabel?: string
      // The element that says what comes of pressing it.
      describedBy?: string
    }
)

function ariaDisabled(waiting: boolean | undefined) {
  if (!waiting) return undefined
  return 'true'
}

export function Button(props: ButtonProps) {
  const { children } = props
  if (props.variant === 'secondary') {
    const { onPress, waiting = false, waitingLabel = '', describedBy } = props
    return (
      <>
        <button
          type="button"
          className={styles.root}
          data-variant="secondary"
          aria-disabled={ariaDisabled(waiting)}
          aria-describedby={describedBy}
          onClick={() => {
            if (!waiting) onPress()
          }}
        >
          {waiting ? waitingLabel : children}
        </button>
        <span role="status" className={styles.status}>
          {waiting ? waitingLabel : ''}
        </span>
      </>
    )
  }
  const { type, waiting, waitingLabel, ref } = props
  return (
    <>
      <button
        ref={ref}
        type={type}
        className={styles.root}
        data-variant={props.variant}
        // `aria-disabled` keeps the focus on the button; it does not stop the
        // click, so the handler does.
        aria-disabled={ariaDisabled(waiting)}
        onClick={(event) => {
          if (waiting) event.preventDefault()
        }}
      >
        {waiting ? waitingLabel : children}
      </button>
      {/* Always in the page and empty before the wait: a region born with its
          text is not announced. */}
      <span role="status" className={styles.status}>
        {waiting ? waitingLabel : ''}
      </span>
    </>
  )
}
