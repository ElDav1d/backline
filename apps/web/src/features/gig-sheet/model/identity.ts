// What a person says about themselves to answer for their band, without
// identifying themselves: the name they declare, their band and their role in
// it.
export interface Identity {
  name: string
  band: number
  role: string
}

// What is written in the form: the band is the value of the selector, empty
// until one is chosen.
export interface IdentityForm {
  name: string
  band: string
  role: string
}

export const NO_BAND = ''

export interface IdentityErrors {
  name: boolean
  band: boolean
  role: boolean
}

// The three are needed: the rest of the lineup reads who says each thing.
export function identityErrors(form: IdentityForm): IdentityErrors {
  return {
    name: form.name.trim() === '',
    band: form.band === NO_BAND,
    role: form.role.trim() === '',
  }
}

export function hasErrors(errors: IdentityErrors): boolean {
  return errors.name || errors.band || errors.role
}

export function identityOf(form: IdentityForm): Identity {
  return {
    name: form.name.trim(),
    band: Number(form.band),
    role: form.role.trim(),
  }
}

export function formOf(identity: Identity | null): IdentityForm {
  if (identity === null) return { name: '', band: NO_BAND, role: '' }
  return {
    name: identity.name,
    band: String(identity.band),
    role: identity.role,
  }
}

// The band whoever looks answers for: none, as 0, until they say who they are.
export function bandAnsweringOf(identity: Identity | null): number {
  if (identity === null) return 0
  return identity.band
}

// The bands a person may say is theirs, for the selector: none while the sheet
// is not read.
export function bandsToBelongTo(
  sheet: { bands: readonly { id: number; name: string }[] } | undefined,
): { value: string; label: string }[] {
  if (sheet === undefined) return []
  return sheet.bands.map((band) => ({
    value: String(band.id),
    label: band.name,
  }))
}

// The address of whoever is signed in, empty while the session is not read.
export function sessionEmailOf(email: string | undefined): string {
  if (email === undefined) return ''
  return email
}
