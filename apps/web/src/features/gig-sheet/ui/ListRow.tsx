import type { ReactNode } from 'react'
import './ListRow.css'

interface ListRowProps {
  title: string
  // Where the row leads to. The whole row is its target.
  href: string
  onGo?: () => void
  datum: string
  // The state of the thing, already painted.
  label: ReactNode
}

// The pictogram of contract-photo/pictograms/chevron.svg.
function Chevron() {
  return (
    <svg
      className="list-row__chevron"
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

// A row of a list that leads to another page. The list is the `ul` of whoever
// uses it.
export function ListRow({ title, href, onGo, datum, label }: ListRowProps) {
  return (
    <li className="list-row">
      <div className="list-row__line">
        <a
          className="list-row__title"
          href={href}
          onClick={
            onGo === undefined
              ? undefined
              : (event) => {
                  event.preventDefault()
                  onGo()
                }
          }
        >
          {title}
        </a>
        <Chevron />
      </div>
      <div className="list-row__line list-row__line--datum">
        <span className="list-row__datum">{datum}</span>
        {label}
      </div>
    </li>
  )
}
