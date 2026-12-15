// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { Link } from '../Link.tsx'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

it('shows a link named after its label that goes where it is told', () => {
  render(<Link href="/entrar">Volver a entrar</Link>)

  const link = screen.getByRole('link', { name: 'Volver a entrar' })

  expect(link.getAttribute('href')).toBe('/entrar')
})
