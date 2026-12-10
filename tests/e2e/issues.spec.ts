import { test, expect } from "@playwright/test";
import { assertNoRuntimeErrors, attachErrorMonitor } from "./helpers";

test.describe("Issue Management", () => {
  test("searches, filters, updates statuses (Resolved vs Closed), and records activity", async ({
    page,
  }) => {
    const monitor = attachErrorMonitor(page);
    await page.goto("/issues");

    // Search
    const search = page.getByLabel("Search issues");
    await search.fill("coolant");
    await expect(page.getByText("SB-101")).toBeVisible();
    await expect(page.getByText("SB-102")).toHaveCount(0);
    await page.getByRole("button", { name: "Reset filters" }).click();

    // Status filter
    await page.getByLabel("Filter by status").selectOption("Blocked");
    await expect(page.getByText("SB-101")).toBeVisible();
    await expect(page.getByText("SB-104")).toHaveCount(0);
    await page.getByRole("button", { name: "Reset filters" }).click();

    // Category filter
    await page.getByLabel("Filter by category").selectOption("Safety");
    await expect(page.getByText("SB-102")).toBeVisible();
    await expect(page.getByText("SB-101")).toHaveCount(0);
    await page.getByRole("button", { name: "Reset filters" }).click();

    // Department filter
    await page.getByLabel("Filter by department").selectOption("dept-qa");
    await expect(page.getByText("SB-103")).toBeVisible();
    await page.getByRole("button", { name: "Reset filters" }).click();

    // Priority filter
    await page.getByLabel("Filter by priority").selectOption("Critical");
    await expect(page.getByText("SB-101")).toBeVisible();
    await page.getByRole("button", { name: "Reset filters" }).click();

    // Overdue-only filter
    await page.getByLabel("Show overdue issues only").check();
    await expect(page.getByText("SB-101")).toBeVisible();
    await expect(page.getByText("SB-103")).toBeVisible();
    await expect(page.getByText("SB-104")).toHaveCount(0);
    await page.getByRole("button", { name: "Reset filters" }).click();

    // Open SB-103 and test Resolved vs Closed distinction
    await page.getByText("SB-103").click();
    const drawer = page.getByRole("dialog");

    await drawer
      .getByLabel("Status transition note")
      .fill("Tool offset adjusted");
    await drawer.getByRole("button", { name: "Mark Resolved" }).click();
    await expect(drawer.getByText("Resolved", { exact: true })).toBeVisible();
    await expect(
      drawer.getByText("Marked SB-103 as Resolved"),
    ).toBeVisible();

    await drawer
      .getByLabel("Status transition note")
      .fill("QA verified 20 parts");
    await drawer.getByRole("button", { name: "Verify & Close" }).click();
    await expect(drawer.getByText("Closed", { exact: true })).toBeVisible();
    await expect(
      drawer.getByText("Verified and closed SB-103"),
    ).toBeVisible();

    assertNoRuntimeErrors(monitor);
  });
});
