import type { Ref } from 'react'
import { TabTitle } from '@/shared/tab-title/TabTitle'
import { texts } from '@/shared/texts/es'
import { Link } from 'ui/link'
import { PageBarTop } from 'ui/page-bar'
import { PageHeader } from 'ui/page-header'
import styles from './reply.module.css'

interface ReplySentViewProps {
  // The address that was written, so that whoever got it wrong notices.
  email: string
  backHref: string
  titleRef: Ref<HTMLHeadingElement>
}

// The screen of contract-photo/reply-sent/reply-sent.md.
export function ReplySentView({
  email,
  backHref,
  titleRef,
}: ReplySentViewProps) {
  const t = texts.reply.sent
  return (
    <div className={styles.brandedScreen}>
      <PageHeader href="/" name={texts.brand.name} label={texts.brand.toGigs} />
      <TabTitle bar={t.title} />
      <PageBarTop title={t.title} titleRef={titleRef} />
      <main className={styles.body}>
        <p className={styles.lead}>{t.thanks}</p>
        <p className={styles.text}>
          {t.whatNext} <span className={styles.email}>{email}</span>
        </p>
        <p className={styles.text}>{t.meanwhile}</p>
        <div className={styles.links}>
          <Link href={backHref}>{t.back}</Link>
        </div>
      </main>
    </div>
  )
}
