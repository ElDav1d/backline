import type { Ref } from 'react'
import { Button } from '../ui/Button'
import { Notice } from '../ui/Notice'
import { PageBarBottom, PageBarTop } from '../ui/PageBar'
import { PageHeader } from '../ui/PageHeader'
import { TextField } from '../ui/TextField'
import { ClockPictogram } from '@/shared/pictograms/ClockPictogram'
import { texts } from '@/shared/texts/es'
import './sign-in-page.css'

interface IdentifyEmailViewProps {
  // Where the person was, when they come from a task that needs them to be
  // identified.
  back: { href: string; name: string } | null
  email: string
  onEmailChange: (email: string) => void
  onSend: () => void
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
  error,
  waiting,
  slow,
  failed,
  titleRef,
  emailRef,
  failedRef,
}: IdentifyEmailViewProps) {
  return (
    <div className="sign-in-screen">
      <PageHeader href="/" name={texts.brand.name} label={texts.brand.toGigs} />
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
        <div className="sign-in-body">
          <Notice kind="info" pictogram={<ClockPictogram />}>
            {slow ? texts.signIn.slow : undefined}
          </Notice>
          <div className="sign-in-notice" ref={failedRef} tabIndex={-1}>
            <Notice kind="error">
              {failed ? texts.signIn.sendFailed : undefined}
            </Notice>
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
        </div>
        <PageBarBottom>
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
    </div>
  )
}
