import { expect, it } from 'vitest'
import { formOf, hasErrors, identityErrors, identityOf } from './identity'

it('asks for the name, the band and the role', () => {
  const errors = identityErrors({ name: '', band: '', role: '' })

  expect(errors).toEqual({ name: true, band: true, role: true })
  expect(hasErrors(errors)).toBe(true)
})

it('takes blanks as nothing written', () => {
  const errors = identityErrors({ name: '  ', band: '2', role: '\t' })

  expect(errors).toEqual({ name: true, band: false, role: true })
})

it('has no errors when all three are said', () => {
  const errors = identityErrors({ name: 'Ana', band: '2', role: 'drums' })

  expect(hasErrors(errors)).toBe(false)
})

it('keeps the name and the role without the blanks around them', () => {
  const identity = identityOf({ name: ' Ana ', band: '2', role: ' drums ' })

  expect(identity).toEqual({ name: 'Ana', band: 2, role: 'drums' })
})

it('writes a saved identity back into the form', () => {
  expect(formOf({ name: 'Ana', band: 2, role: 'drums' })).toEqual({
    name: 'Ana',
    band: '2',
    role: 'drums',
  })
})

it('writes an empty form when nobody said who they are', () => {
  expect(formOf(null)).toEqual({ name: '', band: '', role: '' })
})

it.each([
  { name: 'the name', errors: { name: true, band: false, role: false } },
  { name: 'the band', errors: { name: false, band: true, role: false } },
  { name: 'the role', errors: { name: false, band: false, role: true } },
])('has errors when only $name is wrong', ({ errors }) => {
  expect(hasErrors(errors)).toBe(true)
})
