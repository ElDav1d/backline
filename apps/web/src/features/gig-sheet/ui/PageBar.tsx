import type { ReactNode, Ref } from 'react'
import './PageBar.css'

interface PageBarTopProps {
  title: string
  titleRef?: Ref<HTMLHeadingElement>
  back?: { href: string; name: string; onGo?: () => void }
}

interface PageBarBottomProps {
  children: ReactNode
}

// The pictogram of contract-photo/pictograms/back.svg. It takes the colour of
// the text around it.
function Back() {
  return (
    <svg
      className="page-bar__pictogram"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
      aria-hidden="true"
    >
      <path d="M9 4 3 10l6 6M3.5 10H17" />
    </svg>
  )
}

export function PageBarTop({ title, titleRef, back }: PageBarTopProps) {
  return (
    <div className="page-bar-top">
      {back ? (
        <a
          className="page-bar-top__back"
          href={back.href}
          onClick={
            back.onGo === undefined
              ? undefined
              : (event) => {
                  event.preventDefault()
                  back.onGo?.()
                }
          }
        >
          <Back />
          <span className="page-bar-top__name">{back.name}</span>
        </a>
      ) : null}
      {/* `tabIndex={-1}` lets the screen move the focus here from code. */}
      <h1 className="page-bar-top__title" ref={titleRef} tabIndex={-1}>
        {title}
      </h1>
    </div>
  )
}

// Under 1024px it sticks to the bottom of the window, after the whole content
// of the screen, so it covers nothing at any width or text size. The screen
// that uses it is a column at least as tall as the window.
export function PageBarBottom({ children }: PageBarBottomProps) {
  return (
    <div className="page-bar-bottom">
      <div className="page-bar-bottom__actions">{children}</div>
    </div>
  )
}
