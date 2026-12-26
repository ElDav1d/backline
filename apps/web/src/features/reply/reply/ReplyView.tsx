import type { Ref } from 'react'
import { TabTitle } from '@/shared/tab-title/TabTitle'
import { texts } from '@/shared/texts/es'
import { PrivacyNotice } from '@/shared/privacy/PrivacyNotice'
import { Button } from 'ui/button'
import { Notice } from 'ui/notice'
import { PageBarBottom, PageBarTop } from 'ui/page-bar'
import { PageHeader } from 'ui/page-header'
import { TextField } from 'ui/text-field'
import {
  PIECE_MAX_LENGTH,
  SPECS_MAX_LENGTH,
  type ReplyForm,
  type ReplyProblems,
} from '../model/reply-form'
import type { ReplyWantedShown } from '../model/reply-wanted'
import { Option, OptionGroup } from 'ui/option'
import styles from './reply.module.css'

interface ReplyViewProps {
  wanted: ReplyWantedShown
  form: ReplyForm
  // What is wrong, once the person tried to send.
  problems: ReplyProblems | null
  waiting: boolean
  failed: boolean
  onPieceChange: (piece: string) => void
  onSpecsChange: (specs: string) => void
  onPriceChange: (price: string) => void
  onEmailChange: (email: string) => void
  onVouchedChange: (vouched: boolean) => void
  onSend: () => void
  onGo: (href: string) => void
  titleRef: Ref<HTMLHeadingElement>
  failedRef: Ref<HTMLDivElement>
  pieceRef: Ref<HTMLInputElement>
  specsRef: Ref<HTMLTextAreaElement>
  priceRef: Ref<HTMLInputElement>
  emailRef: Ref<HTMLInputElement>
}

// The screen of contract-photo/reply/reply.md: whoever has the piece says
// which it is, how it is, what they ask and where to tell them, without
// identifying themselves.
export function ReplyView({
  wanted,
  form,
  problems,
  waiting,
  failed,
  onPieceChange,
  onSpecsChange,
  onPriceChange,
  onEmailChange,
  onVouchedChange,
  onSend,
  onGo,
  titleRef,
  failedRef,
  pieceRef,
  specsRef,
  priceRef,
  emailRef,
}: ReplyViewProps) {
  const t = texts.reply
  const failedMessage = () => {
    if (!failed) return undefined
    return t.failed
  }
  const pieceError = () => {
    if (!problems?.piece) return undefined
    return t.pieceMissing
  }
  const specsError = () => {
    if (!problems?.specs) return undefined
    return t.specsMissing
  }
  const priceError = () => {
    if (!problems?.price) return undefined
    return t.priceMissing
  }
  const emailError = () => {
    if (!problems?.email) return undefined
    return t.emailMissing
  }
  return (
    <div className={styles.screen}>
      <PageHeader href="/" name={texts.brand.name} label={texts.brand.toGigs} />
      <main className={styles.landmark}>
        <TabTitle bar={t.title} />
        <PageBarTop
          title={t.title}
          titleRef={titleRef}
          back={{ href: wanted.backHref, name: wanted.back }}
        />
        <form
          noValidate
          onSubmit={(event) => {
            event.preventDefault()
            onSend()
          }}
        >
          <div className={styles.body}>
            <div className={styles.notice} ref={failedRef} tabIndex={-1}>
              <Notice kind="error">{failedMessage()}</Notice>
            </div>
            <p className={styles.text}>{wanted.whatFor}</p>
            <TextField
              label={t.piece}
              placeholder={t.pieceExample}
              maxLength={PIECE_MAX_LENGTH}
              value={form.piece}
              onChange={onPieceChange}
              error={pieceError()}
              ref={pieceRef}
            />
            <TextField
              label={t.specs}
              variant="textarea"
              placeholder={t.specsExample}
              maxLength={SPECS_MAX_LENGTH}
              value={form.specs}
              onChange={onSpecsChange}
              error={specsError()}
              ref={specsRef}
            />
            <TextField
              label={t.price}
              variant="amount"
              placeholder={t.priceExample}
              suffix={t.currency}
              value={form.price}
              onChange={onPriceChange}
              error={priceError()}
              ref={priceRef}
            />
            <TextField
              label={t.email}
              type="email"
              autoComplete="email"
              placeholder={t.emailExample}
              help={t.emailWhy}
              value={form.email}
              onChange={onEmailChange}
              error={emailError()}
              ref={emailRef}
            />
            <OptionGroup question={t.vouchQuestion}>
              <Option
                kind="checkbox"
                label={t.vouch}
                checked={form.vouched}
                onChange={onVouchedChange}
              />
            </OptionGroup>
            <PrivacyNotice line={texts.privacy.notice.reply} onGo={onGo} />
          </div>
          <PageBarBottom label={texts.pageBar.actions}>
            <Button
              variant="primary"
              type="submit"
              waiting={waiting}
              waitingLabel={t.sending}
            >
              {t.send}
            </Button>
          </PageBarBottom>
        </form>
      </main>
    </div>
  )
}
