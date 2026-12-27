import { expect, test } from '@playwright/test'
import { disablePublicCatalog } from './catalogTestUtils'

test.beforeEach(async ({ page }) => disablePublicCatalog(page))

test('explains an address that does not exist, and names each page', async ({ page }) => {
  await page.goto('/no-such-page')
  await expect(page.getByRole('heading', { level: 1, name: 'There is no page here' })).toBeVisible()
  await expect(page).toHaveTitle('Page not found · PocketArc')
  await page.getByRole('link', { name: 'Go to your shelf' }).click()
  await expect(page).toHaveTitle('Shelf · PocketArc')
  await page.goto('/privacy')
  await expect(page).toHaveTitle('Privacy Policy · PocketArc')
})

test('sends the security policy, and pages work under it', async ({ page, request }) => {
  const headers = (await request.get('/')).headers()
  expect(headers['content-security-policy']).toContain("script-src 'self';")
  expect(headers['x-frame-options']).toBe('SAMEORIGIN')
  expect((await request.get('/emulatorjs/frame.html')).headers()['content-security-policy']).toContain('wasm-unsafe-eval')
  expect(await (await request.get('/robots.txt')).text()).toContain('User-agent')

  const blocked: string[] = []
  page.on('console', (message) => { if (/content security policy/i.test(message.text())) blocked.push(message.text()) })
  for (const path of ['/', '/app', '/app/saves', '/app/settings', '/about']) {
    await page.goto(path)
    await expect(page.getByRole('heading', { level: 1 }).or(page.getByRole('heading', { name: 'Your shelf' })).first()).toBeVisible()
  }
  expect(blocked).toEqual([])
})
