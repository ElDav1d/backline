import styles from './loading-knob.module.css'

// The strokes of the symbol of `contract-photo/brand/symbol.*.svg`: the knob
// of an amp, with its pointer at the 10.
const KNOB_VIEW_BOX = '0 0 100 100'
const KNOB_RING =
  'M0 50a50 50 0 1 0 100 0a50 50 0 1 0 -100 0ZM16.65 50a33.35 33.35 0 1 0 66.71 0a33.35 33.35 0 1 0 -66.71 0Z'
const KNOB_POINTER = 'M49.99 41.52L73.23 64.75L64.75 73.23L41.52 49.99Z'

interface LoadingKnobProps {
  // What is being waited for, said next to the knob.
  children: string
  // The big one, alone in the middle of a page that has nothing else yet.
  size?: 'line' | 'page'
}

// PROTOTYPE (#563). The wait: the symbol of the brand with its pointer going
// from the 1 to the 10 of a real knob, and back. It always goes with its
// text: whoever asked for less motion sees the knob still, at the 10.
export function LoadingKnob({ children, size = 'line' }: LoadingKnobProps) {
  return (
    <p className={styles.root} data-size={size}>
      <svg className={styles.knob} viewBox={KNOB_VIEW_BOX} aria-hidden="true">
        <circle className={styles.face} cx="50" cy="50" r="41.7" />
        <path className={styles.ring} fillRule="evenodd" d={KNOB_RING} />
        <path className={styles.pointer} d={KNOB_POINTER} />
      </svg>
      <span>{children}</span>
    </p>
  )
}
