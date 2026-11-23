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

for (const locale of ["en", "ru"]) {
  test(`pricing aligns all three plans and opens registration in ${locale}`, async ({ page }) => {
    await page.setViewportSize({ width: 920, height: 800 })
    await page.goto(`/locale/${locale}`)
    await page.locator(".mk-nav-links a[href='#pricing']").click()
    await expect(page.locator("html")).toHaveAttribute("lang", locale)

    const cards = page.locator("#pricing .mk-price")
    await expect(cards.getByRole("heading", { level: 3 })).toHaveCount(3)
    for (const selector of [".mk-price-amt", ".mk-btn", ".mk-price-list"]) {
      await expect.poll(() => cards.locator(selector).evaluateAll(elements => {
        const tops = elements.map(el => el.getBoundingClientRect().top)
        return Math.max(...tops) - Math.min(...tops)
      })).toBeLessThan(1)
    }

    await page.setViewportSize({ width: 320, height: 700 })
    for (const card of await cards.all()) {
      const action = card.getByRole("link")
      await action.scrollIntoViewIfNeeded()
      await expect(action).toBeInViewport({ ratio: 1 })
    }
    const pro = cards.nth(1).getByRole("link")
    await pro.focus()
    await page.keyboard.press("Enter")
    await expect(page).toHaveURL(/\/users\/register$/)
    await expect(page.locator("#registration_form").getByRole("textbox").first()).toBeVisible()
    await expect(page.locator("html")).toHaveAttribute("lang", locale)
  })
}
