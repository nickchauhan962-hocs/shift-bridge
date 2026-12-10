import { test, expect } from "@playwright/test";
import { assertNoRuntimeErrors, attachErrorMonitor } from "./helpers";

// 1x1 transparent PNG
const TINY_PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=",
  "base64",
);

test.describe("Issue Reporting & Persistence", () => {
  test("validates form, attaches/removes image, creates issue, updates details, and persists on reload", async ({
    page,
  }) => {
    const monitor = attachErrorMonitor(page);
    await page.goto("/");

    // Open Issue Reporting Modal
    await page.getByRole("button", { name: "Report Issue" }).click();
    const dialog = page.getByRole("dialog");
    await expect(
      dialog.getByRole("heading", { name: "Report Operational Issue" }),
    ).toBeVisible();

    // Attempt empty submission -> modal stays open due to validation
    await dialog.getByRole("button", { name: "Submit Issue Report" }).click();
    await expect(dialog).toBeVisible();

    // Fill valid issue
    await dialog.getByLabel(/Issue Title/).fill("Hydraulic seal leak on Press 1");
    await dialog
      .getByLabel(/Detailed Description/)
      .fill("Minor oil seepage observed on main cylinder seal during cycle.");
    await dialog.getByLabel("Department").selectOption("dept-maint");
    await dialog.getByLabel(/Location \/ Work Area/).fill("Press Shop — Press 1");
    await dialog.getByLabel("Issue Category").selectOption("Maintenance");
    await dialog.getByLabel("Priority").selectOption("High");

    // Test image attachment preview and removal
    const fileInput = dialog.locator("#issue-image");
    await fileInput.setInputFiles({
      name: "seal-leak.png",
      mimeType: "image/png",
      buffer: TINY_PNG,
    });
    await expect(dialog.getByAltText("Issue attachment preview")).toBeVisible();
    await dialog.getByRole("button", { name: "Remove attached image" }).click();
    await expect(dialog.getByAltText("Issue attachment preview")).toHaveCount(0);

    // Re-attach image and submit
    await dialog.locator("#issue-image").setInputFiles({
      name: "seal-leak-final.png",
      mimeType: "image/png",
      buffer: TINY_PNG,
    });
    await dialog.getByRole("button", { name: "Submit Issue Report" }).click();
    await expect(dialog).toHaveCount(0);

    // Navigate to Issues and confirm SB-107 appears
    await page
      .getByRole("navigation", { name: "Primary Navigation" })
      .getByRole("link", { name: "Issues" })
      .click();
    await expect(page).toHaveURL(/\/issues/);
    const sb107Row = page.getByRole("row", { name: /SB-107/ });
    await expect(sb107Row).toBeVisible();

    // Open detail drawer for SB-107
    await sb107Row.click();
    const drawer = page.getByRole("dialog");
    await expect(drawer.getByText("SB-107", { exact: true })).toBeVisible();

    // Add comment, change assignment, priority, due date
    await drawer.getByLabel("New comment").fill("Spare seal ordered from stores.");
    await drawer.getByRole("button", { name: "Post" }).click();
    await expect(
      drawer.getByText("Spare seal ordered from stores.").first(),
    ).toBeVisible();

    await drawer.getByLabel("Assigned Owner").selectOption("emp-5");
    await drawer.getByLabel("Priority").selectOption("Critical");
    await drawer.getByLabel("Due Date").fill("2026-12-20T14:30");

    // Reload page and verify persistence
    await page.reload();
    await expect(page.getByText("Hydraulic seal leak on Press 1")).toBeVisible();
    await page.getByText("Hydraulic seal leak on Press 1").click();
    const reloadedDrawer = page.getByRole("dialog");
    await expect(
      reloadedDrawer.getByText("Spare seal ordered from stores.").first(),
    ).toBeVisible();
    await expect(reloadedDrawer.getByLabel("Assigned Owner")).toHaveValue("emp-5");
    await expect(reloadedDrawer.getByLabel("Priority")).toHaveValue("Critical");

    assertNoRuntimeErrors(monitor);
  });
});
