import { readdirSync } from 'node:fs'
import { expect, it } from 'vitest'
import { render, screen } from '@/testing/render'
import { ApiStatusView } from '@/features/api-status/views/ApiStatusView'
import { texts } from './es'

it('has no language prefix in the Spanish addresses', () => {
  const routes = readdirSync('app')
  expect(
    routes.filter((route) => /^(es|\[.*locale.*\])$/i.test(route)),
  ).toEqual([])
})

it('loads the Spanish texts in a screen test', () => {
  render(
    <ApiStatusView
      status="up"
      link={{ href: '/ejemplo', label: texts.apiStatus.toPublicPage }}
    />,
  )
  expect(screen.getByRole('heading')).toHaveTextContent(texts.apiStatus.title)
})
