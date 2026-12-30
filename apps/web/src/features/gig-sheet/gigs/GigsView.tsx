import type { Ref } from 'react'
import { TabTitle } from '@/shared/tab-title/TabTitle'
import { texts } from '@/shared/texts/es'
import { PRIVACY_PATH } from '@/shared/privacy/privacy-path'
import { SignOut } from '@/shared/sign-out/SignOut'
import type { SigningOut } from '@/shared/sign-out/useSignOut'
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
  // The way out of the session, once it is known that there is one.
  signingOut: SigningOut
  titleRef: Ref<HTMLHeadingElement>
  failedRef: Ref<HTMLDivElement>
}

export function GigsView({
  gigs,
  loading,
  failed,
  addHref,
  onTryAgain,
  onGo,
  signingOut,
  titleRef,
  failedRef,
}: GigsViewProps) {
  const t = texts.gigs
  const failedMessage = () => {
    if (signingOut.failed) return texts.signOut.failed
    if (failed) return t.failed
    return undefined
  }
  const canSignOut = gigs !== null || failed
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
            <div className={styles.notice} ref={failedRef} tabIndex={-1}>
              <Notice kind="error">{failedMessage()}</Notice>
            </div>
            {loading && <p className={styles.text}>{t.loading}</p>}
            {failed && (
              <div className={styles.actions}>
                <Button variant="secondary" onPress={onTryAgain}>
                  {t.tryAgain}
                </Button>
              </div>
            )}
            {gigs !== null && <GigsBody gigs={gigs} onGo={onGo} />}
            {canSignOut && (
              <div className={styles.signOut}>
                <SignOut
                  waiting={signingOut.waiting}
                  onSignOut={signingOut.onSignOut}
                />
              </div>
            )}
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
