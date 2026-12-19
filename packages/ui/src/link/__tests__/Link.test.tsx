// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { Link } from '../Link'
import { clickLink } from './helpers'

afterEach(cleanup)

it('leads where it is told', () => {
  render(<Link href="/hojas/link-a">Ver la lista</Link>)

  const link = screen.getByRole('link', { name: 'Ver la lista' })
  expect(link.getAttribute('href')).toBe('/hojas/link-a')
})

it('calls what it was given instead of loading the page', async () => {
  const onGo = vi.fn()
  render(
    <Link href="/hojas/link-a" onGo={onGo}>
      Ver la lista
    </Link>,
  )

  await clickLink('Ver la lista')

  expect(onGo).toHaveBeenCalledOnce()
})

it('takes its description from the label it is given', () => {
  render(
    <>
      <p id="label">Qué cargo</p>
      <Link href="/a" describedBy="label">
        Ver la lista
      </Link>
    </>,
  )

  const link = screen.getByRole('link', { name: 'Ver la lista' })
  expect(link.getAttribute('aria-describedby')).toBe('label')
})
