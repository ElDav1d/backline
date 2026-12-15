import './Button.css'

interface ButtonProps {
  variant: 'primary' | 'secondary'
  type?: 'button' | 'submit'
  onPress?: () => void
  waiting?: boolean
  waitingLabel: string
  children: string
}

export function Button({
  variant,
  type = 'button',
  onPress,
  waiting = false,
  waitingLabel,
  children,
}: ButtonProps) {
  return (
    <>
      <button
        type={type}
        className={`button button--${variant}`}
        // `aria-disabled` keeps the focus on the button; it does not stop the
        // click, so the handler does.
        aria-disabled={waiting ? 'true' : undefined}
        onClick={(event) => {
          if (waiting) {
            event.preventDefault()
            return
          }
          onPress?.()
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
