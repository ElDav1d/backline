// The pictograms of contract-photo/pictograms/: check.svg, van.svg and
// dash.svg. They take the colour of the text around them.
export function Check() {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2.5"
    >
      <path d="M4 10.5 8.5 15l8-9.5" />
    </svg>
  )
}

export function Van() {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor">
      <path
        fillRule="evenodd"
        d="M13.5 5H1.5v9h17V9.5zM3.5 12V7h9.23l3.77 3.39V12z"
      />
      <circle cx="5.5" cy="15" r="2.2" />
      <circle cx="14.5" cy="15" r="2.2" />
    </svg>
  )
}

export function Dash() {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2.5"
    >
      <path d="M4 10h12" />
    </svg>
  )
}

// contract-photo/pictograms/clock.svg.
export function Clock() {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
    >
      <circle cx="10" cy="10" r="6.5" />
      <path d="M10 5.5V10l3.5 2" />
    </svg>
  )
}

// The pictogram of contract-photo/pictograms/megaphone.svg.
export function Megaphone() {
  return (
    <svg viewBox="0 0 20 20" fill="none">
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
