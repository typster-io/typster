import { test, expect } from '@playwright/test'

// Regression guard: switching language used to flash the chosen locale for a
// moment and then revert to the original once the LiveView socket connected.
// The :set_locale router plug only runs on the dead (HTTP) render; the
// connected LiveView mount restored nothing, so it fell back to the default
// locale. TypsterWeb.RestoreLocale now restores it on mount. The login page
// is a public LiveView (live_session :current_user) that carries the nav
// language toggle, so no auth is needed.
test.describe('Locale switching', () => {
  test('keeps the chosen language after the LiveView connects', async ({ page }) => {
    await page.goto('/users/log-in')
    await page.waitForFunction(() => window.liveSocket?.isConnected?.(), null, { timeout: 10_000 })

    // Default locale is English; the toggle offers switching to Russian.
    const toggle = page.locator('.mk-nav-cta a[href^="/locale/"]')
    await expect(toggle).toHaveAccessibleName('Language')
    await expect(toggle).toHaveText('RU')

    // Switch to Russian — a full navigation: GET /locale/ru -> redirect back.
    await toggle.click()
    await expect(toggle).toHaveText('EN')
    await expect(toggle).toHaveAccessibleName('Язык')

    // The revert happened on connect, so re-confirm after the socket joins and
    // any connected re-render has settled. With the bug this flips back to 'RU'.
    await page.waitForFunction(() => window.liveSocket?.isConnected?.(), null, { timeout: 10_000 })
    await page.waitForTimeout(500)
    await expect(toggle).toHaveText('EN')

    // Reset to English so the run is idempotent.
    await toggle.click()
    await page.waitForFunction(() => window.liveSocket?.isConnected?.(), null, { timeout: 10_000 })
    await expect(toggle).toHaveText('RU')
  })
})

for (const locale of ['en', 'ru']) {
  test(`compact navigation reaches a landing section by keyboard in ${locale}`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 720 })
    await page.goto(`/locale/${locale}`)
    const trigger = page.locator('[popovertarget="mk-mobile-links"]')
    await trigger.focus()
    await page.keyboard.press('Enter')
    const menu = page.locator('#mk-mobile-links')
    await expect(menu).toBeVisible()
    const pricing = menu.locator('a[href="#pricing"]')
    await pricing.focus()
    await page.keyboard.press('Enter')
    await expect(menu).toBeHidden()
    await expect(page).toHaveURL(/#pricing$/)
    await expect(page.locator('.mk-nav-cta a[href="/users/register"]')).toBeInViewport({ ratio: 1 })
  })
}

test('switching sign-in methods keeps the address and exposes one submit action', async ({ page }) => {
  await page.goto('/users/log-in')
  await page.waitForFunction(() => window.liveSocket?.isConnected?.())
  const form = page.locator('#login-form')
  await expect(form.locator('input[type=email]')).toHaveCount(1)
  await page.locator('#login-email').fill('reader@example.org')
  await page.locator('#login-method').click()
  await expect(page.locator('#login-password')).toBeVisible()
  await expect(page.locator('#login-email')).toHaveValue('reader@example.org')
  await expect(form.getByRole('button')).toHaveCount(1)
  await page.locator('#login-method').click()
  await expect(page.locator('#login-password')).toHaveCount(0)
  await expect(page.locator('#login-email')).toHaveValue('reader@example.org')
})
