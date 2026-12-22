import type { Ref } from 'react'
import { texts } from '@/shared/texts/es'
import { Button } from 'ui/button'
import { Notice } from 'ui/notice'
import { PageBarBottom, PageBarTop } from 'ui/page-bar'
import { PageHeader } from 'ui/page-header'
import { TextField } from 'ui/text-field'
import type {
  AcceptForm,
  AcceptProblems,
  DealGoneShown,
  DealShown,
} from '../model/deal-shown'
import { ButtonLink } from '../ui/ButtonLink'
import styles from './deal.module.css'

interface DealAcceptViewProps {
  // The deal, while it waits for whoever was chosen to accept it.
  deal: DealShown | null
  // What may still be read of a deal that is gone for them.
  gone: DealGoneShown | null
  // Opening the link failed: it says so, and it is tried again.
  loadFailed: boolean
  onTryAgain: () => void
  form: AcceptForm
  problems: AcceptProblems | null
  waiting: boolean
  failed: boolean
  onNameChange: (value: string) => void
  onPhoneChange: (value: string) => void
  onAccept: () => void
  // Where saying they cannot bring it is confirmed.
  declineHref: string
  onGo: (href: string) => void
  titleRef: Ref<HTMLHeadingElement>
  failedRef: Ref<HTMLDivElement>
  nameRef: Ref<HTMLInputElement>
  phoneRef: Ref<HTMLInputElement>
}

function Gone({ gone }: { gone: DealGoneShown }) {
  return (
    <div className={styles.body}>
      <p className={styles.text}>{gone.said}</p>
      <section className={styles.section}>
        <p className={styles.lead}>{gone.dayAndPlace}</p>
        <p className={styles.text}>{gone.piece}</p>
      </section>
    </div>
  )
}

function Terms({ deal }: { deal: DealShown }) {
  const t = texts.deal.accept
  return (
    <>
      <p className={styles.lead}>{deal.deal}</p>
      <section className={styles.section} aria-labelledby="deal-piece">
        <h2 id="deal-piece" className={styles.sectionTitle}>
          {t.piece}
        </h2>
        <p className={styles.text}>{deal.piece}</p>
      </section>
      <section className={styles.section} aria-labelledby="deal-hand-over">
        <h2 id="deal-hand-over" className={styles.sectionTitle}>
          {t.handOver}
        </h2>
        <p className={styles.text}>{deal.where}</p>
        <p className={styles.text}>{t.handOverWhen}</p>
        <p className={styles.text}>{t.timesLater}</p>
      </section>
      <section className={styles.section} aria-labelledby="deal-money">
        <h2 id="deal-money" className={styles.sectionTitle}>
          {t.money}
        </h2>
        {deal.money.map((line) => (
          <p key={line} className={styles.text}>
            {line}
          </p>
        ))}
      </section>
    </>
  )
}

// What whoever was chosen sees when they open the link of the email: the
// deal, to accept it or say they cannot bring the piece, or what became of
// it. The screen of contract-photo/deal-accept/deal-accept.md.
export function DealAcceptView({
  deal,
  gone,
  loadFailed,
  onTryAgain,
  form,
  problems,
  waiting,
  failed,
  onNameChange,
  onPhoneChange,
  onAccept,
  declineHref,
  onGo,
  titleRef,
  failedRef,
  nameRef,
  phoneRef,
}: DealAcceptViewProps) {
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
    if (problems === null || !problems.phone) return undefined
    return t.phoneMissing
  }
  const body = () => {
    if (gone !== null) return <Gone gone={gone} />
    if (loadFailed) {
      return (
        <div className={styles.body}>
          <div className={styles.notice}>
            <Notice kind="error">{t.loadFailed}</Notice>
          </div>
          <div className={styles.actions}>
            <Button variant="secondary" onPress={onTryAgain}>
              {t.tryAgain}
            </Button>
          </div>
        </div>
      )
    }
    if (deal === null) return null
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
            <Terms deal={deal} />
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
  return (
    <div className={styles.screen}>
      <PageHeader href="/" name={texts.brand.name} label={texts.brand.toGigs} />
      <PageBarTop title={t.title} titleRef={titleRef} />
      {body()}
    </div>
  )
}
