import type { MouseEvent, ReactNode, Ref } from 'react'
import { Back } from '../pictograms/Pictograms'
import styles from './PageBar.module.css'

interface PageBarTopProps {
  title: string
  titleRef?: Ref<HTMLHeadingElement>
  back?: { href: string; name: string; onGo?: () => void }
}

interface PageBarBottomProps {
  // What the bar is, for a screen reader: «Acciones».
  label: string
  children: ReactNode
}

export function PageBarTop({ title, titleRef, back }: PageBarTopProps) {
  const followWith = () => {
    if (back?.onGo === undefined) return undefined
    return (event: MouseEvent) => {
      event.preventDefault()
      back.onGo?.()
    }
  }
  return (
    <div className={styles.top}>
      {back !== undefined && (
        <a className={styles.back} href={back.href} onClick={followWith()}>
          <span className={styles.pictogram}>
            <Back />
          </span>
          <span className={styles.name}>{back.name}</span>
        </a>
      )}
      {/* `tabIndex={-1}` lets the screen move the focus here from code. */}
      <h1 className={styles.title} ref={titleRef} tabIndex={-1}>
        {title}
      </h1>
    </div>
  )
}

// Under 1024px it sticks to the bottom of the window, after the whole content
// of the screen, so it covers nothing at any width or text size. The screen
// that uses it is a column at least as tall as the window.
export function PageBarBottom({ label, children }: PageBarBottomProps) {
  return (
    <div className={styles.bottom} role="group" aria-label={label}>
      <div className={styles.actions}>{children}</div>
    </div>
  )
}
