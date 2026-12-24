import { expect, test, type Page } from '@playwright/test'
import { playTheDemo } from '../tests/demo-script.js'
import { isAccessible } from './accessibility.js'
import { lastInTheEmails } from './api-log.js'

const BAND_EMAIL = 'banda@example.com'
const SUPPLIER_EMAIL = 'alquila@example.com'

test('the demo is played from the gig sheet to the closed deal, with its two phones', async ({
  browser,
}) => {
  const band = await (await browser.newContext()).newPage()
  const supplier = await (await browser.newContext()).newPage()
  await identify(band, BAND_EMAIL)

  await playTheDemo({
    band,
    supplier,
    supplierEmail: SUPPLIER_EMAIL,
    checkTheStep: async (page, step) => {
      await hasOneTitle(page, step)
      await isAccessible(page, step)
    },
    openTheDeal: async (page) => {
      // The link of the email «Te han elegido», which identifies them.
      await page.goto(await lastInTheEmails(/(\/tratos\/\d+\?token=\S+)/))
    },
  })
})

// The tab says one thing: with two titles, which one it shows depends on the
// order in which they were mounted.
async function hasOneTitle(page: Page, step: string) {
  await expect(page.locator('title'), step).toHaveCount(1)
}

async function identify(page: Page, email: string) {
  await page.goto('/sign-in')
  await page.getByLabel('Tu correo').fill(email)
  await page.getByRole('button', { name: 'Enviar' }).click()
  const code = page.getByLabel('Código de 6 cifras')
  await expect(code).toBeVisible()
  await code.fill(await lastInTheEmails(/Tu código es (\d{6})\./))
  await page.getByRole('button', { name: 'Entrar' }).click()
  await expect(page).toHaveURL('/')
}
