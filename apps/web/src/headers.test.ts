import { expect, it } from 'vitest'
import nextConfig from '../next.config'

async function rulesOfTheHeaders() {
  if (nextConfig.headers === undefined) return []
  return nextConfig.headers()
}

async function headersOf(path: string): Promise<Record<string, string>> {
  const rules = await rulesOfTheHeaders()
  const matching = rules.filter((rule) => rule.source === path)
  return Object.fromEntries(
    matching.flatMap((rule) => rule.headers.map((h) => [h.key, h.value])),
  )
}

it('does not send the sign-in address to any other site', async () => {
  const headers = await headersOf('/sign-in')
  expect(headers['Referrer-Policy']).toBe('no-referrer')
})

it('does not let another site frame the sign-in screen', async () => {
  const headers = await headersOf('/sign-in')
  expect(headers['Content-Security-Policy']).toBe("frame-ancestors 'none'")
})

it('does not send the address of a gig sheet to any other site', async () => {
  const headers = await headersOf('/hojas/:link')
  expect(headers['Referrer-Policy']).toBe('no-referrer')
})

it('asks the search engines to leave a gig sheet out', async () => {
  const headers = await headersOf('/hojas/:link')
  expect(headers['X-Robots-Tag']).toBe('noindex, nofollow')
})

it('does not let another site frame a gig sheet', async () => {
  const headers = await headersOf('/hojas/:link')
  expect(headers['Content-Security-Policy']).toBe("frame-ancestors 'none'")
})
