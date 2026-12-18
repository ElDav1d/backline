import { navigation } from './setupTests'
import { expect, it } from 'vitest'
import { render, screen } from '@/testing/render'
import { GigSheetScreen } from '../GigSheetScreen'
import { clickChooseWhatFits } from './helpers'
import { linkMock } from './mocks'

function withTheLink() {
  navigation.params = { link: linkMock }
}

it('leads whoever has not said who they are to say it, before they answer', async () => {
  withTheLink()
  render(<GigSheetScreen />)

  await clickChooseWhatFits()

  expect(navigation.push).toHaveBeenCalledWith(`/hojas/${linkMock}/quien`)
})

it('leads whoever said who they are to answer for their band', async () => {
  withTheLink()
  localStorage.setItem(
    `declared-identity:${linkMock}`,
    JSON.stringify({ name: 'Ana', band: 1, role: 'batería' }),
  )
  render(<GigSheetScreen />)

  await clickChooseWhatFits()

  expect(navigation.push).toHaveBeenCalledWith(`/hojas/${linkMock}/nos-vale`)
})

it('does not offer to answer until the sheet is open', () => {
  withTheLink()
  render(<GigSheetScreen />)

  const action = screen.queryByRole('link', { name: /decir qué nos vale/i })
  expect(action).not.toBeInTheDocument()
})
