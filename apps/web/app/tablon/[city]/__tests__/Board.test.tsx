import './setupTests'
import { expect, it } from 'vitest'
import { render, screen, within } from '@/testing/render'
import { openThePage, readTheMetadata } from './helpers'
import { today } from './mocks'

it('lists what is wanted in the city, with the piece, the day and the venue', async () => {
  render(await openThePage({ now: today }))

  const title = screen.getByRole('heading', {
    level: 1,
    name: 'Se busca en Vitoria-Gasteiz',
  })
  const rows = screen.getAllByRole('listitem')
  expect(title).toBeInTheDocument()
  expect(rows).toHaveLength(2)
  expect(rows[0]).toHaveTextContent(
    'Pantalla de bajoSábado 19 de diciembre, en La sala',
  )
  expect(rows[1]).toHaveTextContent('ComboMiércoles 30 de diciembre')
})

it('leads from each row to the public page of its wanted', async () => {
  render(await openThePage({ now: today }))

  const list = screen.getByRole('list', { name: 'Se busca en Vitoria-Gasteiz' })
  const links = within(list).getAllByRole('link')
  expect(links.map((link) => link.getAttribute('href'))).toEqual([
    '/se-busca/7',
    '/se-busca/4',
  ])
})

it('says what it is and what to do', async () => {
  render(await openThePage({ now: today }))

  const whatToDo = screen.getByText(/entra y responde/i)
  expect(whatToDo).toHaveTextContent(
    'Piezas que hacen falta para conciertos en esta ciudad. Si tienes alguna y puedes llevarla a la sala, entra y responde. No hace falta darse de alta.',
  )
})

it('puts the focus on the title when it opens', async () => {
  render(await openThePage({ now: today }))

  const title = screen.getByRole('heading', { level: 1 })
  expect(title).toHaveFocus()
})

it('has no search box and no buttons', async () => {
  render(await openThePage({ now: today }))

  const search = screen.queryByRole('searchbox')
  const field = screen.queryByRole('textbox')
  const button = screen.queryByRole('button')
  expect(search).not.toBeInTheDocument()
  expect(field).not.toBeInTheDocument()
  expect(button).not.toBeInTheDocument()
})

it('names the city in the tab and lets the search engines in', async () => {
  const metadata = await readTheMetadata({ now: today })

  expect(metadata.title).toBe('Se busca en Vitoria-Gasteiz')
  expect(metadata.description).toMatch(/^Piezas que hacen falta/)
  expect(metadata.robots).toBeUndefined()
})
