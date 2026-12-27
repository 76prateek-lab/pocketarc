import { expect, test } from '@playwright/test'
import { disablePublicCatalog } from './catalogTestUtils'

test.beforeEach(async ({ page }) => disablePublicCatalog(page))
import { resolve } from 'node:path'

test('imports, persists, deduplicates, searches, and deletes local ROMs', async ({ page }) => {
  await page.goto('/app')
  await expect(page).toHaveURL(/\/app$/)
  await expect(page.getByRole('heading', { name: 'Your shelf' })).toBeVisible()
  const fileInput = page.locator('input[type="file"]')
  await fileInput.setInputFiles({ name: 'aurora-circuit.gba', mimeType: 'application/octet-stream', buffer: Buffer.from('aurora-rom') })
  await expect(page.getByRole('list', { name: 'Games being added' }).getByText('aurora-circuit.gba')).toBeVisible()
  await expect(page.getByText('Added to your shelf')).toBeVisible()

  await fileInput.setInputFiles({ name: 'aurora-copy.gba', mimeType: 'application/octet-stream', buffer: Buffer.from('aurora-rom') })
  await expect(page.getByText('Already on your shelf')).toBeVisible()

  await fileInput.setInputFiles([
    { name: 'verdant-quest.gba', mimeType: 'application/octet-stream', buffer: Buffer.from('verdant-rom') },
    { name: 'pixel-strikers.gba', mimeType: 'application/octet-stream', buffer: Buffer.from('pixel-rom') },
  ])
  await expect(page.getByText('3 games').first()).toBeVisible()
  await page.reload()
  await expect(page.getByText('3 games').first()).toBeVisible()

  await page.getByRole('textbox', { name: 'Search games' }).fill('Aurora')
  const library = page.getByLabel('Games on your shelf')
  await expect(library.getByRole('heading', { name: 'Aurora Circuit' })).toBeVisible()
  await expect(library.getByRole('heading', { name: 'Verdant Quest' })).toBeHidden()
  await library.getByRole('link', { name: /Aurora Circuit/ }).click()
  await expect(page).toHaveURL(/\/game\/[^/]+$/)
  await expect(
    page.getByRole('heading', { level: 1, name: 'Aurora Circuit' }),
  ).toBeVisible()
  await page.getByRole('button', { name: /Delete game/ }).click()
  await expect(page.getByRole('dialog', { name: 'Delete Aurora Circuit?' })).toBeVisible()
  await page.getByRole('dialog').getByRole('button', { name: 'Delete game' }).click()
  await expect(page).toHaveURL(/\/app$/)
  await expect(page.getByText('2 games').first()).toBeVisible()
})

test('adapts navigation to the available viewport', async ({ page }) => {
  await page.goto('/app')

  const desktopNavigation = page.getByRole('navigation', { name: 'Primary navigation' })

  if ((page.viewportSize()?.width ?? 1024) <= 760) {
    await expect(desktopNavigation).toBeHidden()
    const mobileNavigation = page.getByRole('navigation', { name: 'Mobile navigation' })
    await expect(mobileNavigation).toBeVisible()
    await expect(mobileNavigation.getByRole('link', { name: 'Shelf' })).toHaveAttribute('aria-current', 'page')
    await expect(mobileNavigation.getByRole('link', { name: 'Settings' })).toBeVisible()
    await page.getByRole('button', { name: 'Open menu' }).click()
    await expect(page.getByRole('dialog', { name: 'Menu' }).getByRole('link', { name: 'About' })).toBeVisible()
  } else {
    await expect(desktopNavigation).toBeVisible()
    await expect(page.getByRole('navigation', { name: 'Mobile navigation' })).toBeHidden()
    await expect(page.getByRole('button', { name: 'Open menu' })).toBeHidden()
  }
})

test('favorites, edits metadata, and stores a local cover', async ({ page }) => {
  await page.goto('/app')
  await page.locator('input[accept=".gba"]').setInputFiles({ name: 'library-tools.gba', mimeType: 'application/octet-stream', buffer: Buffer.from('library-tools-rom') })
  const library = page.getByLabel('Games on your shelf')
  await library.getByRole('button', { name: 'Actions for Library Tools' }).click()
  await page.getByRole('menuitem', { name: 'Favorite' }).click()
  await expect(library.getByRole('heading', { name: 'Library Tools' })).toBeVisible()

  await library.getByRole('button', { name: 'Actions for Library Tools' }).click()
  await page.getByRole('menuitem', { name: 'Edit details' }).click()
  await page.getByRole('textbox', { name: 'Title' }).fill('My Local Game')
  await page.getByRole('textbox', { name: 'Description' }).fill('Edited entirely on this device.')
  await page.locator('input[accept^="image/"]').setInputFiles(resolve('public/icons/pwa-192x192.png'))
  await page.getByRole('button', { name: 'Save changes' }).click()
  await expect(library.getByRole('heading', { name: 'My Local Game' })).toBeVisible()
  await library.getByRole('link', { name: /My Local Game/ }).click()
  await expect(page.getByText('Edited entirely on this device.')).toBeVisible()
  await expect.poll(() => page.evaluate(async () => {
    const database = await new Promise<IDBDatabase>((resolveDb, reject) => { const request = indexedDB.open('PocketGBADB'); request.onsuccess = () => resolveDb(request.result); request.onerror = () => reject(request.error) })
    return new Promise<number>((resolveCount, reject) => { const request = database.transaction('covers').objectStore('covers').count(); request.onsuccess = () => resolveCount(request.result); request.onerror = () => reject(request.error) })
  })).toBe(1)
})

test('sorts, changes view, and keeps every menu on screen', async ({ page }) => {
  await page.goto('/app')
  await page.locator('input[accept=".gba"]').setInputFiles(['zephyr-run', 'amber-dig', 'moss-garden'].map((name) => ({ name: `${name}.gba`, mimeType: 'application/octet-stream', buffer: Buffer.from(name) })))
  const shelf = page.getByRole('list', { name: 'Games on your shelf' })
  await expect(shelf.getByRole('heading')).toHaveCount(3)
  await page.getByRole('combobox', { name: 'Sort games' }).selectOption('a-z')
  await expect(shelf.getByRole('heading')).toHaveText(['Amber Dig', 'Moss Garden', 'Zephyr Run'])

  for (const view of ['Grid view', 'List view']) {
    await page.getByRole('button', { name: view }).click()
    for (const title of ['Amber Dig', 'Moss Garden', 'Zephyr Run']) {
      await shelf.getByRole('button', { name: `Actions for ${title}` }).click()
      const box = await page.getByRole('menu').boundingBox()
      expect(box!.x, `${title} in ${view}`).toBeGreaterThanOrEqual(0)
      expect(box!.x + box!.width).toBeLessThanOrEqual(page.viewportSize()!.width)
      await page.keyboard.press('Escape')
      await page.mouse.click(2, 2)
    }
  }

  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
  await shelf.getByRole('link', { name: 'Zephyr Run' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Zephyr Run' })).toBeVisible()
  expect(await page.evaluate(() => window.scrollY)).toBe(0)
})
