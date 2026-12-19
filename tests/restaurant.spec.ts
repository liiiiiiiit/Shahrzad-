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

test('all section prices match the supplied table', () => {
  const expected = {
    '427': [6000, 6000, 5500, 5500, 5000, 9000, 5500, 5500],
    '492': [10500, 6000, 7500, 6000, 5500, 5500, 3000],
    '967': [3500, 3500, 2500, 2500, 2500, 2500],
    '565': [3000, 2500, 3500, 2500, 2500, 4000],
    '952': [2500, 2500, 2500, 3500, 4000, 4000, 4000, 2500, 500],
    '808': [4500, 3000, 2500, 1500, 1500, 1200, 1800, 2000, 2000],
    '555': [600, 600, 500, 500, 750, 1000, 2000, 1500, 3000, 750, 3500, 2000, 10000, 1500, 250, 750],
  }
  for (const [photo, prices] of Object.entries(expected)) {
    expect(menu.filter(item => item.photo === photo).map(item => item.price)).toEqual(prices)
  }
  expect(menu.filter(item => item.visibility === 'hidden').every(item => item.photo === '555' && item.review === 'hold')).toBe(true)
})

for (const width of [320, 390, 768, 1440]) {
  test('localized routes fit at ' + width + 'px', async ({ page }) => {
    await page.setViewportSize({ width, height: width === 320 ? 568 : 844 })
    for (const locale of ['fa', 'hy', 'ru', 'en']) {
      for (const suffix of ['', '/menu', '/contact']) {
        const response = await page.goto('/' + locale + suffix)
        expect(response?.status()).toBe(200)
        await expect(page.locator('html')).toHaveAttribute('lang', locale)
        await expect(page.locator('main h1')).toBeVisible()
        await page.evaluate(() => document.fonts.ready.then(() => undefined))
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
        if (suffix === '/menu') {
          await expect(page.locator('.menu-row')).toHaveCount(54)
          expect((await page.locator('.menu-row').first().boundingBox())?.y).toBeLessThan(page.viewportSize()!.height)
        }
      }
    }
  })
}

test('four-language search, category retention and reset are usable', async ({ page }) => {
  await page.goto('/fa/menu')
  await page.getByRole('button', { name: 'سالاد و ماست' }).click()
  for (const [locale, query] of [['fa', 'سالاد شِيرازي'], ['hy', 'Շիրազի'], ['ru', 'Ширази'], ['en', 'shirazi']]) {
    await page.getByRole('combobox').selectOption(locale)
    await expect(page.locator('.filters [aria-pressed=true]')).toBeVisible()
    await page.getByRole('searchbox').fill(query)
    await expect(page.locator('.menu-row')).toHaveCount(1)
  }
  await page.getByRole('searchbox').fill('nothing matches')
  await expect(page.getByText('No dishes found for this search.', { exact: true }).last()).toBeVisible()
  await page.getByRole('button', { name: 'Clear filters' }).click()
  await expect(page.locator('.menu-row')).toHaveCount(54)
  await expect(page.getByRole('searchbox')).toBeFocused()
  await page.goto('/en')
  await expect(page.locator('.dish-card')).toHaveCount(4)
  await expect(page.getByRole('heading', { name: 'Shirazi salad' })).toBeVisible()
  await expect(page.locator('main a[href="tel:+37494806269"]')).toBeVisible()
})
