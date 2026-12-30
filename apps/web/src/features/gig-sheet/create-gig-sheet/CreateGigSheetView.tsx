import type { Ref, RefObject } from 'react'
import { TabTitle } from '@/shared/tab-title/TabTitle'
import { texts } from '@/shared/texts/es'
import { PrivacyNotice } from '@/shared/privacy/PrivacyNotice'
import { Button } from 'ui/button'
import { Notice } from 'ui/notice'
import { PageBarBottom, PageBarTop } from 'ui/page-bar'
import { PageHeader } from 'ui/page-header'
import { TextField } from 'ui/text-field'
import type {
  FormProblems,
  GigForm,
  GigSheetForm,
} from '../model/gig-sheet-form'
import { FormSection } from '../views/FormSection'
import { GigFields } from '../views/GigFields'
import styles from '../views/gig-sheet-page.module.css'

interface CreateGigSheetViewProps {
  form: GigSheetForm
  onFieldChange: (field: keyof GigForm, value: string) => void
  onBandChange: (position: number, name: string) => void
  onAddBand: () => void
  onCreate: () => void
  onGo: (href: string) => void
  // Which fields are missing or wrong, once the person has tried to create the
  // gig sheet.
  problems: FormProblems
  waiting: boolean
  failed: boolean
  titleRef: Ref<HTMLHeadingElement>
  failedRef: Ref<HTMLDivElement>
  dateRef: Ref<HTMLInputElement>
  venueRef: Ref<HTMLInputElement>
  cityRef: Ref<HTMLInputElement>
  contactPhoneRef: Ref<HTMLInputElement>
  // The field of each band, by position, so that the screen can move the focus
  // to the first one or to the last one added.
  bandRefs: RefObject<(HTMLInputElement | null)[]>
}

export function CreateGigSheetView({
  form,
  onFieldChange,
  onBandChange,
  onAddBand,
  onCreate,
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
  bandRefs,
}: CreateGigSheetViewProps) {
  const t = texts.gigSheet.create
  const failedMessage = () => {
    if (!failed) return undefined
    return t.failed
  }
  const bandError = (position: number) => {
    if (position !== 0) return undefined
    if (!problems.firstBand) return undefined
    return t.bandError
  }
  return (
    <div className={styles.screen}>
      <PageHeader href="/" label={texts.brand.toGigs} />
      <main className={styles.landmark}>
        <TabTitle bar={t.title} />
        <PageBarTop
          title={t.title}
          titleRef={titleRef}
          back={{
            href: '/',
            name: texts.gigs.title,
            onGo: () => {
              onGo('/')
            },
          }}
        />
        <form
          noValidate
          onSubmit={(event) => {
            event.preventDefault()
            onCreate()
          }}
        >
          <div className={styles.body}>
            <div className={styles.notice} ref={failedRef} tabIndex={-1}>
              <Notice kind="error">{failedMessage()}</Notice>
            </div>
            <GigFields
              form={form}
              onFieldChange={onFieldChange}
              problems={problems}
              dateRef={dateRef}
              venueRef={venueRef}
              cityRef={cityRef}
              contactPhoneRef={contactPhoneRef}
            />
            <FormSection title={t.bandsSection}>
              {form.bands.map((name, position) => (
                <TextField
                  // A band has no identity but its place in the list.
                  key={position}
                  label={t.band(position + 1)}
                  placeholder={t.bandExamples[position]}
                  value={name}
                  onChange={(value) => {
                    onBandChange(position, value)
                  }}
                  error={bandError(position)}
                  ref={(field) => {
                    bandRefs.current[position] = field
                  }}
                />
              ))}
              <div className={styles.actions}>
                <Button variant="secondary" onPress={onAddBand}>
                  {t.addBand}
                </Button>
              </div>
            </FormSection>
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
              waitingLabel={t.creating}
            >
              {t.create}
            </Button>
          </PageBarBottom>
        </form>
      </main>
    </div>
  )
}
