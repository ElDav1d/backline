import { texts } from '@/shared/texts/es'

// PROTOTYPE (#563). What is written to enter or to register, and what is
// missing in it.
export type Role = 'organizer' | 'supplier'

const EMAIL_SHAPE = /^[^@\s]+@[^@\s]+$/
const PASSWORD_MIN_LENGTH = 8

function looksLikeEmail(value: string): boolean {
  return EMAIL_SHAPE.test(value.trim())
}

export interface EnterForm {
  email: string
  password: string
}

export interface EnterProblems {
  email?: string
  password?: string
}

export function enterProblemsOf(form: EnterForm): EnterProblems {
  const t = texts.prototype.enter
  const problems: EnterProblems = {}
  if (!looksLikeEmail(form.email)) problems.email = t.emailError
  if (form.password === '') problems.password = t.passwordMissing
  return problems
}

export function hasProblems(problems: object): boolean {
  return Object.keys(problems).length > 0
}

export function enterBodyOf(form: EnterForm) {
  return { email: form.email.trim(), password: form.password }
}

export type EnterReason = 'wrong_email_or_password' | 'unreachable'

export function enterFailureOf(reason: EnterReason | null): string | undefined {
  const t = texts.prototype.enter
  if (reason === null) return undefined
  if (reason === 'wrong_email_or_password') return t.wrong
  return t.failed
}

export interface RegisterForm {
  role: Role | null
  name: string
  email: string
  password: string
  zone: string
}

export const EMPTY_REGISTER_FORM: RegisterForm = {
  role: null,
  name: '',
  email: '',
  password: '',
  zone: '',
}

export interface RegisterProblems {
  role?: string
  name?: string
  email?: string
  password?: string
  zone?: string
}

export function registerProblemsOf(
  form: RegisterForm,
  withPassword: boolean,
): RegisterProblems {
  const t = texts.prototype.register
  const problems: RegisterProblems = {}
  if (form.role === null) problems.role = t.roleMissing
  if (form.name.trim() === '') problems.name = t.nameMissing
  if (!looksLikeEmail(form.email)) problems.email = t.emailError
  if (withPassword && form.password.length < PASSWORD_MIN_LENGTH)
    problems.password = t.passwordShort
  if (form.role === 'supplier' && form.zone.trim() === '')
    problems.zone = t.zoneMissing
  return problems
}

// Whoever organizes has no zone: it is not sent.
function zoneOf(form: RegisterForm): string | null {
  if (form.role !== 'supplier') return null
  return form.zone.trim()
}

export function registerBodyOf(form: RegisterForm, role: Role) {
  return {
    email: form.email.trim(),
    password: form.password,
    name: form.name.trim(),
    role,
    zone: zoneOf(form),
  }
}

export function googleBodyOf(form: RegisterForm, role: Role) {
  return {
    email: form.email.trim(),
    name: form.name.trim(),
    role,
    zone: zoneOf(form),
  }
}

export type RegisterReason =
  'account_exists' | 'password_too_short' | 'zone_missing' | 'unreachable'

// What the API refused, said where the person can do something about it: a
// password or a zone it does not take are problems of their fields.
export function registerRefusedOf(reason: RegisterReason): RegisterProblems {
  const t = texts.prototype.register
  if (reason === 'password_too_short') return { password: t.passwordShort }
  if (reason === 'zone_missing') return { zone: t.zoneMissing }
  return {}
}

export function registerFailureOf(
  reason: RegisterReason | null,
): string | undefined {
  const t = texts.prototype.register
  if (reason === null) return undefined
  if (reason === 'account_exists') return t.exists
  if (reason === 'unreachable') return t.failed
  return undefined
}

export function googleFailureOf(failed: boolean): string | undefined {
  if (!failed) return undefined
  return texts.prototype.google.failed
}

export function isSupplier(role: Role | null): boolean {
  return role === 'supplier'
}

// What the chosen role gets from its account, said under the question.
export function roleHelpOf(role: Role | null): string | null {
  const t = texts.prototype.register
  if (role === 'organizer') return t.organizerHelp
  if (role === 'supplier') return t.supplierHelp
  return null
}
