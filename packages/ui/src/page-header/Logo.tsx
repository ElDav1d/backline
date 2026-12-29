import styles from './Logo.module.css'
import {
  LOGO_LETTERS,
  LOGO_POINTER,
  LOGO_RING,
  LOGO_VIEW_BOX,
} from './logo-strokes'

// The drawing of the logo, with its colours as tokens.
export function Logo() {
  return (
    <svg className={styles.root} viewBox={LOGO_VIEW_BOX} aria-hidden="true">
      {LOGO_LETTERS.map((letter) => (
        <path key={letter} className={styles.ink} d={letter} />
      ))}
      <circle className={styles.face} cx="116.18" cy="51.2" r="42.68" />
      <path className={styles.ink} fillRule="evenodd" d={LOGO_RING} />
      <path className={styles.pointer} d={LOGO_POINTER} />
    </svg>
  )
}
