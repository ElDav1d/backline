import type { Ref } from 'react'
import { texts } from '@/shared/texts/es'
import { DateTime } from 'ui/date-time'
import { TextField } from 'ui/text-field'
import type { GigForm, GigProblems } from '../model/gig-sheet-form'
import { FormSection } from './FormSection'
import styles from './gig-sheet-page.module.css'

interface GigFieldsProps {
  form: GigForm
  onFieldChange: (field: keyof GigForm, value: string) => void
  // Which fields are missing or wrong, once the person has tried to save.
  problems: GigProblems
  dateRef: Ref<HTMLInputElement>
  venueRef: Ref<HTMLInputElement>
  cityRef: Ref<HTMLInputElement>
  contactPhoneRef: Ref<HTMLInputElement>
}

// What is asked of the night, when a gig sheet is created and when it is
// copied: the gig, whom to call and the times.
export function GigFields({
  form,
  onFieldChange,
  problems,
  dateRef,
  venueRef,
  cityRef,
  contactPhoneRef,
}: GigFieldsProps) {
  const t = texts.gigSheet.create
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
  return (
    <>
      <FormSection title={t.gigSection}>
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
      </FormSection>
      <FormSection title={t.contactSection}>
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
      </FormSection>
      <FormSection title={t.timesSection}>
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
      </FormSection>
    </>
  )
}
