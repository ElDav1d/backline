// The pictograms of contract-photo/pictograms/ that only this journey draws:
// chevron.svg, megaphone.svg, offline.svg and van.svg. They take the colour of the text
// around them and the size of whoever places them, and a screen reader skips
// them. The ones that more than one journey draws are in `ui/pictograms`.

export function Van() {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
      <path
        fillRule="evenodd"
        d="M13.5 5H1.5v9h17V9.5zM3.5 12V7h9.23l3.77 3.39V12z"
      />
      <circle cx="5.5" cy="15" r="2.2" />
      <circle cx="14.5" cy="15" r="2.2" />
    </svg>
  )
}

// The pictogram of contract-photo/pictograms/megaphone.svg.
export function Megaphone() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        fill="currentColor"
        fillRule="evenodd"
        d="M13.22 2.12 2.25 10.42 3.49 14.22 17.24 14.48zM4.95 12.25 4.59 11.16 12.19 5.41 14.47 12.43z"
      />
      <path
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        d="M7.22 14.37 8.45 18.18"
      />
    </svg>
  )
}

// contract-photo/pictograms/chevron.svg.
export function Chevron() {
  return (
    <svg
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

// contract-photo/pictograms/offline.svg: without signal.
export function Offline() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        fill="currentColor"
        d="M3 13h3v4H3zM7.5 10.33l3 3V17h-3zM12 6h3v6.17l-3-3zM12 14.83 14.17 17H12z"
      />
      <path
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M3.5 3.5l13 13"
      />
    </svg>
  )
}
