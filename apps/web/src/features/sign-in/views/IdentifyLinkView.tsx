import type { Ref } from 'react'
import { Button } from 'ui/Button'
import { Link } from 'ui/Link'
import { Notice } from 'ui/Notice'
import { PageBarBottom, PageBarTop } from 'ui/PageBar'
import { PageHeader } from 'ui/PageHeader'
import { ClockPictogram } from '@/shared/pictograms/ClockPictogram'
import { texts } from '@/shared/texts/es'
import './sign-in-page.css'

interface IdentifyLinkViewProps {
  // Where the person asks for another link.
  askAnotherHref: string
  onEnter: () => void
  waiting: boolean
  slow: boolean
  expired: boolean
  failed: boolean
  titleRef: Ref<HTMLHeadingElement>
  failedRef: Ref<HTMLDivElement>
}

export function IdentifyLinkView({
  askAnotherHref,
  onEnter,
  waiting,
  slow,
  expired,
  failed,
  titleRef,
  failedRef,
}: IdentifyLinkViewProps) {
  return (
    <div className="sign-in-screen">
      <PageHeader href="/" name={texts.brand.name} label={texts.brand.toGigs} />
      <PageBarTop
        title={
          expired ? texts.signIn.link.expiredTitle : texts.signIn.link.title
        }
        titleRef={titleRef}
      />
      <div className="sign-in-body">
        <Notice kind="info" pictogram={<ClockPictogram />}>
          {slow ? texts.signIn.slow : undefined}
        </Notice>
        <div className="sign-in-notice" ref={failedRef} tabIndex={-1}>
          <Notice kind="error">
            {failed ? texts.signIn.link.couldNotCheck : undefined}
          </Notice>
        </div>
        <Notice kind="tension" pictogram={<ClockPictogram />}>
          {expired ? texts.signIn.link.expired : undefined}
        </Notice>
        {expired ? (
          <div className="sign-in-actions">
            <Link href={askAnotherHref}>{texts.signIn.link.askAnother}</Link>
          </div>
        ) : null}
      </div>
      {expired ? null : (
        <form
          noValidate
          onSubmit={(event) => {
            event.preventDefault()
            onEnter()
          }}
        >
          <PageBarBottom>
            <Button
              variant="primary"
              type="submit"
              waiting={waiting}
              waitingLabel={texts.signIn.link.entering}
            >
              {texts.signIn.link.enter}
            </Button>
          </PageBarBottom>
        </form>
      )}
    </div>
  )
}
