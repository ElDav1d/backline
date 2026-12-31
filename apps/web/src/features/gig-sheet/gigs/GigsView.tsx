import type { Ref } from 'react'
import { TabTitle } from '@/shared/tab-title/TabTitle'
import { LoadingKnob } from '@/shared/loading/LoadingKnob'
import { texts } from '@/shared/texts/es'
import { PRIVACY_PATH } from '@/shared/privacy/privacy-path'
import { Button } from 'ui/button'
import { Link } from 'ui/link'
import { Notice } from 'ui/notice'
import { PageBarBottom, PageBarTop } from 'ui/page-bar'
import { PageHeader } from 'ui/page-header'
import type { GigsShown } from '../model/gigs-shown'
import { ButtonLink } from '../ui/ButtonLink'
import styles from './gigs.module.css'
import { GigsBody } from './GigsBody'

interface GigsViewProps {
  // `null` while it is read or when it could not be.
  gigs: GigsShown | null
  loading: boolean
  failed: boolean
  // Where the form to add a gig is.
  addHref: string
  onTryAgain: () => void
  onGo: (href: string) => void
  titleRef: Ref<HTMLHeadingElement>
}

export function GigsView({
  gigs,
  loading,
  failed,
  addHref,
  onTryAgain,
  onGo,
  titleRef,
}: GigsViewProps) {
  const t = texts.gigs
  const failedMessage = () => {
    if (!failed) return undefined
    return t.failed
  }
  const goToAdd = () => {
    onGo(addHref)
  }
  return (
    <div className={styles.screen}>
      <PageHeader href="/" label={texts.brand.toGigs} />
      <main className={styles.landmark}>
        <TabTitle bar={t.title} />
        <PageBarTop title={t.title} titleRef={titleRef} />
        <div className={styles.main}>
          <div className={styles.body}>
            <div className={styles.notice}>
              <Notice kind="error">{failedMessage()}</Notice>
            </div>
            {loading && <LoadingKnob>{t.loading}</LoadingKnob>}
            {failed && (
              <div className={styles.actions}>
                <Button variant="secondary" onPress={onTryAgain}>
                  {t.tryAgain}
                </Button>
              </div>
            )}
            {gigs !== null && <GigsBody gigs={gigs} onGo={onGo} />}
            <div className={styles.links}>
              <Link
                href={PRIVACY_PATH}
                onGo={() => {
                  onGo(PRIVACY_PATH)
                }}
              >
                {texts.privacy.link}
              </Link>
            </div>
          </div>
          {gigs !== null && (
            <PageBarBottom label={texts.pageBar.actions}>
              <ButtonLink primary href={addHref} onGo={goToAdd}>
                {t.add}
              </ButtonLink>
            </PageBarBottom>
          )}
        </div>
      </main>
    </div>
  )
}
