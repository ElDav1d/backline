import './Button.css'

// The main action sends the form it is in; the secondary one does what it is
// told when pressed.
type ButtonProps = { children: string } & (
  | {
      variant: 'primary'
      type: 'button' | 'submit'
      waiting: boolean
      waitingLabel: string
    }
  | { variant: 'secondary'; onPress: () => void }
)

export function Button(props: ButtonProps) {
  const { children } = props
  if (props.variant === 'secondary') {
    const { onPress } = props
    return (
      <button
        type="button"
        className="button button--secondary"
        onClick={onPress}
      >
        {children}
      </button>
    )
  }
  const { type, waiting, waitingLabel } = props
  return (
    <>
      <button
        type={type}
        className="button button--primary"
        // `aria-disabled` keeps the focus on the button; it does not stop the
        // click, so the handler does.
        aria-disabled={waiting ? 'true' : undefined}
        onClick={(event) => {
          if (waiting) event.preventDefault()
        }}
      >
        {waiting ? waitingLabel : children}
      </button>
      {/* Always in the page and empty before the wait: a region born with its
          text is not announced. */}
      <span role="status" className="button__status">
        {waiting ? waitingLabel : ''}
      </span>
    </>
  )
}
