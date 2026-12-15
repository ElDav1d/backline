import './Button.css'

type ButtonProps = {
  type?: 'button' | 'submit'
  onPress?: () => void
  children: string
} & (
  | { variant: 'primary'; waiting: boolean; waitingLabel: string }
  | { variant: 'secondary' }
)

export function Button(props: ButtonProps) {
  const { type = 'button', onPress, children } = props
  if (props.variant === 'secondary') {
    return (
      <button
        type={type}
        className="button button--secondary"
        onClick={() => {
          onPress?.()
        }}
      >
        {children}
      </button>
    )
  }
  const { waiting, waitingLabel } = props
  return (
    <>
      <button
        type={type}
        className="button button--primary"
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
