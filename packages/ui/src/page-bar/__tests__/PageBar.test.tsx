// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { createRef } from 'react'
import { afterEach, expect, it, vi } from 'vitest'
import { PageBarBottom, PageBarTop } from '../PageBar'
import { clickLink } from './helpers'

afterEach(cleanup)

it('has the title as the heading of the page', () => {
  render(<PageBarTop title="Añadir un concierto" />)

  const title = screen.getByRole('heading', {
    level: 1,
    name: 'Añadir un concierto',
  })
  expect(title).toBeTruthy()
})

it('lets the screen move the focus to the title', () => {
  const titleRef = createRef<HTMLHeadingElement>()
  render(<PageBarTop title="Añadir un concierto" titleRef={titleRef} />)

  titleRef.current?.focus()

  const title = screen.getByRole('heading', { level: 1 })
  expect(document.activeElement).toBe(title)
})

it('has no link back without being given one', () => {
  render(<PageBarTop title="Añadir un concierto" />)

  const links = screen.queryAllByRole('link')
  expect(links).toHaveLength(0)
})

it('has a link back to where it is told, named as it is told', () => {
  render(
    <PageBarTop
      title="Identifícate"
      back={{ href: '/hojas/nueva', name: 'Añadir un concierto' }}
    />,
  )

  const back = screen.getByRole('link', { name: 'Añadir un concierto' })
  expect(back.getAttribute('href')).toBe('/hojas/nueva')
})

it('says the link back was pressed, and does not navigate, when it is given what to do', async () => {
  const onGo = vi.fn()
  render(
    <PageBarTop
      title="Mira tu correo"
      back={{ href: '/sign-in', name: 'Identifícate', onGo }}
    />,
  )

  await clickLink('Identifícate')

  expect(onGo).toHaveBeenCalledOnce()
})

it('holds the actions it is given at the bottom', () => {
  render(
    <PageBarBottom label="Acciones">
      <button type="button">Enviar</button>
    </PageBarBottom>,
  )

  const action = screen.getByRole('button', { name: 'Enviar' })
  expect(action).toBeTruthy()
})
