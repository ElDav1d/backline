import { useId, type Ref, type RefObject } from 'react'
import { TabTitle } from '@/shared/tab-title/TabTitle'
import { texts } from '@/shared/texts/es'
import { PrivacyNotice } from '@/shared/privacy/PrivacyNotice'
import { Button } from 'ui/button'
import { DateTime } from 'ui/date-time'
import { Notice } from 'ui/notice'
import { PageBarBottom, PageBarTop } from 'ui/page-bar'
import { PageHeader } from 'ui/page-header'
import { TextField } from 'ui/text-field'
import type { FormProblems, GigSheetForm } from '../model/gig-sheet-form'
import styles from '../views/gig-sheet-page.module.css'

// What a field of the form can change.
type TextFieldName =
  'venue' | 'city' | 'address' | 'contactName' | 'contactPhone'
type TimeFieldName = 'soundcheckTime' | 'gigTime' | 'endTime'

interface CreateGigSheetViewProps {
  form: GigSheetForm
  onFieldChange: (
    field: TextFieldName | TimeFieldName | 'gigDate',
    value: string,
  ) => void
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

interface SectionProps {
  title: string
  children: React.ReactNode
}

// A group of fields under its title.
function Section({ title, children }: SectionProps) {
  const titleId = useId()
  return (
    <section role="group" aria-labelledby={titleId} className={styles.section}>
      <h2 id={titleId} className={styles.sectionTitle}>
        {title}
      </h2>
      {children}
    </section>
  )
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
  const dateError = () => {
    if (!problems.gigDate) return undefined
    return t.dateError
  }
  const venueError = () => {
    if (!problems.venue) return undefined
    return t.venueError
  }
  const cityError = () => {
    if (!problems.city) return undefined
    return t.cityError
  }
  const contactPhoneError = () => {
    if (!problems.contactPhone) return undefined
    return t.contactPhoneError
  }
  const bandError = (position: number) => {
    if (position !== 0) return undefined
    if (!problems.firstBand) return undefined
    return t.bandError
  }
  return (
    <div className={styles.screen}>
      <PageHeader href="/" name={texts.brand.name} label={texts.brand.toGigs} />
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
            <Section title={t.gigSection}>
              <DateTime
                kind="date"
                label={t.date}
                value={form.gigDate}
                onChange={(value) => {
                  onFieldChange('gigDate', value)
                }}
                error={dateError()}
                ref={dateRef}
              />
              <TextField
                label={t.venue}
                placeholder={t.venueExample}
                value={form.venue}
                onChange={(value) => {
                  onFieldChange('venue', value)
                }}
                error={venueError()}
                ref={venueRef}
              />
              <TextField
                label={t.city}
                autoComplete="address-level2"
                placeholder={t.cityExample}
                value={form.city}
                onChange={(value) => {
                  onFieldChange('city', value)
                }}
                error={cityError()}
                ref={cityRef}
              />
              <TextField
                label={t.address}
                autoComplete="street-address"
                placeholder={t.addressExample}
                value={form.address}
                onChange={(value) => {
                  onFieldChange('address', value)
                }}
              />
            </Section>
            <Section title={t.contactSection}>
              <TextField
                label={t.contactName}
                autoComplete="name"
                placeholder={t.contactNameExample}
                value={form.contactName}
                onChange={(value) => {
                  onFieldChange('contactName', value)
                }}
              />
              <TextField
                label={t.contactPhone}
                type="tel"
                autoComplete="tel"
                placeholder={t.contactPhoneExample}
                value={form.contactPhone}
                onChange={(value) => {
                  onFieldChange('contactPhone', value)
                }}
                error={contactPhoneError()}
                ref={contactPhoneRef}
              />
            </Section>
            <Section title={t.timesSection}>
              <p className={styles.text}>{t.timesHelp}</p>
              <DateTime
                kind="time"
                label={t.soundcheck}
                value={form.soundcheckTime}
                onChange={(value) => {
                  onFieldChange('soundcheckTime', value)
                }}
              />
              <DateTime
                kind="time"
                label={t.gigTime}
                value={form.gigTime}
                onChange={(value) => {
                  onFieldChange('gigTime', value)
                }}
              />
              <DateTime
                kind="time"
                label={t.end}
                value={form.endTime}
                onChange={(value) => {
                  onFieldChange('endTime', value)
                }}
              />
            </Section>
            <Section title={t.bandsSection}>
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
            </Section>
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
