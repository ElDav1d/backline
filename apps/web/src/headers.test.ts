// @vitest-environment node
import { unstable_getResponseFromNextConfig } from 'next/experimental/testing/server'
import { expect, it } from 'vitest'
import nextConfig from '../next.config'

// What a visit to the address carries: Next.js matches it against the rules.
async function headersOf(path: string) {
  const { headers } = await unstable_getResponseFromNextConfig({
    url: `https://backline.test${path}`,
    nextConfig,
  })
  return {
    referrer: headers.get('Referrer-Policy'),
    robots: headers.get('X-Robots-Tag'),
    contentSecurity: headers.get('Content-Security-Policy'),
  }
}

it('keeps the sign-in address from other sites, and the screen out of their frames', async () => {
  expect(await headersOf('/sign-in')).toMatchObject({
    referrer: 'no-referrer',
    contentSecurity: "frame-ancestors 'none'",
  })
})

it.each([
  '/hojas/abc123',
  '/hojas/abc123/dia',
  '/hojas/abc123/lista-de-carga',
  '/hojas/abc123/piezas/7/se-busca',
  '/hojas/abc123/se-busca/4/respuestas/2/retirar',
  '/tratos/12',
  '/tratos/12/horarios',
  '/tratos/12/no-puedo',
])('protects %s: no referrer, no search engine and no frame', async (path) => {
  expect(await headersOf(path)).toEqual({
    referrer: 'no-referrer',
    robots: 'noindex, nofollow',
    contentSecurity: "frame-ancestors 'none'",
  })
})

it.each(['/se-busca/4', '/se-busca/4/responder', '/se-busca/4/tarjeta'])(
  'leaves the public page %s for the search engines to find',
  async (path) => {
    expect(await headersOf(path)).toMatchObject({ robots: null })
  },
)
