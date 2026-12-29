import './setupTests'
import { expect, it } from 'vitest'
import { render, screen } from '@/testing/render'
import {
  openThePage,
  readTheMetadata,
  withNothingWanted,
  withTheApiAnswering,
  withTheCityAskedIn,
} from './helpers'
import { today } from './mocks'

it('says that nothing is wanted without repeating what the address says', async () => {
  withNothingWanted('narnia')

  render(await openThePage({ city: 'narnia', now: today }))

  const title = screen.getByRole('heading', { level: 1 })
  const list = screen.queryByRole('list')
  const page = screen.getByRole('main')
  expect(title).toHaveTextContent('Ahora no se busca nada en esta ciudad.')
  expect(title).toHaveFocus()
  expect(list).not.toBeInTheDocument()
  expect(page).not.toHaveTextContent(/narnia/i)
})

it('stays out of the search engines when nothing is wanted', async () => {
  withNothingWanted('narnia')

  const metadata = await readTheMetadata({ city: 'narnia', now: today })

  expect(metadata).toEqual({
    title: 'Se busca',
    robots: { index: false, follow: false },
  })
})

it('leads to the only address of its board when the city is written in another way', async () => {
  const opened = openThePage({ city: 'VIT%C3%93RIA%20Gasteiz', now: today })

  await expect(opened).rejects.toThrow('NEXT_REDIRECT /tablon/vitoria-gasteiz')
})

it('asks for the whole city when its name has a slash', async () => {
  const asked: string[] = []
  withTheCityAskedIn(asked)

  const opened = openThePage({ city: 'Alicante%2FAlacant', now: today })

  await expect(opened).rejects.toThrow('NEXT_REDIRECT /tablon/alicante-alacant')
  expect(asked).toEqual(['Alicante/Alacant'])
})

it.each([
  [404, 'city_not_found'],
  [422, 'validation_failed'],
])('is not found when the API answers %s', async (status, code) => {
  withTheApiAnswering(status, code)

  await expect(openThePage({ city: '---', now: today })).rejects.toThrow(
    'NEXT_NOT_FOUND',
  )
})

it('fails when the API does', async () => {
  withTheApiAnswering(500, 'internal_error')

  await expect(openThePage({ now: today })).rejects.toThrow('GET /board: 500')
})
