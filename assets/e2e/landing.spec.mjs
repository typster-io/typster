import { expect, test } from "@playwright/test"

for (const locale of ["en", "ru"]) {
  test(`all four examples fit and show their output on a small phone in ${locale}`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 })
    await page.goto(`/locale/${locale}`)

    const status = page.locator(".mk-mock-status")
    await status.scrollIntoViewIfNeeded()
    await expect(status).toBeInViewport({ ratio: 1 })
    const buttons = page.locator(".mk-demo-tabs").getByRole("button")
    await expect(buttons).toHaveCount(4)
    for (const button of await buttons.all()) {
      await button.scrollIntoViewIfNeeded()
      await expect(button).toBeInViewport({ ratio: 1 })
      await button.focus()
      await page.keyboard.press("Enter")
      await expect(button).toHaveAttribute("aria-pressed", "true")
      const panel = page.locator(".mk-demo-panel:visible")
      await expect(panel).toHaveId(await button.getAttribute("aria-controls"))
      await expect(panel.locator(".mk-demo-src")).toBeVisible()
      await expect(panel.locator(".mk-mock-pdf-page")).toBeVisible()
    }
  })
}

test("the FAQ row opens from its padding and closes with the keyboard", async ({ page }) => {
  await page.goto("/#faq")
  const question = page.locator("#faq summary").first()
  const answer = page.locator("#faq details p").first()
  await question.click({ position: { x: 6, y: 6 } })
  await expect(answer).toBeVisible()
  const marker = question.locator(".mk-faq-icon")
  await expect(marker).toHaveCSS("content", '"−"', { pseudo: "before" })
  await page.keyboard.press("Space")
  await expect(answer).toBeHidden()
  await expect(marker).toHaveCSS("content", '"+"', { pseudo: "before" })
})
