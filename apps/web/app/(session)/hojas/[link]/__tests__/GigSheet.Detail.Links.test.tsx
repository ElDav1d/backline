import { navigation } from './setupTests'
import { expect, it } from 'vitest'
import { render, screen } from '@/testing/render'
import { GigSheetScreen } from '../GigSheetScreen'
import { clickLink } from './helpers'
import { linkMock } from './mocks'

function whoSaidTheyAreAna() {
  navigation.params = { link: linkMock }
  localStorage.setItem(
    `declared-identity:${linkMock}`,
    JSON.stringify({ name: 'Ana', band: 1, role: 'batería' }),
  )
}

it('leads to what falls to the person on the day', async () => {
  whoSaidTheyAreAna()
  render(<GigSheetScreen />)

  const toTheDay = await screen.findByRole('link', { name: 'Lo que te toca' })

  expect(toTheDay).toHaveAttribute('href', `/hojas/${linkMock}/dia`)
})

it('leads to the load list', async () => {
  whoSaidTheyAreAna()
  render(<GigSheetScreen />)

  const toTheList = await screen.findByRole('link', {
    name: 'Ver la lista de carga',
  })

  expect(toTheList).toHaveAttribute('href', `/hojas/${linkMock}/lista-de-carga`)
})

it('goes to the day without loading the page again when the link is pressed', async () => {
  whoSaidTheyAreAna()
  render(<GigSheetScreen />)

  await clickLink('Lo que te toca')

  expect(navigation.push).toHaveBeenCalledWith(`/hojas/${linkMock}/dia`)
})
