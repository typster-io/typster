import { test, expect } from "@playwright/test"

for (const reducedMotion of ["reduce", "no-preference"]) {
  test(`theme changes on each press and survives navigation with ${reducedMotion} motion`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light", reducedMotion })
    await page.goto("/")
    const toggle = page.locator(".mk-theme-toggle")
    const root = page.locator("html")
    const background = () => root.evaluate(el => getComputedStyle(el).backgroundColor)
    const light = await background()

    await toggle.click()
    await expect(root).toHaveAttribute("data-theme", "dark")
    await expect.poll(background).not.toBe(light)
    await toggle.click()
    await expect(root).toHaveAttribute("data-theme", "light")
    await expect.poll(background).toBe(light)

    await toggle.focus()
    await page.keyboard.press("Enter")
    await page.goto("/users/log-in")
    await expect(root).toHaveAttribute("data-theme", "dark")
    await expect.poll(background).not.toBe(light)
  })
}
