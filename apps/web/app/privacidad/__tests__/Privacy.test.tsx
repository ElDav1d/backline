import './setupTests'
import { expect, it } from 'vitest'
import { render, screen, waitFor } from '@/testing/render'
import Page from '../page'

it('asks what is done with the data under a title that has the focus', async () => {
  render(<Page />)

  const title = screen.getByRole('heading', {
    level: 1,
    name: 'Qué hacemos con tus datos',
  })
  await waitFor(() => {
    expect(title).toHaveFocus()
  })
  expect(document.title).toBe('Qué hacemos con tus datos · bookliner')
})

it('says who answers for the data and how to write to them', () => {
  render(<Page />)

  const who = screen.getByRole('region', { name: 'Quién responde de ellos' })
  expect(who).toHaveTextContent('David Vivó. Escríbele a dvivoes@yahoo.es.')
})

it('has a section for each thing it has to tell', () => {
  render(<Page />)

  const sections = screen.getAllByRole('heading', { level: 2 })
  const names = sections.map((section) => section.textContent)
  expect(names).toStrictEqual([
    'Quién responde de ellos',
    'Qué guardamos y para qué',
    'Si otra persona escribió tus datos',
    'Cuánto tiempo',
    'Quién más los toca',
    'Tus derechos',
    'Lo que se queda en tu navegador',
  ])
})

it('says how long the address of whoever asks for a code is kept', () => {
  render(<Page />)

  const howLong = screen.getByRole('region', { name: 'Cuánto tiempo' })
  expect(howLong).toHaveTextContent('La IP: dos días como mucho.')
})

it('says when it was last updated', () => {
  render(<Page />)

  const updated = screen.getByText(/^última actualización/i)
  expect(updated).toHaveTextContent(
    'Última actualización: 25 de diciembre de 2026',
  )
})
