import type { Ref } from 'react'
import { TabTitle } from '@/shared/tab-title/TabTitle'
import { texts } from '@/shared/texts/es'
import { Link } from 'ui/link'
import { PageBarTop } from 'ui/page-bar'
import { PageHeader } from 'ui/page-header'
import { PrivacyList } from './PrivacyList'
import { PrivacySection } from './PrivacySection'
import styles from './privacy.module.css'

interface PrivacyViewProps {
  titleRef: Ref<HTMLHeadingElement>
}

// What is done with a person's data. Anyone reads it, without identifying
// themselves. It has no photo yet: it is drawn with what there is.
export function PrivacyView({ titleRef }: PrivacyViewProps) {
  const t = texts.privacy.page
  return (
    <div className={styles.screen}>
      <PageHeader href="/" name={texts.brand.name} label={texts.brand.toGigs} />
      <main className={styles.landmark}>
        <TabTitle bar={t.title} />
        <PageBarTop title={t.title} titleRef={titleRef} />
        <div className={styles.body}>
          <p className={styles.text}>{t.intro}</p>
          <PrivacySection title={t.who.title}>
            <p className={styles.text}>{t.who.text}</p>
            <div className={styles.links}>
              <Link href={`mailto:${t.who.email}`}>{t.who.email}</Link>
            </div>
          </PrivacySection>
          <PrivacySection title={t.what.title}>
            <PrivacyList points={t.what.points} />
            <p className={styles.text}>{t.what.basis}</p>
            <p className={styles.text}>{t.what.required}</p>
          </PrivacySection>
          <PrivacySection title={t.others.title}>
            <p className={styles.text}>{t.others.text}</p>
          </PrivacySection>
          <PrivacySection title={t.howLong.title}>
            <PrivacyList points={t.howLong.points} />
          </PrivacySection>
          <PrivacySection title={t.providers.title}>
            <p className={styles.text}>{t.providers.text}</p>
          </PrivacySection>
          <PrivacySection title={t.rights.title}>
            <p className={styles.text}>{t.rights.text}</p>
          </PrivacySection>
          <PrivacySection title={t.browser.title}>
            <p className={styles.text}>{t.browser.text}</p>
          </PrivacySection>
          <p className={styles.text}>{t.updated}</p>
        </div>
      </main>
    </div>
  )
}
