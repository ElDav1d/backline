import { Option, OptionGroup } from 'ui/option'
import { TextField } from 'ui/text-field'
import { texts } from '@/shared/texts/es'
import {
  isSupplier,
  roleHelpOf,
  type RegisterProblems,
  type Role,
} from '../model/account-form'
import styles from './prototype-page.module.css'

interface RoleFieldsProps {
  role: Role | null
  zone: string
  onRoleChange: (role: Role) => void
  onZoneChange: (zone: string) => void
  problems: RegisterProblems
}

// What an account is for: organizing or renting. Whoever rents says their
// zone too. Registering and the first entry with Google ask the same.
export function RoleFields({
  role,
  zone,
  onRoleChange,
  onZoneChange,
  problems,
}: RoleFieldsProps) {
  const t = texts.prototype.register
  const help = roleHelpOf(role)
  const asksZone = isSupplier(role)
  return (
    <>
      <OptionGroup question={t.role} error={problems.role}>
        <Option
          kind="radio"
          group="role"
          label={t.organizer}
          checked={role === 'organizer'}
          onChoose={() => {
            onRoleChange('organizer')
          }}
        />
        <Option
          kind="radio"
          group="role"
          label={t.supplier}
          checked={role === 'supplier'}
          onChoose={() => {
            onRoleChange('supplier')
          }}
        />
      </OptionGroup>
      {help !== null && <p className={styles.text}>{help}</p>}
      {asksZone && (
        <TextField
          label={t.zone}
          help={t.zoneHelp}
          placeholder={t.zoneExample}
          maxLength={80}
          value={zone}
          onChange={onZoneChange}
          error={problems.zone}
        />
      )}
    </>
  )
}
