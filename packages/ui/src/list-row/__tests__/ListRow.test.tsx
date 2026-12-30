// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { ListRow } from '../ListRow'
import { pressEnterOnTheRow } from './helpers'

afterEach(cleanup)

it('leads where it is told, and its link is named as its title', () => {
  render(<ListRow title="Combo" href="/se-busca/1" datum="Sábado 19" />)

  const link = screen.getByRole('link', { name: 'Combo' })
  expect(link.getAttribute('href')).toBe('/se-busca/1')
})

it('calls what it was given, from the keyboard, instead of loading the page', async () => {
  const onGo = vi.fn()
  render(
    <ListRow title="Combo" href="/se-busca/1" onGo={onGo} datum="Sábado 19" />,
  )

  await pressEnterOnTheRow()

  expect(onGo).toHaveBeenCalledOnce()
})

it('says its datum and its label', () => {
  render(
    <ListRow
      title="Combo"
      href="/se-busca/1"
      datum="Sábado 19"
      label={<span>Abierto</span>}
    />,
  )

  const row = screen.getByRole('listitem')
  expect(row.textContent).toBe('ComboSábado 19Abierto')
})

it('leads nowhere when it only informs', () => {
  render(<ListRow title="Combo" datum="Sábado 19" label="Abierto" />)

  const link = screen.queryByRole('link')
  expect(link).toBeNull()
})
