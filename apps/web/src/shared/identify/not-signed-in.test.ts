import { expect, it } from 'vitest'
import { NotSignedIn, retryRead } from './not-signed-in'

it('does not try again a read the API refused for want of a session', () => {
  expect(retryRead(0, new NotSignedIn())).toBe(false)
})

it('tries again a read that did not arrive, up to three times', () => {
  expect(retryRead(2, new Error('down'))).toBe(true)
  expect(retryRead(3, new Error('down'))).toBe(false)
})
