import type { Ref } from 'react'
import { PrivacyNotice } from '@/shared/privacy/PrivacyNotice'
import { TabTitle } from '@/shared/tab-title/TabTitle'
import { texts } from '@/shared/texts/es'
import { Button } from 'ui/button'
import { Notice } from 'ui/notice'
import { PageBarBottom, PageBarTop } from 'ui/page-bar'
import { PageHeader } from 'ui/page-header'
import type { CopyUnavailable } from '../model/copy-shown'
import type { GigForm, GigProblems } from '../model/gig-sheet-form'
import { GigFields } from '../views/GigFields'
import { Unavailable } from '../views/Unavailable'
import styles from '../views/gig-sheet-page.module.css'

interface CopyGigSheetViewProps {
  back: { href: string; name: string; onGo: () => void }
  // Nothing is copied until the sheet is read and lets the person do it.
  unavailable: CopyUnavailable | null
  form: GigForm
  onFieldChange: (field: keyof GigForm, value: string) => void
  onCopy: () => void
  onGo: (href: string) => void
  // Which fields are missing or wrong, once the person has tried to copy it.
  problems: GigProblems
  waiting: boolean
  failed: boolean
  titleRef: Ref<HTMLHeadingElement>
  failedRef: Ref<HTMLDivElement>
  dateRef: Ref<HTMLInputElement>
  venueRef: Ref<HTMLInputElement>
  cityRef: Ref<HTMLInputElement>
  contactPhoneRef: Ref<HTMLInputElement>
}

// Provisional: there is no photo of this screen yet (#559). It is the one that
// adds a gig, without its bands.
export function CopyGigSheetView({
  back,
  unavailable,
  form,
  onFieldChange,
  onCopy,
  onGo,
  problems,
  waiting,
  failed,
  titleRef,
  failedRef,
  dateRef,
  venueRef,
  cityRef,
  contactPhoneRef,
}: CopyGigSheetViewProps) {
  const t = texts.gigSheet.copy
  const failedMessage = () => {
    if (!failed) return undefined
    return t.failed
  }
  const isUnavailable = unavailable !== null
  const refused = unavailable === 'refused'
  return (
    <div className={styles.screen}>
      <PageHeader href="/" label={texts.brand.toGigs} />
      <main className={styles.landmark}>
        <TabTitle bar={t.title} />
        <PageBarTop title={t.title} titleRef={titleRef} back={back} />
        {isUnavailable && (
          <div className={styles.body}>
            {!refused && <Unavailable failed={unavailable === 'failed'} />}
            {/* In the page before its text, so that a screen reader says it. */}
            <p className={styles.text} role="status">
              {refused && t.onlyOrganizer}
            </p>
          </div>
        )}
        {!isUnavailable && (
          <form
            noValidate
            onSubmit={(event) => {
              event.preventDefault()
              onCopy()
            }}
          >
            <div className={styles.body}>
              <div className={styles.notice} ref={failedRef} tabIndex={-1}>
                <Notice kind="error">{failedMessage()}</Notice>
              </div>
              <p className={styles.text}>{t.whatComes}</p>
              <GigFields
                form={form}
                onFieldChange={onFieldChange}
                problems={problems}
                dateRef={dateRef}
                venueRef={venueRef}
                cityRef={cityRef}
                contactPhoneRef={contactPhoneRef}
              />
              <PrivacyNotice
                line={texts.privacy.notice.createSheet}
                onGo={onGo}
              />
            </div>
            <PageBarBottom label={texts.pageBar.actions}>
              <Button
                variant="primary"
                type="submit"
                waiting={waiting}
                waitingLabel={t.copying}
              >
                {t.copy}
              </Button>
            </PageBarBottom>
          </form>
        )}
      </main>
    </div>
  )
}
