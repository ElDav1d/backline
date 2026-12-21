// What is written in the form that replies to a wanted.

// The most the API takes of each text.
export const PIECE_MAX_LENGTH = 200
export const SPECS_MAX_LENGTH = 1000

export interface ReplyForm {
  piece: string
  specs: string
  // As written: «40», «40,50».
  price: string
  email: string
  // Whether somebody of the lineup knows whoever replies. Not asked for: it is
  // a fact, not a requirement.
  vouched: boolean
}

export function emptyReplyForm(): ReplyForm {
  return { piece: '', specs: '', price: '', email: '', vouched: false }
}

export interface ReplyProblems {
  piece: boolean
  specs: boolean
  price: boolean
  email: boolean
}

// Euros with up to two decimals, written with a point or a comma, and more
// than zero. The API keeps seven figures before the point.
const PRICE = /^(\d{1,7})(?:[.,](\d{1,2}))?$/

// A price as the API takes it, `40.50`, or `null` if it is not one.
export function priceOf(written: string): string | null {
  const found = PRICE.exec(written.trim())
  if (found === null) return null
  const [, whole = '', cents = ''] = found
  if (Number(whole) === 0 && Number(cents) === 0) return null
  return cents === '' ? whole : `${whole}.${cents}`
}

// What the API takes as an address: something, an at sign and something, and
// here also a point after it, as «nombre@correo.es».
const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/

export function replyProblemsOf(form: ReplyForm): ReplyProblems {
  return {
    piece: form.piece.trim() === '',
    specs: form.specs.trim() === '',
    price: priceOf(form.price) === null,
    email: !EMAIL.test(form.email.trim()),
  }
}

export function hasReplyProblems(problems: ReplyProblems): boolean {
  return problems.piece || problems.specs || problems.price || problems.email
}
