import './Notice.css'

interface NoticeProps {
  children?: string
}

// The cross of the error notice: the notice puts it, it does not come from
// outside. Drawn in the colour of the text.
function Cross() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2.5"
    >
      <path d="M5 5l10 10M15 5 5 15" />
    </svg>
  )
}

export function Notice({ children }: NoticeProps) {
  // The region is always in the page, so that a screen reader has it before
  // the text arrives.
  return (
    <div role="alert">
      {children ? (
        <div className="notice notice--error">
          <span className="notice__pictogram" aria-hidden="true">
            <Cross />
          </span>
          <p className="notice__text">{children}</p>
        </div>
      ) : null}
    </div>
  )
}
