import './setupTests'
import { expect, it } from 'vitest'
import { render, screen } from '@/testing/render'
import { openThePage, withTheWantedClosed } from './helpers'
import { today } from './mocks'

it('leads at its foot to what is done with the data', async () => {
  render(await openThePage(today))

  const link = screen.getByRole('link', { name: 'Qué hacemos con tus datos' })
  expect(link).toHaveAttribute('href', '/privacidad')
})

it('leads there too once it no longer admits replies', async () => {
  withTheWantedClosed('wanted_expired')

  render(await openThePage(today))

  const link = screen.getByRole('link', { name: 'Qué hacemos con tus datos' })
  expect(link).toHaveAttribute('href', '/privacidad')
})
