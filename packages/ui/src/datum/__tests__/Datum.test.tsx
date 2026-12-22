// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { Datum } from '../Datum'
import { clickLink } from './helpers'

afterEach(cleanup)

it('shows what it is and what its value is', () => {
  render(
    <dl>
      <Datum label="Prueba de sonido" value="17:00" />
    </dl>,
  )

  const label = screen.getByText('Prueba de sonido')
  const value = screen.getByText('17:00')
  expect(label.tagName).toBe('DT')
  expect(value.tagName).toBe('DD')
})

it('is named by its label when it only is read', () => {
  render(
    <dl>
      <Datum label="Prueba de sonido" value="17:00" />
    </dl>,
  )

  const value = screen.getByRole('definition', { name: 'Prueba de sonido' })
  expect(value.textContent).toBe('17:00')
})

it('has no link unless it is given one', () => {
  render(
    <dl>
      <Datum label="Prueba de sonido" value="17:00" />
    </dl>,
  )

  const link = screen.queryByRole('link')
  expect(link).toBeNull()
})

it('leads where its link is told, and says which datum it is of', () => {
  render(
    <dl>
      <Datum
        label="Dirección de la sala"
        value="Calle Mayor, 12"
        link={{ label: 'Abrir en el mapa', href: '/mapa' }}
      />
    </dl>,
  )

  const link = screen.getByRole('link', { name: 'Abrir en el mapa' })
  const label = screen.getByText('Dirección de la sala')
  expect(link.getAttribute('href')).toBe('/mapa')
  expect(link.getAttribute('aria-describedby')).toBe(label.id)
})

it('calls what its link was given instead of loading the page', async () => {
  const onGo = vi.fn()
  render(
    <dl>
      <Datum
        label="Teléfono"
        value="600 11 22 33"
        link={{ label: 'Llamar', href: 'tel:+34600112233', onGo }}
      />
    </dl>,
  )

  await clickLink('Llamar')

  expect(onGo).toHaveBeenCalledOnce()
})
