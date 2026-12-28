import type { Ref } from 'react'
import { texts } from '@/shared/texts/es'
import { PrivacyNotice } from '@/shared/privacy/PrivacyNotice'
import { Button } from 'ui/button'
import { Notice } from 'ui/notice'
import { PageBarBottom } from 'ui/page-bar'
import { TextField } from 'ui/text-field'
import type { AcceptForm, AcceptProblems, DealShown } from '../model/deal-shown'
import { ButtonLink } from '../ui/ButtonLink'
import { DealAcceptTerms } from './DealAcceptTerms'
import styles from '../views/deal.module.css'

interface DealAcceptFormProps {
  deal: DealShown
  form: AcceptForm
  problems: AcceptProblems | null
  waiting: boolean
  failed: boolean
  onNameChange: (value: string) => void
  onPhoneChange: (value: string) => void
  onAccept: () => void
  declineHref: string
  onGo: (href: string) => void
  failedRef: Ref<HTMLDivElement>
  nameRef: Ref<HTMLInputElement>
  phoneRef: Ref<HTMLInputElement>
}

// The deal waiting for whoever was chosen: its terms, whom to call, and the
// two ways out.
export function DealAcceptForm({
  deal,
  form,
  problems,
  waiting,
  failed,
  onNameChange,
  onPhoneChange,
  onAccept,
  declineHref,
  onGo,
  failedRef,
  nameRef,
  phoneRef,
}: DealAcceptFormProps) {
  const t = texts.deal.accept
  const failedMessage = () => {
    if (!failed) return undefined
    return t.failed
  }
  const nameError = () => {
    if (problems === null || !problems.name) return undefined
    return t.nameMissing
  }
  const phoneError = () => {
    if (problems === null || problems.phone === null) return undefined
    if (problems.phone === 'missing') return t.phoneMissing
    return t.phoneNotValid
  }
  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        onAccept()
      }}
    >
      <div className={styles.main}>
        <div className={styles.body}>
          <div className={styles.notice} ref={failedRef} tabIndex={-1}>
            <Notice kind="error">{failedMessage()}</Notice>
          </div>
          <DealAcceptTerms deal={deal} />
          <section className={styles.section} aria-labelledby="deal-day">
            <h2 id="deal-day" className={styles.sectionTitle}>
              {t.forTheDay}
            </h2>
            <TextField
              label={t.name}
              placeholder={t.nameExample}
              autoComplete="name"
              maxLength={200}
              value={form.name}
              onChange={onNameChange}
              error={nameError()}
              ref={nameRef}
            />
            <TextField
              label={t.phone}
              type="tel"
              autoComplete="tel"
              placeholder={t.phoneExample}
              maxLength={40}
              value={form.phone}
              onChange={onPhoneChange}
              error={phoneError()}
              ref={phoneRef}
            />
            <p className={styles.text}>{t.onlyOrganizer(deal.organizer)}</p>
          </section>
          <p className={styles.lead}>{t.signs(deal.email)}</p>
          <PrivacyNotice line={texts.privacy.notice.acceptDeal} onGo={onGo} />
          <div className={styles.actions}>
            <ButtonLink
              href={declineHref}
              onGo={() => {
                onGo(declineHref)
              }}
            >
              {t.decline}
            </ButtonLink>
          </div>
        </div>
        <PageBarBottom label={texts.pageBar.actions}>
          <Button
            variant="primary"
            type="submit"
            waiting={waiting}
            waitingLabel={t.accepting}
          >
            {t.accept}
          </Button>
        </PageBarBottom>
      </div>
    </form>
  )
}
