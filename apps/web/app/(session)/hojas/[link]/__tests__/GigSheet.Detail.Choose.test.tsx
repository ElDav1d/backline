import { navigation } from './setupTests'
import { expect, it } from 'vitest'
import { render, screen, waitFor } from '@/testing/render'
import Page from '../page'
import { clickChooseWhatFits } from './helpers'
import { linkMock } from './mocks'

function withTheLink() {
  navigation.params = { link: linkMock }
}

function whoSaidTheyAreAna() {
  localStorage.setItem(
    `declared-identity:${linkMock}`,
    JSON.stringify({ name: 'Ana', band: 1, role: 'batería' }),
  )
}

it('asks whoever has not said who they are to say it before the sheet', async () => {
  withTheLink()
  render(<Page />)

  await waitFor(() => {
    expect(navigation.replace).toHaveBeenCalledWith(`/hojas/${linkMock}/quien`)
  })
  const action = screen.queryByRole('link', { name: /decir qué nos vale/i })
  expect(action).not.toBeInTheDocument()
})

it('leads whoever said who they are to answer for their band', async () => {
  withTheLink()
  whoSaidTheyAreAna()
  render(<Page />)

  await clickChooseWhatFits()

  expect(navigation.push).toHaveBeenCalledWith(`/hojas/${linkMock}/nos-vale`)
})
