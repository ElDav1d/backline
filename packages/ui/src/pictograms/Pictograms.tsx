// The pictograms of contract-photo/pictograms/ that more than one journey, or
// a component of this package, draws: back.svg, check.svg, check-disc.svg,
// chevron.svg, clock.svg, cross.svg, dash.svg and offline.svg. They take the colour of the text around
// them and the size of whoever places them, and a screen reader skips them: what they say is
// always written beside them.

export function Back() {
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
      <path d="M9 4 3 10l6 6M3.5 10H17" />
    </svg>
  )
}

export function Check() {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2.5"
      aria-hidden="true"
    >
      <path d="M4 10.5 8.5 15l8-9.5" />
    </svg>
  )
}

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

export function Clock() {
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
      <circle cx="10" cy="10" r="6.5" />
      <path d="M10 5.5V10l3.5 2" />
    </svg>
  )
}

export function Cross() {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2.5"
      aria-hidden="true"
    >
      <path d="M5 5l10 10M15 5 5 15" />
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
      aria-hidden="true"
    >
      <path d="M4 10h12" />
    </svg>
  )
}

// The pictogram of contract-photo/pictograms/check-disc.svg, which tells that
// something was agreed or solved.
export function CheckDisc() {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
      <path
        fillRule="evenodd"
        d="M10 1.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 1 0 0-17zM4.75 11.25l4.13 4.13 6.64-8.01-1.84-1.54-4.96 5.99-2.27-2.27z"
      />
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
