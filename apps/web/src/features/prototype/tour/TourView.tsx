import type { Ref } from 'react'
import { Link } from 'ui/link'
import { PageBarTop } from 'ui/page-bar'
import { PageHeader } from 'ui/page-header'
import { LoadingKnob } from '@/shared/loading/LoadingKnob'
import { TabTitle } from '@/shared/tab-title/TabTitle'
import { texts } from '@/shared/texts/es'
import { PATHS } from '../model/paths'
import styles from '../views/prototype-page.module.css'

interface TourViewProps {
  onGo: (href: string) => void
  titleRef: Ref<HTMLHeadingElement>
}

const POINTS = [
  { href: PATHS.cover, name: 'cover' },
  { href: PATHS.board, name: 'board' },
  { href: PATHS.enter, name: 'enter' },
  { href: PATHS.register, name: 'register' },
  { href: PATHS.panel, name: 'panel' },
  { href: PATHS.withCode, name: 'code' },
] as const

// What to walk through in the prototype, point by point, and the loading
// indicator on its own, to look at it without waiting for anything.
export function TourView({ onGo, titleRef }: TourViewProps) {
  const t = texts.prototype.tour
  return (
    <div className={styles.screen}>
      <PageHeader href={PATHS.gigs} label={texts.brand.toGigs} />
      <main className={styles.landmark}>
        <TabTitle bar={t.title} />
        <PageBarTop title={t.title} titleRef={titleRef} />
        <div className={styles.body}>
          <p className={styles.text}>{t.intro}</p>
          <section className={styles.block}>
            <h2 className={styles.sectionTitle}>{t.loading.title}</h2>
            <p className={styles.text}>{t.loading.text}</p>
            <LoadingKnob size="page">{t.loading.sample}</LoadingKnob>
            <LoadingKnob>{t.loading.sample}</LoadingKnob>
          </section>
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>{t.points.title}</h2>
            <div className={styles.links}>
              {POINTS.map((point) => (
                <Link
                  key={point.name}
                  href={point.href}
                  onGo={() => {
                    onGo(point.href)
                  }}
                >
                  {t.points[point.name]}
                </Link>
              ))}
            </div>
          </section>
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>{t.accounts.title}</h2>
            <p className={styles.text}>{t.accounts.text}</p>
            <ul className={styles.list}>
              {t.accounts.list.map((account) => (
                <li key={account}>{account}</li>
              ))}
            </ul>
          </section>
        </div>
      </main>
    </div>
  )
}
