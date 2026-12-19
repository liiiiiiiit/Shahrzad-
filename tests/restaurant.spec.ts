import { expect, test } from '@playwright/test'
import jsQR from 'jsqr'
import { PNG } from 'pngjs'
import { menu, publishedMenu } from '../src/menu'

test('retains all source rows and both documented portions', () => {
  expect(menu).toHaveLength(61)
  expect(new Set(menu.map(item => item.id)).size).toBe(61)
  expect(menu.filter(item => item.review === 'portion').map(item => item.price).sort()).toEqual([3500, 3500, 5500, 5500])
  expect(publishedMenu).toHaveLength(54)
  expect(menu.every(item => item.name.every(name => name.trim()) && Number.isInteger(item.price))).toBe(true)
})

test('QR route opens the menu, and explicit language links refresh correctly', async ({ page }) => {
  await page.goto('/menu')
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')
  await expect(page.getByRole('heading', { name: 'منوی شهرزاد' })).toBeVisible()
  const languages = page.getByRole('combobox')
  await expect(languages.locator('option')).toHaveText(['فارسی', 'Հայերեն', 'Русский', 'English'])
  for (const locale of ['hy', 'ru', 'en']) {
    await languages.selectOption(locale)
    await page.reload()
    await expect(page).toHaveURL(new RegExp('/' + locale + '/menu$'))
    await expect(page.locator('html')).toHaveAttribute('lang', locale)
    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr')
  }
  await page.goto('/menu')
  await expect(page.getByRole('heading', { name: 'Shahrzad menu' })).toBeVisible()
})

test('mobile menu search, prices, categories and contact links work', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 750 })
  await page.goto('/fa/menu')
  await expect(page.locator('.menu-row')).toHaveCount(54)
  await page.getByRole('searchbox').fill('زرشك پلو')
  await expect(page.locator('.menu-row')).toHaveCount(1)
  await expect(page.locator('.menu-row .price')).toContainText('۶٬۰۰۰')
  await page.getByRole('searchbox').fill('۱۰۵۰۰')
  await expect(page.locator('.menu-row').getByRole('heading')).toHaveText('چلوماهیچهٔ گوسفندی')
  await page.getByRole('button', { name: 'پاک‌کردن جست‌وجو' }).click()
  await page.getByRole('button', { name: 'سالاد و ماست' }).click()
  await expect(page.locator('.menu-row')).toHaveCount(9)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  await page.getByRole('navigation').getByRole('link', { name: 'تماس و مسیر' }).click()
  await expect(page.locator('main a[href="tel:+37494806269"]')).toBeVisible()
  await expect(page.locator('main a[href*="239427219822"]')).toBeVisible()
})

test('QR image encodes the exact menu route', async ({ page, baseURL }) => {
  await page.goto('/en/menu')
  await page.getByRole('button', { name: 'QR', exact: true }).click()
  const dialog = page.getByRole('dialog')
  const image = dialog.getByRole('img')
  await expect(image).toBeVisible()
  const png = PNG.sync.read(Buffer.from((await image.getAttribute('src'))!.split(',')[1], 'base64'))
  const decoded = jsQR(Uint8ClampedArray.from(png.data), png.width, png.height)
  expect(decoded?.data).toBe(baseURL + '/menu')
  await expect(dialog.getByRole('link', { name: 'SVG' })).toHaveAttribute('download', 'shahrzad-menu-qr.svg')
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
})
