import { expect, test } from '@playwright/test'

const viewports = [
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 },
  { width: 1366, height: 768 },
  { width: 1280, height: 720 },
  { width: 390, height: 844 },
  { width: 375, height: 812 },
  { width: 360, height: 800 },
  { width: 430, height: 932 },
]

test('presents the public product page across target viewports', async ({ page }) => {
  await page.goto('/')

  await expect(page.getByRole('heading', { level: 1, name: 'Your GBA games, back in your pocket.' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'PocketArc home' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Start playing' })).toHaveAttribute('href', '/app')
  await expect(page.getByRole('link', { name: 'Open PocketArc' })).toHaveAttribute('href', '/app')
  for (const name of ['Three steps, then you are playing', 'Everything stays on this device', 'Three shells']) await expect(page.getByRole('heading', { level: 2, name })).toBeVisible()
  const footer = page.getByRole('contentinfo')
  await expect(footer).toContainText('PocketArc')
  await expect(footer).toContainText(`© ${new Date().getFullYear()}`)
  await expect(footer.getByLabel('Powered by 7SP')).toBeVisible()
  await expect(footer.getByRole('img', { name: '7SP' })).toBeVisible()
  await expect(footer.getByRole('navigation', { name: 'Footer navigation' })).toBeVisible()
  await expect(footer.getByRole('link', { name: 'Privacy' })).toBeVisible()

  for (const viewport of viewports) {
    await page.setViewportSize(viewport)
    await page.evaluate(() => document.fonts.ready)
    const size = `${viewport.width}x${viewport.height}`
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), `${size} should not overflow horizontally`).toBe(true)
    const console = await page.getByRole('group', { name: 'Sample handheld' }).boundingBox()
    expect(console, `${size} should show the handheld`).not.toBeNull()
    if (!console) continue
    expect(console.x).toBeGreaterThanOrEqual(0); expect(console.x + console.width).toBeLessThanOrEqual(viewport.width)
    for (const button of await page.getByRole('list', { name: 'Sample cartridges' }).getByRole('button').all()) {
      const box = await button.boundingBox(); expect(box).not.toBeNull()
      if (!box) continue
      expect(Math.min(box.width, box.height), `${size} cartridges should be easy to press`).toBeGreaterThanOrEqual(44)
      expect(box.x).toBeGreaterThanOrEqual(0); expect(box.x + box.width).toBeLessThanOrEqual(viewport.width)
      const besideConsole = box.x + box.width <= console.x + 1 || box.x >= console.x + console.width - 1 || box.y >= console.y + console.height
      expect(besideConsole, `${size} cartridges should not cover the handheld`).toBe(true)
    }
  }
})

test('slots a sample cartridge into the handheld', async ({ page }) => {
  await page.goto('/')
  const handheld = page.getByRole('group', { name: 'Sample handheld' })
  await expect(handheld.getByRole('img', { name: /ferry crosses a harbour/ })).toBeVisible()
  await page.getByRole('button', { name: 'Brass Garden' }).press('Enter')
  await expect(handheld).toContainText('Reading Brass Garden')
  await expect(handheld.getByRole('img', { name: /gardener/ })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Brass Garden', pressed: true })).toBeVisible()
  await expect(page.getByText('In the handheld: Brass Garden.')).toBeVisible()
  await page.getByRole('button', { name: 'Tide' }).click()
  await expect(handheld).toHaveAttribute('data-shell', 'tide')
})

test('skips the reading pause with Reduce Motion on', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await page.getByRole('button', { name: 'Orbit Post' }).click()
  expect(await page.getByText('Reading Orbit Post').count()).toBe(0)
  await expect(page.getByRole('img', { name: /mail rocket/ })).toBeVisible()
})

test('never uses publishers\' art and starts the application', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('img', { name: /ferry crosses a harbour/ })).toBeVisible()
  const pictures = await page.locator('img').evaluateAll((images) => images.map((image) => (image as HTMLImageElement).src))
  expect(pictures.filter((source) => source.includes('/covers/'))).toEqual([])
  await expect(page.getByText(/Pokémon|Dragon Ball|Beyblade/)).toHaveCount(0)
  await page.getByRole('link', { name: 'Start playing' }).click()
  await expect(page).toHaveURL(/\/app$/)
})

test('keeps legacy application links working', async ({ page }) => {
  await page.goto('/library')
  await expect(page).toHaveURL(/\/app$/)
  await page.goto('/app/library')
  await expect(page).toHaveURL(/\/app$/)
  await expect(page.getByRole('heading', { name: 'Your shelf' })).toBeVisible()
})
