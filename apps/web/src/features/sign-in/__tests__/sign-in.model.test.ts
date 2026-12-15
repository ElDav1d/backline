import { expect, it } from 'vitest'
import { looksLikeEmail, onlyDigits, returnPathOf } from '../model/sign-in'

it('accepts something, an at sign and something', () => {
  expect(looksLikeEmail('ana@correo.es')).toBe(true)
})

it('rejects an address without an at sign', () => {
  expect(looksLikeEmail('ana.correo.es')).toBe(false)
})

it('rejects an address with a space inside', () => {
  expect(looksLikeEmail('ana @correo.es')).toBe(false)
})

it('ignores the spaces around an address', () => {
  expect(looksLikeEmail('  ana@correo.es ')).toBe(true)
})

it('keeps only the digits of a pasted code', () => {
  expect(onlyDigits(' 482 015\n')).toBe('482015')
})

it('goes back to an address of this web', () => {
  expect(returnPathOf('/hojas/nueva?paso=2')).toBe('/hojas/nueva?paso=2')
})

it('goes to the start when nothing was asked', () => {
  expect(returnPathOf(null)).toBe('/')
})

it('does not go to another site', () => {
  expect(returnPathOf('https://example.test/')).toBe('/')
})

it('does not go to another site written without a scheme', () => {
  expect(returnPathOf('//example.test/')).toBe('/')
})
