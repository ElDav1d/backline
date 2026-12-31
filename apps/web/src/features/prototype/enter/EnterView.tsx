import type { Ref } from 'react'
import { Button } from 'ui/button'
import { Link } from 'ui/link'
import { Notice } from 'ui/notice'
import { PageBarBottom, PageBarTop } from 'ui/page-bar'
import { PageHeader } from 'ui/page-header'
import { TextField } from 'ui/text-field'
import { TabTitle } from '@/shared/tab-title/TabTitle'
import { texts } from '@/shared/texts/es'
import type { EnterForm, EnterProblems } from '../model/account-form'
import { PATHS } from '../model/paths'
import { ButtonLink } from '../ui/ButtonLink'
import { PasswordField } from '../ui/PasswordField'
import { PrototypeMark } from '../views/PrototypeMark'
import styles from '../views/prototype-page.module.css'

interface EnterViewProps {
  form: EnterForm
  onEmailChange: (email: string) => void
  onPasswordChange: (password: string) => void
  problems: EnterProblems
  // Why the entry was refused, said above the form.
  failure: string | undefined
  waiting: boolean
  onSend: () => void
  onGo: (href: string) => void
  titleRef: Ref<HTMLHeadingElement>
}

// Entering with an account: the address and its password, or Google. Whoever
// plays that night or only replies still enters with a code, from here too.
export function EnterView({
  form,
  onEmailChange,
  onPasswordChange,
  problems,
  failure,
  waiting,
  onSend,
  onGo,
  titleRef,
}: EnterViewProps) {
  const t = texts.prototype.enter
  return (
    <div className={styles.screen}>
      <PageHeader href={PATHS.gigs} label={texts.brand.toGigs} />
      <main className={styles.landmark}>
        <TabTitle bar={t.title} />
        <PageBarTop
          title={t.title}
          titleRef={titleRef}
          back={{
            href: PATHS.cover,
            name: t.back,
            onGo: () => {
              onGo(PATHS.cover)
            },
          }}
        />
        <form
          noValidate
          onSubmit={(event) => {
            event.preventDefault()
            onSend()
          }}
        >
          <div className={styles.body}>
            <PrototypeMark />
            <div className={styles.notice}>
              <Notice kind="error">{failure}</Notice>
            </div>
            <p className={styles.text}>{t.intro}</p>
            <div className={styles.fields}>
              <TextField
                label={t.email}
                type="email"
                autoComplete="email"
                placeholder={t.emailExample}
                value={form.email}
                onChange={onEmailChange}
                error={problems.email}
              />
              <PasswordField
                label={t.password}
                autoComplete="current-password"
                value={form.password}
                onChange={onPasswordChange}
                error={problems.password}
              />
            </div>
            <div className={styles.actions}>
              <ButtonLink
                href={PATHS.google}
                onGo={() => {
                  onGo(PATHS.google)
                }}
              >
                {t.google}
              </ButtonLink>
            </div>
            <div className={styles.links}>
              <p className={styles.text}>{t.noAccount}</p>
              <Link
                href={PATHS.register}
                onGo={() => {
                  onGo(PATHS.register)
                }}
              >
                {t.register}
              </Link>
            </div>
            <div className={styles.links}>
              <p className={styles.text}>{t.withCode}</p>
              <Link
                href={PATHS.withCode}
                onGo={() => {
                  onGo(PATHS.withCode)
                }}
              >
                {t.toCode}
              </Link>
            </div>
          </div>
          <PageBarBottom label={texts.pageBar.actions}>
            <Button
              variant="primary"
              type="submit"
              waiting={waiting}
              waitingLabel={t.going}
            >
              {t.go}
            </Button>
          </PageBarBottom>
        </form>
      </main>
    </div>
  )
}
