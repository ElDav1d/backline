import type { Ref } from 'react'
import { TabTitle } from '@/shared/tab-title/TabTitle'
import { texts } from '@/shared/texts/es'
import { PrivacyNotice } from '@/shared/privacy/PrivacyNotice'
import { Button } from 'ui/button'
import { PageBarBottom, PageBarTop } from 'ui/page-bar'
import { PageHeader } from 'ui/page-header'
import { TextField } from 'ui/text-field'
import type { IdentityErrors, IdentityForm } from '../model/identity'
import { Select } from '../ui/Select'
import styles from '../views/gig-sheet-page.module.css'

interface WhoViewProps {
  form: IdentityForm
  bands: { value: string; label: string }[]
  errors: IdentityErrors
  onNameChange: (name: string) => void
  onBandChange: (band: string) => void
  onRoleChange: (role: string) => void
  onSubmit: () => void
  onGo: (href: string) => void
  titleRef: Ref<HTMLHeadingElement>
  nameRef: Ref<HTMLInputElement>
  bandRef: Ref<HTMLSelectElement>
  roleRef: Ref<HTMLInputElement>
}

// The first thing seen by whoever opens a gig sheet: who they are, in their
// own words.
export function WhoView({
  form,
  bands,
  errors,
  onNameChange,
  onBandChange,
  onRoleChange,
  onSubmit,
  onGo,
  titleRef,
  nameRef,
  bandRef,
  roleRef,
}: WhoViewProps) {
  const t = texts.gigSheet.who
  const nameError = () => {
    if (!errors.name) return undefined
    return t.nameError
  }
  const bandError = () => {
    if (!errors.band) return undefined
    return t.bandError
  }
  const roleError = () => {
    if (!errors.role) return undefined
    return t.roleError
  }
  return (
    <div className={styles.brandedScreen}>
      <PageHeader href="/" name={texts.brand.name} label={texts.brand.toGigs} />
      <main className={styles.landmark}>
        <TabTitle bar={t.title} />
        <PageBarTop title={t.title} titleRef={titleRef} />
        <form
          noValidate
          onSubmit={(event) => {
            event.preventDefault()
            onSubmit()
          }}
        >
          <div className={styles.body}>
            <p className={styles.text}>{t.text}</p>
            <TextField
              label={t.name}
              placeholder={t.nameExample}
              value={form.name}
              onChange={onNameChange}
              error={nameError()}
              autoComplete="name"
              ref={nameRef}
            />
            <Select
              label={t.band}
              value={form.band}
              onChange={onBandChange}
              options={[{ value: '', label: t.chooseBand }, ...bands]}
              error={bandError()}
              ref={bandRef}
            />
            <TextField
              label={t.role}
              placeholder={t.roleExample}
              value={form.role}
              onChange={onRoleChange}
              error={roleError()}
              ref={roleRef}
            />
            <PrivacyNotice line={texts.privacy.notice.who} onGo={onGo} />
          </div>
          <PageBarBottom label={texts.pageBar.actions}>
            <Button
              variant="primary"
              type="submit"
              waiting={false}
              waitingLabel={t.action}
            >
              {t.action}
            </Button>
          </PageBarBottom>
        </form>
      </main>
    </div>
  )
}
