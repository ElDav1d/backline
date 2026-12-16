import { expect, it } from 'vitest'
import { carriesASecret } from './secret-addresses'

it('does not save the page of the link of the email', () => {
  expect(carriesASecret(new URL('https://x.test/sign-in?token=abc'))).toBe(true)
})

it('does not save the page to identify oneself, with or without the secret', () => {
  expect(carriesASecret(new URL('https://x.test/sign-in'))).toBe(true)
})

it('does not save any address with a code in it', () => {
  expect(carriesASecret(new URL('https://x.test/hojas/h1?code=482015'))).toBe(
    true,
  )
})

it('saves an ordinary address', () => {
  expect(carriesASecret(new URL('https://x.test/ejemplo'))).toBe(false)
})
