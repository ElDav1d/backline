import type { Ref } from 'react'
import { Button } from 'ui/button'
import { Link } from 'ui/link'
import { Notice } from 'ui/notice'
import { PageBarBottom, PageBarTop } from 'ui/page-bar'
import { PageHeader } from 'ui/page-header'
import { TextField } from 'ui/text-field'
import { TabTitle } from '@/shared/tab-title/TabTitle'
import { texts } from '@/shared/texts/es'
import type {
  RegisterForm,
  RegisterProblems,
  Role,
} from '../model/account-form'
import { PATHS } from '../model/paths'
import { ButtonLink } from '../ui/ButtonLink'
import { PasswordField } from '../ui/PasswordField'
import { PrototypeMark } from '../views/PrototypeMark'
import { RoleFields } from '../views/RoleFields'
import styles from '../views/prototype-page.module.css'

interface RegisterViewProps {
  form: RegisterForm
  onRoleChange: (role: Role) => void
  onNameChange: (name: string) => void
  onEmailChange: (email: string) => void
  onPasswordChange: (password: string) => void
  onZoneChange: (zone: string) => void
  problems: RegisterProblems
  failure: string | undefined
  waiting: boolean
  onSend: () => void
  onGo: (href: string) => void
  titleRef: Ref<HTMLHeadingElement>
}

// Registering: what the account is for, who the person is, and a password.
export function RegisterView({
  form,
  onRoleChange,
  onNameChange,
  onEmailChange,
  onPasswordChange,
  onZoneChange,
  problems,
  failure,
  waiting,
  onSend,
  onGo,
  titleRef,
}: RegisterViewProps) {
  const t = texts.prototype.register
  return (
    <div className={styles.screen}>
      <PageHeader href={PATHS.gigs} label={texts.brand.toGigs} />
      <main className={styles.landmark}>
        <TabTitle bar={t.title} />
        <PageBarTop
          title={t.title}
          titleRef={titleRef}
          back={{
            href: PATHS.enter,
            name: t.back,
            onGo: () => {
              onGo(PATHS.enter)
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
            <div className={styles.fields}>
              <RoleFields
                role={form.role}
                zone={form.zone}
                onRoleChange={onRoleChange}
                onZoneChange={onZoneChange}
                problems={problems}
              />
              <TextField
                label={t.name}
                help={t.nameHelp}
                autoComplete="name"
                maxLength={80}
                value={form.name}
                onChange={onNameChange}
                error={problems.name}
              />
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
                help={t.passwordHelp}
                autoComplete="new-password"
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
              <p className={styles.text}>{t.hasAccount}</p>
              <Link
                href={PATHS.enter}
                onGo={() => {
                  onGo(PATHS.enter)
                }}
              >
                {t.enter}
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
