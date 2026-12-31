import styles from './knob.module.css'

// The strokes of the symbol of `contract-photo/brand/symbol.*.svg`: the knob
// of an amp, with its pointer at the 10.
const KNOB_VIEW_BOX = '0 0 100 100'
const KNOB_RING =
  'M0 50a50 50 0 1 0 100 0a50 50 0 1 0 -100 0ZM16.65 50a33.35 33.35 0 1 0 66.71 0a33.35 33.35 0 1 0 -66.71 0Z'
const KNOB_POINTER = 'M49.99 41.52L73.23 64.75L64.75 73.23L41.52 49.99Z'

interface KnobProps {
  // Where the pointer is: at the 1, half way, at the 10, or going from the 1
  // to the 10 and back while something is waited for.
  position: 'low' | 'middle' | 'high' | 'sweeping'
}

// PROTOTYPE (#563). The symbol of the brand as a knob that can be turned. It
// is a drawing: what it means is always said in words next to it.
export function Knob({ position }: KnobProps) {
  return (
    <svg
      className={styles.root}
      data-position={position}
      viewBox={KNOB_VIEW_BOX}
      aria-hidden="true"
    >
      <circle className={styles.face} cx="50" cy="50" r="41.7" />
      <path className={styles.ring} fillRule="evenodd" d={KNOB_RING} />
      <path className={styles.pointer} d={KNOB_POINTER} />
    </svg>
  )
}
