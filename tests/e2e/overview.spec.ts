import { test, expect } from "@playwright/test";
import { assertNoRuntimeErrors, attachErrorMonitor } from "./helpers";

test.describe("Overview Dashboard", () => {
  test("renders KPIs, pending handovers, watchlist, activity, and navigation", async ({
    page,
  }) => {
    const monitor = attachErrorMonitor(page);
    await page.goto("/");

    await expect(
      page.getByRole("heading", { name: "Operational Overview" }),
    ).toBeVisible();
    await expect(page.getByText("Demonstration Data:")).toBeVisible();

    const kpiSection = page.getByRole("region", { name: "Operational Metrics" });
    await expect(kpiSection.getByText("Total Reported")).toBeVisible();
    await expect(kpiSection.getByText("Pending Handovers")).toBeVisible();

    await expect(page.getByText("HO-204", { exact: true }).first()).toBeVisible();
    await expect(page.getByText("SB-101", { exact: true }).first()).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Recent Activity" }),
    ).toBeVisible();

    // Verify primary navigation works
    const nav = page.getByRole("navigation", { name: "Primary Navigation" });
    await nav.getByRole("link", { name: "Issues" }).click();
    await expect(
      page.getByRole("heading", { name: "Operational Issues" }),
    ).toBeVisible();

    await nav.getByRole("link", { name: "Shift Handover" }).click();
    await expect(
      page.getByRole("heading", { name: "Shift Handover", exact: true }),
    ).toBeVisible();

    await nav.getByRole("link", { name: "Teams" }).click();
    await expect(
      page.getByRole("heading", { name: "Teams & Shifts" }),
    ).toBeVisible();

    await nav.getByRole("link", { name: "Settings" }).click();
    await expect(
      page.getByRole("heading", { name: "Workspace Settings" }),
    ).toBeVisible();

    assertNoRuntimeErrors(monitor);
  });
});
