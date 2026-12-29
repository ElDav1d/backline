import './setupTests'
import { expect, it } from 'vitest'
import { render, screen } from '@/testing/render'
import { openThePage, readTheMetadata } from './helpers'

// What was saved holds two wanted: one until 12 December at 23:59 in Madrid,
// and the other until the 20th.
const lastSecondOfTheFirst = new Date('2026-12-12T22:58:59Z')
const deadlineOfTheFirst = new Date('2026-12-12T22:59:00Z')
const deadlineOfTheLast = new Date('2026-12-20T22:59:00Z')

it('still shows a wanted on the last second before its deadline', async () => {
  render(await openThePage({ now: lastSecondOfTheFirst }))

  const wanted = screen.getByRole('link', { name: 'Pantalla de bajo' })
  expect(wanted).toBeInTheDocument()
})

it('no longer shows a saved wanted at its deadline, and keeps the others', async () => {
  render(await openThePage({ now: deadlineOfTheFirst }))

  const expired = screen.queryByRole('link', { name: 'Pantalla de bajo' })
  const other = screen.getByRole('link', { name: 'Combo' })
  expect(expired).not.toBeInTheDocument()
  expect(other).toBeInTheDocument()
})

it('is the empty page once every saved wanted is past its deadline', async () => {
  render(await openThePage({ now: deadlineOfTheLast }))

  const title = screen.getByRole('heading', { level: 1 })
  const metadata = await readTheMetadata({ now: deadlineOfTheLast })
  expect(title).toHaveTextContent('Ahora no se busca nada en esta ciudad.')
  expect(metadata.title).toBe('Se busca')
})

it('sends nothing of an expired wanted to the browser', async () => {
  const page = await openThePage({ now: deadlineOfTheLast })

  // What the page hands to the browser goes inside its HTML.
  const sent = JSON.stringify(page.props)
  expect(sent).not.toMatch(/pantalla|combo|la sala|vitoria|diciembre/i)
})
