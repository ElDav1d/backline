import type { Ref } from 'react'
import { Button } from 'ui/button'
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
import { RoleFields } from '../views/RoleFields'
import styles from '../views/prototype-page.module.css'

interface GoogleViewProps {
  form: RegisterForm
  onRoleChange: (role: Role) => void
  onNameChange: (name: string) => void
  onEmailChange: (email: string) => void
  onZoneChange: (zone: string) => void
  problems: RegisterProblems
  failure: string | undefined
  waiting: boolean
  onSend: () => void
  onGo: (href: string) => void
  titleRef: Ref<HTMLHeadingElement>
}

// SIMULATED. Where the window of Google would open: it says so first, and
// asks for what Google would give, the address and the name, and for what an
// account needs the first time.
export function GoogleView({
  form,
  onRoleChange,
  onNameChange,
  onEmailChange,
  onZoneChange,
  problems,
  failure,
  waiting,
  onSend,
  onGo,
  titleRef,
}: GoogleViewProps) {
  const t = texts.prototype.google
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
            <Notice kind="tension">{t.simulated}</Notice>
            <div className={styles.notice}>
              <Notice kind="error">{failure}</Notice>
            </div>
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
              <TextField
                label={t.name}
                autoComplete="name"
                maxLength={80}
                value={form.name}
                onChange={onNameChange}
                error={problems.name}
              />
              <p className={styles.text}>{t.firstTime}</p>
              <RoleFields
                role={form.role}
                zone={form.zone}
                onRoleChange={onRoleChange}
                onZoneChange={onZoneChange}
                problems={problems}
              />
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
