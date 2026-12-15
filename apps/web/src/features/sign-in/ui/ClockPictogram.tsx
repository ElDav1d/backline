// The clock of contract-photo/pictograms/clock.svg, painted in the colour of
// the text around it. It takes its size from whoever places it.
export function ClockPictogram() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="10" cy="10" r="6.5" />
      <path d="M10 5.5V10l3.5 2" />
    </svg>
  )
}
