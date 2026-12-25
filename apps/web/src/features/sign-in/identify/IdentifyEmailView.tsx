import type { Ref } from 'react'
import { Button } from 'ui/button'
import { Clock } from 'ui/pictograms'
import { Notice } from 'ui/notice'
import { PageBarBottom, PageBarTop } from 'ui/page-bar'
import { PageHeader } from 'ui/page-header'
import { TextField } from 'ui/text-field'
import { TabTitle } from '@/shared/tab-title/TabTitle'
import { texts } from '@/shared/texts/es'
import { PrivacyNotice } from '@/shared/privacy/PrivacyNotice'
import styles from '../views/sign-in-page.module.css'

interface IdentifyEmailViewProps {
  // Where the person was, when they come from a task that needs them to be
  // identified.
  back: { href: string; name: string } | null
  email: string
  onEmailChange: (email: string) => void
  onSend: () => void
  onGo: (href: string) => void
  // The text of the error of the field, when the email is missing something.
  error: string | null
  waiting: boolean
  slow: boolean
  failed: boolean
  titleRef: Ref<HTMLHeadingElement>
  emailRef: Ref<HTMLInputElement>
  failedRef: Ref<HTMLDivElement>
}

export function IdentifyEmailView({
  back,
  email,
  onEmailChange,
  onSend,
  onGo,
  error,
  waiting,
  slow,
  failed,
  titleRef,
  emailRef,
  failedRef,
}: IdentifyEmailViewProps) {
  const slowMessage = () => {
    if (!slow) return undefined
    return texts.signIn.slow
  }
  const failedMessage = () => {
    if (!failed) return undefined
    return texts.signIn.sendFailed
  }
  return (
    <div className={styles.screen}>
      <PageHeader href="/" name={texts.brand.name} label={texts.brand.toGigs} />
      <main className={styles.landmark}>
        <TabTitle bar={texts.signIn.title} />
        <PageBarTop
          title={texts.signIn.title}
          titleRef={titleRef}
          back={back ?? undefined}
        />
        <form
          noValidate
          onSubmit={(event) => {
            event.preventDefault()
            onSend()
          }}
        >
          <div className={styles.body}>
            <Notice kind="info" pictogram={<Clock />}>
              {slowMessage()}
            </Notice>
            <div className={styles.notice} ref={failedRef} tabIndex={-1}>
              <Notice kind="error">{failedMessage()}</Notice>
            </div>
            <p>{texts.signIn.intro}</p>
            <TextField
              label={texts.signIn.emailLabel}
              type="email"
              autoComplete="email"
              placeholder={texts.signIn.emailExample}
              value={email}
              onChange={onEmailChange}
              error={error ?? undefined}
              ref={emailRef}
            />
            <PrivacyNotice line={texts.privacy.notice.signIn} onGo={onGo} />
          </div>
          <PageBarBottom label={texts.pageBar.actions}>
            <Button
              variant="primary"
              type="submit"
              waiting={waiting}
              waitingLabel={texts.signIn.sending}
            >
              {texts.signIn.send}
            </Button>
          </PageBarBottom>
        </form>
      </main>
    </div>
  )
}
