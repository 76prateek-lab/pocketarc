import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { expect, test } from '@playwright/test'
import { disablePublicCatalog } from './catalogTestUtils'

test.beforeEach(async ({ page }) => disablePublicCatalog(page))

const homebrewRom = resolve('public/catalog/roms/jsmolka-hello.gba')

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

// Some WebKit builds and older Safari versions have no MediaRecorder, which EmulatorJS assumes exists.
test('starts a game in a browser that cannot record the screen', async ({ page }) => {
  test.setTimeout(60_000)
  test.skip(!existsSync(homebrewRom), 'The homebrew test game is not in the catalog.')
  await page.addInitScript(() => { Reflect.deleteProperty(window, 'MediaRecorder') })
  await page.goto('/app')
  await page.locator('input[type="file"]').setInputFiles(homebrewRom)
  await page.getByLabel('Games on your shelf').getByRole('link', { name: /Jsmolka Hello/ }).click()
  await page.getByRole('link', { name: 'Start playing' }).click()
  const frame = page.frameLocator('iframe[title="Jsmolka Hello emulator"]')
  await frame.getByText('Start Game').click()
  await expect(frame.locator('canvas')).toBeVisible({ timeout: 30_000 })
  await expect(page.getByText('Playing', { exact: true })).toBeAttached()
  await expect(page.getByText('The game did not start')).toHaveCount(0)
})
