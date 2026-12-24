import type { Ref } from 'react'
import { Button } from 'ui/button'
import { Notice } from 'ui/notice'
import { PageBarBottom, PageBarTop } from 'ui/page-bar'
import { PageHeader } from 'ui/page-header'
import { TextField } from 'ui/text-field'
import { TabTitle } from '@/shared/tab-title/TabTitle'
import { texts } from '@/shared/texts/es'
import { CodeNoticePictogram } from './CodeNoticePictogram'
import styles from '../views/sign-in-page.module.css'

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
  // «Enviar otro» is waiting for the answer.
  sendingAnother: boolean
  slow: boolean
  resent: boolean
  // The text of the notice of error, when entering or sending another code
  // did not work.
  failed: string | null
  // The address has spent its attempts: nothing to do until tomorrow.
  locked: boolean
  titleRef: Ref<HTMLHeadingElement>
  codeRef: Ref<HTMLInputElement>
  failedRef: Ref<HTMLDivElement>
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
  sendingAnother,
  slow,
  resent,
  failed,
  locked,
  titleRef,
  codeRef,
  failedRef,
}: IdentifyCodeViewProps) {
  if (locked) {
    return (
      <div className={styles.screen}>
        <PageHeader
          href="/"
          name={texts.brand.name}
          label={texts.brand.toGigs}
        />
        <main className={styles.landmark}>
          <TabTitle bar={texts.signIn.code.lockedTitle} />
          <PageBarTop
            title={texts.signIn.code.lockedTitle}
            titleRef={titleRef}
            back={back}
          />
          <div className={styles.body}>
            <p>{texts.signIn.code.locked}</p>
          </div>
        </main>
      </div>
    )
  }
  const noteShown = () => {
    if (resent) return texts.signIn.code.resent
    if (slow) return texts.signIn.slow
    return undefined
  }
  const note = noteShown()
  return (
    <div className={styles.screen}>
      <PageHeader href="/" name={texts.brand.name} label={texts.brand.toGigs} />
      <main className={styles.landmark}>
        <TabTitle bar={texts.signIn.code.title} />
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
          <div className={styles.body}>
            <Notice
              kind="info"
              pictogram={<CodeNoticePictogram resent={resent} />}
            >
              {note}
            </Notice>
            <div className={styles.notice} ref={failedRef} tabIndex={-1}>
              <Notice kind="error">{failed ?? undefined}</Notice>
            </div>
            <div className={styles.text}>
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
          <PageBarBottom label={texts.pageBar.actions}>
            <Button
              variant="primary"
              type="submit"
              waiting={waiting}
              waitingLabel={texts.signIn.code.entering}
            >
              {texts.signIn.code.enter}
            </Button>
            <Button
              variant="secondary"
              onPress={onSendAnother}
              waiting={sendingAnother}
              waitingLabel={texts.signIn.code.sendingAnother}
            >
              {texts.signIn.code.sendAnother}
            </Button>
          </PageBarBottom>
        </form>
      </main>
    </div>
  )
}
