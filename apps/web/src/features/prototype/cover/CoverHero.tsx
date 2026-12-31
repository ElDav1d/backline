import type { Ref } from 'react'
import { texts } from '@/shared/texts/es'
import styles from './cover.module.css'

interface CoverHeroProps {
  titleRef: Ref<HTMLHeadingElement>
}

// The top of the cover: what the product is, said big.
export function CoverHero({ titleRef }: CoverHeroProps) {
  const t = texts.prototype.cover
  return (
    <div className={styles.hero}>
      <h1 className={styles.title} ref={titleRef} tabIndex={-1}>
        {t.title}
      </h1>
      <p className={styles.intro}>{t.intro}</p>
    </div>
  )
}
