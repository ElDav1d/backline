import { describe, expect, it } from 'vitest'
import {
  emptyReplyForm,
  hasReplyProblems,
  priceOf,
  replyProblemsOf,
} from './reply-form'

describe('the price', () => {
  it.each([
    ['40', '40'],
    [' 40 ', '40'],
    ['40,5', '40.5'],
    ['40.50', '40.50'],
    ['0,99', '0.99'],
  ])('takes %s as %s', (written, expected) => {
    expect(priceOf(written)).toBe(expected)
  })

  it.each(['', 'gratis', '0', '0,00', '-3', '40,123', '40 €', '4,0,0'])(
    'does not take %j',
    (written) => {
      expect(priceOf(written)).toBeNull()
    },
  )
})

describe('the form', () => {
  const filled = {
    piece: 'Pantalla de bajo',
    specs: '4×10, a 8 Ω',
    price: '40',
    email: 'ana@correo.es',
    vouched: false,
  }

  it('has a problem in each field that is empty', () => {
    const problems = replyProblemsOf(emptyReplyForm())

    expect(problems).toEqual({
      piece: true,
      specs: true,
      price: true,
      email: true,
    })
  })

  it('has none when everything is written', () => {
    expect(hasReplyProblems(replyProblemsOf(filled))).toBe(false)
  })

  it('takes blanks as nothing written', () => {
    const problems = replyProblemsOf({ ...filled, piece: '  ', specs: ' ' })

    expect(problems).toMatchObject({ piece: true, specs: true })
  })

  it.each(['ana', 'ana@', '@correo.es', 'ana@correo', 'a na@correo.es'])(
    'finds %j not to be an address',
    (email) => {
      expect(replyProblemsOf({ ...filled, email }).email).toBe(true)
    },
  )
})
