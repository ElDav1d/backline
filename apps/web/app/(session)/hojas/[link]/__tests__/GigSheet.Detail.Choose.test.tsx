import { navigation } from './setupTests'
import { Activity } from 'react'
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

// Next.js keeps the screen it leaves, hidden, and shows it again as it was.
it('shows the sheet to whoever says who they are and comes back to it', async () => {
  withTheLink()
  const { rerender } = render(
    <Activity mode="visible">
      <Page />
    </Activity>,
  )
  await waitFor(() => {
    expect(navigation.replace).toHaveBeenCalledWith(`/hojas/${linkMock}/quien`)
  })
  rerender(
    <Activity mode="hidden">
      <Page />
    </Activity>,
  )
  whoSaidTheyAreAna()
  navigation.replace.mockClear()

  rerender(
    <Activity mode="visible">
      <Page />
    </Activity>,
  )

  const title = await screen.findByRole('heading', {
    level: 1,
    name: 'Venue A',
  })
  expect(title).toBeInTheDocument()
  expect(navigation.replace).not.toHaveBeenCalled()
})
