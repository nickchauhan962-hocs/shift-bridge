import { test, expect } from "@playwright/test";
import { assertNoRuntimeErrors, attachErrorMonitor } from "./helpers";

test.describe("Teams and Settings", () => {
  test("renders departments/roster with shift filters, switches demo user, and resets workspace", async ({
    page,
  }) => {
    const monitor = attachErrorMonitor(page);

    // Teams page
    await page.goto("/teams");
    await expect(
      page.getByRole("heading", { name: "Teams & Shifts" }),
    ).toBeVisible();
    await expect(page.getByText("PROD", { exact: true })).toBeVisible();
    await expect(page.getByText("MAINT", { exact: true })).toBeVisible();
    await expect(page.getByText("Employee Roster (8)")).toBeVisible();

    await page.getByLabel("Filter roster by shift").selectOption("Shift C (Night)");
    await expect(page.getByText("Employee Roster (1)")).toBeVisible();
    await expect(page.getByText("Carlos Rivera", { exact: true })).toBeVisible();

    // Create an extra issue so we can verify Reset restores seed count (6)
    await page.goto("/");
    await page.getByRole("button", { name: "Report Issue" }).click();
    const dialog = page.getByRole("dialog");
    await dialog.getByLabel(/Issue Title/).fill("Disposable reset test issue");
    await dialog.getByLabel(/Detailed Description/).fill("Temp test issue.");
    await dialog.getByLabel(/Location \/ Work Area/).fill("Bay 9");
    await dialog.getByRole("button", { name: "Submit Issue Report" }).click();
    await expect(dialog).toHaveCount(0);

    // Settings page
    await page.goto("/settings");
    await expect(
      page.getByText("Local Demonstration Environment"),
    ).toBeVisible();
    await expect(
      page.getByRole("main").getByText("Issues").locator(".."),
    ).toContainText("7");

    // Switch demo user
    await page.getByLabel("Current Acting Employee").selectOption("emp-4");
    await expect(page.getByText("Signed in as David Chen")).toBeVisible();

    // Reset workspace
    await page.getByRole("button", { name: "Reset Demonstration Data" }).click();
    await page.getByRole("button", { name: "Confirm Reset" }).click();
    await expect(
      page.getByRole("main").getByText("Issues").locator(".."),
    ).toContainText("6");

    assertNoRuntimeErrors(monitor);
  });
});
