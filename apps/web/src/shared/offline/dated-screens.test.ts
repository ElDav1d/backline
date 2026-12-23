import { expect, it } from 'vitest'
import { isDatedScreen } from './dated-screens'

it.each([
  'https://x.test/hojas/Zm9vYmFy',
  'https://x.test/hojas/Zm9vYmFy?_rsc=abc',
  'https://x.test/hojas/Zm9vYmFy/dia',
  'https://x.test/hojas/Zm9vYmFy/lista-de-carga',
  'https://x.test/tratos/12',
  'https://x.test/tratos/12?_rsc=abc',
])('takes %s for a screen that says from when its data are', (address) => {
  expect(isDatedScreen(new URL(address))).toBe(true)
})

it.each([
  'https://x.test/hojas/nueva',
  'https://x.test/hojas/Zm9vYmFy/quien',
  'https://x.test/hojas/Zm9vYmFy/piezas/3',
  'https://x.test/tratos/12/no-puedo',
  'https://x.test/tratos/nuevo',
  'https://x.test/se-busca/12',
  'https://x.test/ejemplo',
])('does not take %s for one', (address) => {
  expect(isDatedScreen(new URL(address))).toBe(false)
})
