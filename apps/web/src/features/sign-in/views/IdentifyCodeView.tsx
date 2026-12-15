import type { Ref } from 'react'
import { Button } from '../ui/Button'
import { CheckPictogram } from '../ui/CheckPictogram'
import { Notice } from '../ui/Notice'
import { PageBarBottom, PageBarTop } from '../ui/PageBar'
import { PageHeader } from '../ui/PageHeader'
import { TextField } from '../ui/TextField'
import { ClockPictogram } from '@/shared/pictograms/ClockPictogram'
import { texts } from '@/shared/texts/es'
import './sign-in-page.css'

interface IdentifyCodeViewProps {
  // Where the person asks for the email again.
  back: { href: string; name: string; onGo?: () => void }
  email: string
  code: string
  onCodeChange: (code: string) => void
  onEnter: () => void
  onSendAnother: () => void
  // The text of the error of the field, when the code does not work.
  error: string | null
  waiting: boolean
  slow: boolean
  resent: boolean
  titleRef: Ref<HTMLHeadingElement>
  codeRef: Ref<HTMLInputElement>
}

export function IdentifyCodeView({
  back,
  email,
  code,
  onCodeChange,
  onEnter,
  onSendAnother,
  error,
  waiting,
  slow,
  resent,
  titleRef,
  codeRef,
}: IdentifyCodeViewProps) {
  const note = resent
    ? texts.signIn.code.resent
    : slow
      ? texts.signIn.slow
      : undefined
  return (
    <div className="sign-in-screen">
      <PageHeader href="/" name={texts.brand.name} label={texts.brand.toGigs} />
      <PageBarTop
        title={texts.signIn.code.title}
        titleRef={titleRef}
        back={back}
      />
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          onEnter()
        }}
      >
        <div className="sign-in-body">
          <Notice
            kind="info"
            pictogram={resent ? <CheckPictogram /> : <ClockPictogram />}
          >
            {note}
          </Notice>
          <div className="sign-in-text">
            <p>{texts.signIn.code.sentTo}</p>
            <p>
              <strong>{email}</strong>
            </p>
            <p>{texts.signIn.code.useIt}</p>
          </div>
          <TextField
            label={texts.signIn.code.label}
            variant="code"
            value={code}
            onChange={onCodeChange}
            error={error ?? undefined}
            ref={codeRef}
          />
        </div>
        <div className="sign-in-foot">
          <PageBarBottom>
            <Button
              variant="primary"
              type="submit"
              waiting={waiting}
              waitingLabel={texts.signIn.code.entering}
            >
              {texts.signIn.code.enter}
            </Button>
          </PageBarBottom>
          <div className="sign-in-secondary">
            <Button variant="secondary" onPress={onSendAnother}>
              {texts.signIn.code.sendAnother}
            </Button>
          </div>
        </div>
      </form>
    </div>
  )
}
