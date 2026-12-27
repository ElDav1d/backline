import './setupTests'
import { expect, it } from 'vitest'
import { render, screen, waitFor, within } from '@/testing/render'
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
  expect(document.title).toBe('Qué hacemos con tus datos · noroadie')
})

it('says who answers for the data and how to write to them', () => {
  render(<Page />)

  const who = screen.getByRole('region', { name: 'Quién responde de ellos' })
  const address = within(who).getByRole('link', { name: /dvivoes@yahoo.es/i })
  expect(who).toHaveTextContent('David Vivó. Escríbele a')
  expect(address).toHaveAttribute('href', 'mailto:dvivoes@yahoo.es')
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
    'Última actualización: 27 de diciembre de 2026',
  )
})

it.each([
  [
    'Qué guardamos y para qué',
    'Lo acordado en un trato, con el nombre, el correo y el teléfono de quien alquila: para que las dos partes sepan a qué se comprometieron. El correo no se lo enseñamos a la otra parte. Lo demás solo lo ven ellas.',
  ],
  [
    'Si otra persona escribió tus datos',
    'Nos los dio quien rellenó la hoja del concierto.',
  ],
  ['Quién más los toca', 'Vercel (la web), Render y Neon'],
  ['Quién más los toca', 'Sentry (que nos avisa de los errores)'],
  ['Tus derechos', 'Contestamos en un mes como máximo.'],
  [
    'Lo que se queda en tu navegador',
    'para leerlo sin cobertura. Si compartes el navegador, borra los datos de esta web al terminar.',
  ],
])('tells under «%s» what it has to tell', (name, sentence) => {
  render(<Page />)

  const section = screen.getByRole('region', { name })
  expect(section).toHaveTextContent(sentence)
})

it('lists what is kept and for how long', () => {
  render(<Page />)

  const what = screen.getByRole('region', { name: 'Qué guardamos y para qué' })
  const howLong = screen.getByRole('region', { name: 'Cuánto tiempo' })
  const kept = within(what).getAllByRole('listitem')
  const terms = within(howLong).getAllByRole('listitem')
  expect(kept).toHaveLength(5)
  expect(terms).toHaveLength(4)
})

it('opens each point with a label, which is not announced as strong', () => {
  render(<Page />)

  const points = screen.getAllByRole('listitem')
  const stressed = points.flatMap((point) =>
    within(point).queryAllByRole('strong'),
  )
  expect(points).toHaveLength(9)
  expect(stressed).toStrictEqual([])
})
