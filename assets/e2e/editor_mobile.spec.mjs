import { test, expect } from "@playwright/test";
import { uniqueProjectName, projectRow } from "./unique_project.mjs";

async function openMobileEditor(page) {
  const name = uniqueProjectName("Mobile editor");
  await page.goto("/projects");
  await page.waitForFunction(() => window.liveSocket?.isConnected?.(), null, {
    timeout: 10_000,
  });
  await page.locator("#new-project-button").click();
  await page.locator('.ts-dialog input[name="name"]').fill(name);
  await page.locator('.ts-dialog button[type="submit"]').click();
  await expect(page.locator(".ts-dialog")).not.toBeVisible();
  await projectRow(page, name).getByRole("link", { name: "Open" }).click();
  await expect(page).toHaveURL(/\/projects\/.+\/edit/);
}

test.describe("Mobile editor workspace", () => {
  test("switches files, source, and preview without a cramped three-pane layout", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await openMobileEditor(page);

    const switcher = page.locator("#editor-panel-switcher");
    const files = switcher.getByRole("tab", { name: "Files" });
    const source = switcher.getByRole("tab", { name: "Source" });
    const preview = switcher.getByRole("tab", { name: "Preview" });

    await expect(switcher).toBeVisible();
    await expect(page.locator("#editor-share-button")).toBeVisible();
    await expect(page.locator(".ts-tb__omni")).toBeVisible();
    await expect(page.locator(".ts-tb__lang")).toBeVisible();
    await expect(page.locator("#editor-save-status-mobile")).toBeVisible();
    await expect(source).toHaveAttribute("aria-selected", "true");
    await expect(page.locator("#editor-source")).toBeVisible();
    await expect(page.locator("#editor-sidebar")).toBeHidden();
    await expect(page.locator("#editor-source-chrome")).toBeVisible();

    await page.locator("[data-editor-open-files]").click();
    await expect(files).toHaveAttribute("aria-selected", "true");
    await expect(page.locator("#editor-sidebar")).toBeVisible();
    await page.locator("#create-main-file-button").click();
    const draft = page.locator('#new-file-form input[name="path"]');
    await draft.fill("main.typ");
    await draft.press("Enter");
    await expect(source).toHaveAttribute("aria-selected", "true");
    await expect(page.locator("#editor-source")).toBeVisible();

    // A narrow source pane keeps the filename and formatting actions on separate rows.
    const sourceChrome = page.locator("#editor-source-chrome");
    const activeTab = sourceChrome.locator(".ts-tab.is-active");
    const formatbar = sourceChrome.locator(".ts-formatbar");
    await expect(activeTab).toBeVisible();
    await expect(formatbar.locator('button[aria-label="Find & replace"]').first()).toBeVisible();
    const [tabBox, formatBox] = await Promise.all([
      activeTab.boundingBox(),
      formatbar.boundingBox(),
    ]);
    expect(formatBox.y).toBeGreaterThanOrEqual(tabBox.y + tabBox.height);
    await expect(formatbar.getByRole("button", { name: "Find & replace" })).toBeInViewport({ ratio: 1 });

    const cm = page.locator("#editor-container .cm-content");
    await cm.click();
    await page.keyboard.type("= Title\n\n== Section\ntext");
    await expect(page.locator("#outline .ts-outline__item").first()).toBeAttached();

    await files.click();
    await page.locator("#file-tree-main button.ts-tree__open").click();
    await expect(source).toHaveAttribute("aria-selected", "true");

    await files.click();
    await page.locator("#outline .ts-outline__item").first().click();
    await expect(source).toHaveAttribute("aria-selected", "true");

    await preview.click();
    await expect(preview).toHaveAttribute("aria-selected", "true");
    await expect(page.locator("#editor-preview")).toBeVisible();
    await expect(page.locator("#editor-source")).toBeHidden();

    await preview.focus();
    await page.keyboard.press("ArrowLeft");
    await page.keyboard.press("Enter");
    await expect(source).toHaveAttribute("aria-selected", "true");
    await expect(page.locator("#editor-container .cm-content")).toBeVisible({
      timeout: 10_000,
    });

    await page.setViewportSize({ width: 768, height: 1024 });
    await preview.click();
    await expect(page.locator("#editor-preview")).toBeVisible();
    await expect(page.locator("#editor-source")).toBeHidden();

    await files.click();
    await expect(page.locator("#editor-sidebar")).toBeVisible();

    const row = page
      .locator("#file-tree-main .ts-tree__item")
      .filter({ hasText: "main.typ" });
    await expect(row).toBeVisible();
    page.once("dialog", (dialog) => dialog.dismiss());
    await row.locator("[data-confirm]").click();
    await expect(row).toBeVisible();

    await page.locator("#create-folder-button").click();
    await draft.fill("chapters");
    await draft.press("Enter");
    await files.click();
    const folder = page.locator('#file-tree-main button[phx-value-path="chapters"]');
    await expect(folder).toHaveAttribute("aria-expanded", "true");
    await folder.click();
    await expect(folder).toHaveAttribute("aria-expanded", "false");
    await folder.click();
    await page.locator("#file-tree-main .ts-tree__open").filter({ hasText: "untitled.typ" }).click();
    await expect(source).toHaveAttribute("aria-selected", "true");
    await expect(page.locator("#editor-tabs .is-active")).toContainText("untitled.typ");
    const mainTab = page.getByRole("button", { name: "main.typ", exact: true });
    await mainTab.focus();
    await page.keyboard.press("Enter");
    await expect(mainTab).toHaveAttribute("aria-pressed", "true");
    const close = page.getByRole("button", { name: "Close main.typ", exact: true });
    await close.focus();
    await page.keyboard.press("Enter");
    await expect(mainTab).toHaveCount(0);


  });
});
