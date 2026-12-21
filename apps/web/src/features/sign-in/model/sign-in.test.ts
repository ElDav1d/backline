import { expect, it } from 'vitest'
import { looksLikeEmail, onlyDigits, returnPathOf } from './sign-in'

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

it.each(['/\t/example.test/', '/\n/example.test/', '/\r/example.test/'])(
  'does not go to another site hidden behind a control character',
  (requested) => {
    expect(returnPathOf(requested)).toBe('/')
  },
)

it.each(['/%09/example.test/', '/%0a/example.test/', '//example.test/'])(
  'stays in this web with %s',
  (requested) => {
    const target = new URL(returnPathOf(requested), window.location.origin)
    expect(target.origin).toBe(window.location.origin)
  },
)

it.each([
  '/.//example.test/',
  '/..//example.test/',
  '/%2e%2e//example.test/',
  'http://',
])('does not leave this web nor break with %s', (requested) => {
  const target = new URL(returnPathOf(requested), window.location.origin)
  expect(target.origin).toBe(window.location.origin)
  expect(returnPathOf(requested).startsWith('//')).toBe(false)
})

it('rejects an address with something after a space', () => {
  expect(looksLikeEmail('ana@correo.es más')).toBe(false)
})

it('rejects an address with something before a space', () => {
  expect(looksLikeEmail('mi correo ana@correo.es')).toBe(false)
})

it.each([
  'https://example.test/hojas/nueva',
  '//example.test/hojas/nueva',
  '/.//example.test/',
  '/..//example.test/',
  '/%2e%2e//example.test/',
  'http://',
])('goes to the start instead of %s', (requested) => {
  expect(returnPathOf(requested)).toBe('/')
})
