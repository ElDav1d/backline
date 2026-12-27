// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, it } from 'vitest'
import { PageHeader } from '../PageHeader'

afterEach(cleanup)

it('is a link to where it is told, named by the label it is given', () => {
  render(
    <PageHeader href="/" name="noroadie" label="noroadie, tus conciertos" />,
  )

  const brand = screen.getByRole('link', { name: 'noroadie, tus conciertos' })
  expect(brand.getAttribute('href')).toBe('/')
})

it('is a banner of the page', () => {
  render(
    <PageHeader href="/" name="noroadie" label="noroadie, tus conciertos" />,
  )

  const header = screen.getByRole('banner')
  expect(header.textContent).toBe('noroadie')
})
