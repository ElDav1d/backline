// The pictograms of contract-photo/pictograms/ that tell why a wanted is
// closed: check-disc.svg, clock.svg and dash.svg. They take the colour of the
// text around them.
export function CheckDisc() {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor">
      <path
        fillRule="evenodd"
        d="M10 1.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 1 0 0-17zM4.75 11.25l4.13 4.13 6.64-8.01-1.84-1.54-4.96 5.99-2.27-2.27z"
      />
    </svg>
  )
}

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
