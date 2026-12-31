import { Knob } from '@/shared/knob/Knob'
import styles from './loading-knob.module.css'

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
      <span className={styles.knob}>
        <Knob position="sweeping" />
      </span>
      <span>{children}</span>
    </p>
  )
}
