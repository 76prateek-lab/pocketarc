import { expect, test } from '@playwright/test'
import { disablePublicCatalog } from './catalogTestUtils'

test.beforeEach(async ({ page }) => disablePublicCatalog(page))

test('toggles and persists the application color theme', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' })
  await page.goto('/app')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await toggleTheme(page, 'Use dark mode')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', '#131617')
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await toggleTheme(page, 'Use light mode')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
})

test('opens in light on a dark device, until the player chooses otherwise', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' })
  // What earlier versions stored for every visitor.
  await page.addInitScript(() => localStorage.setItem('pocketgba-color-theme', 'system'))
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await page.getByRole('link', { name: 'Start playing' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await page.goto('/app/settings')
  await page.getByRole('combobox', { name: 'Color theme' }).selectOption('system')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await expect(page.getByText('Saved.', { exact: true })).toBeVisible()
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
})

async function toggleTheme(page: import('@playwright/test').Page, label: string) {
  const toggle = page.getByRole('button', { name: label })
  const menu = page.getByRole('button', { name: 'Open menu' })
  await expect(toggle.or(menu)).toBeVisible()
  if (!await toggle.isVisible()) await menu.click()
  await page.getByRole('button', { name: label }).click()
}
