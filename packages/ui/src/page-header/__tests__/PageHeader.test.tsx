// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { PageHeader } from '../PageHeader.tsx'
import { tabToBrand } from './helpers.ts'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

it('is the header of the page', () => {
  render(
    <PageHeader href="/" name="bookliner" label="bookliner, tus conciertos" />,
  )

  const header = screen.getByRole('banner')

  expect(header.tagName).toBe('HEADER')
})

it('links the brand to where it is told', () => {
  render(
    <PageHeader
      href="/conciertos"
      name="bookliner"
      label="bookliner, tus conciertos"
    />,
  )

  const brand = screen.getByRole('link', { name: 'bookliner, tus conciertos' })

  expect(brand.getAttribute('href')).toBe('/conciertos')
})

it('names the link with the label it is given', () => {
  render(
    <PageHeader href="/" name="bookliner" label="bookliner, tus conciertos" />,
  )

  const brand = screen.getByRole('link', { name: 'bookliner, tus conciertos' })

  expect(brand.getAttribute('aria-label')).toBe('bookliner, tus conciertos')
})

it('shows the name of the product', () => {
  render(
    <PageHeader href="/" name="bookliner" label="bookliner, tus conciertos" />,
  )

  const brand = screen.getByRole('link', { name: 'bookliner, tus conciertos' })

  expect(brand.textContent).toBe('bookliner')
})

it('gives the brand the focus with the tab key', async () => {
  render(
    <PageHeader href="/" name="bookliner" label="bookliner, tus conciertos" />,
  )

  await tabToBrand()

  const brand = screen.getByRole('link', { name: 'bookliner, tus conciertos' })
  expect(document.activeElement).toBe(brand)
})
