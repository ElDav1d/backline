import type { Ref } from 'react'
import { Button } from 'ui/button'
import { ClockPictogram } from '../ui/ClockPictogram'
import { Link } from 'ui/link'
import { Notice } from 'ui/notice'
import { PageBarBottom, PageBarTop } from 'ui/page-bar'
import { PageHeader } from 'ui/page-header'
import { texts } from '@/shared/texts/es'
import styles from './sign-in-page.module.css'

interface IdentifyLinkViewProps {
  // Where the person asks for another link.
  askAnotherHref: string
  onEnter: () => void
  waiting: boolean
  slow: boolean
  expired: boolean
  titleRef: Ref<HTMLHeadingElement>
}

export function IdentifyLinkView({
  askAnotherHref,
  onEnter,
  waiting,
  slow,
  expired,
  titleRef,
}: IdentifyLinkViewProps) {
  const title = () => {
    if (expired) return texts.signIn.link.expiredTitle
    return texts.signIn.link.title
  }
  const slowMessage = () => {
    if (!slow) return undefined
    return texts.signIn.slow
  }
  const expiredMessage = () => {
    if (!expired) return undefined
    return texts.signIn.link.expired
  }
  return (
    <div className={styles.screen}>
      <PageHeader href="/" name={texts.brand.name} label={texts.brand.toGigs} />
      <PageBarTop title={title()} titleRef={titleRef} />
      <div className={styles.body}>
        <Notice kind="info" pictogram={<ClockPictogram />}>
          {slowMessage()}
        </Notice>
        <Notice kind="tension" pictogram={<ClockPictogram />}>
          {expiredMessage()}
        </Notice>
        {expired && (
          <div className={styles.actions}>
            <Link href={askAnotherHref}>{texts.signIn.link.askAnother}</Link>
          </div>
        )}
      </div>
      {!expired && (
        <form
          noValidate
          onSubmit={(event) => {
            event.preventDefault()
            onEnter()
          }}
        >
          <PageBarBottom label={texts.pageBar.actions}>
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
