// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { createRef } from 'react'
import { afterEach, expect, it, vi } from 'vitest'
import { Button } from '../../button/Button.tsx'
import { PageBarBottom, PageBarTop } from '../PageBar.tsx'
import { pressActionWithKeyboard, tabToBack } from './helpers.ts'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

it('shows the title as the main heading', () => {
  render(<PageBarTop title="La hoja" />)

  const title = screen.getByRole('heading', { level: 1, name: 'La hoja' })

  expect(title).toBeTruthy()
})

it('gives the title ref to the heading so that the screen can focus it', () => {
  const titleRef = createRef<HTMLHeadingElement>()
  render(<PageBarTop title="La hoja" titleRef={titleRef} />)

  const title = screen.getByRole('heading', { level: 1, name: 'La hoja' })

  expect(titleRef.current).toBe(title)
})

it('lets the heading take the focus from code but not from the tab key', () => {
  render(<PageBarTop title="La hoja" />)

  const title = screen.getByRole('heading', { level: 1, name: 'La hoja' })

  expect(title.getAttribute('tabindex')).toBe('-1')
})

it('shows no link when there is nowhere to go back to', () => {
  render(<PageBarTop title="La hoja" />)

  const links = screen.queryAllByRole('link')

  expect(links).toHaveLength(0)
})

it('shows a link named after the place it goes back to', () => {
  render(
    <PageBarTop
      title="La hoja"
      back={{ href: '/conciertos', name: 'Tus conciertos' }}
    />,
  )

  const link = screen.getByRole('link', { name: 'Tus conciertos' })

  expect(link.getAttribute('href')).toBe('/conciertos')
})

it('reaches the back link with the tab key', async () => {
  render(
    <PageBarTop
      title="La hoja"
      back={{ href: '/conciertos', name: 'Tus conciertos' }}
    />,
  )

  await tabToBack()

  const link = screen.getByRole('link', { name: 'Tus conciertos' })
  expect(document.activeElement).toBe(link)
})

it('shows the actions it is given', () => {
  render(
    <PageBarBottom>
      <Button variant="secondary" waitingLabel="Quitando">
        Quitar
      </Button>
      <Button variant="primary" waitingLabel="Guardando">
        Guardar
      </Button>
    </PageBarBottom>,
  )

  const actions = screen.getAllByRole('button')

  expect(actions.map((action) => action.textContent)).toEqual([
    'Quitar',
    'Guardar',
  ])
})

it('lets the keyboard press an action', async () => {
  const onPress = vi.fn()
  render(
    <PageBarBottom>
      <Button variant="primary" waitingLabel="Guardando" onPress={onPress}>
        Guardar
      </Button>
    </PageBarBottom>,
  )

  await pressActionWithKeyboard(/guardar/i)

  expect(onPress).toHaveBeenCalledTimes(1)
})
