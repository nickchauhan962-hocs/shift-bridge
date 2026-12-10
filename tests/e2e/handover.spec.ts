import { test, expect } from "@playwright/test";
import { assertNoRuntimeErrors, attachErrorMonitor } from "./helpers";

test.describe("Shift Handover Workflow", () => {
  test("creates handover, switches supervisor, acknowledges without resolving issues, and persists", async ({
    page,
  }) => {
    const monitor = attachErrorMonitor(page);
    await page.goto("/handover");

    // Create a new handover
    await page.getByLabel("Department").selectOption("dept-maint");
    await page.getByLabel("Outgoing Shift").selectOption("Shift A (Morning)");
    await page.getByLabel("Incoming Shift").selectOption("Shift B (Afternoon)");
    await page
      .getByLabel(/Important Shift Notes/)
      .fill("CNC Cell 4 seal kit courier arriving at 14:30. Keep feed rate at 75%.");

    await page.getByRole("button", { name: "Publish Shift Handover" }).click();

    // New handover HO-205 should appear with unresolved & blocked issue SB-101
    const ho205Card = page.locator("article", { hasText: "HO-205" });
    await expect(ho205Card).toBeVisible();
    await expect(ho205Card.getByText("SB-101")).toBeVisible();
    await expect(ho205Card.getByText("Pending Acknowledgment")).toBeVisible();

    // Switch acting demo user to incoming supervisor Priya Nair / Hannah Abbott
    await page.getByLabel("Acting Demo User").selectOption("emp-6");

    // Acknowledge HO-205
    await ho205Card
      .getByLabel("Acknowledgment note for HO-205")
      .fill("Reviewed Cell 4 status and parts ETA with incoming tech.");
    await ho205Card
      .getByRole("button", { name: "Acknowledge Handover" })
      .click();

    await expect(ho205Card.getByText("Acknowledged", { exact: true })).toBeVisible();
    await expect(ho205Card.getByText(/Acknowledged by Hannah Abbott/)).toBeVisible();

    // Verify linked open issue SB-101 is STILL Blocked (not Resolved or Closed)
    await expect(ho205Card.getByText("Blocked", { exact: true })).toBeVisible();

    // Refresh and verify persistence
    await page.reload();
    const reloadedCard = page.locator("article", { hasText: "HO-205" });
    await expect(reloadedCard.getByText("Acknowledged", { exact: true })).toBeVisible();
    await expect(
      reloadedCard.getByText(/Reviewed Cell 4 status and parts ETA/),
    ).toBeVisible();

    // Verify Activity History on Overview includes handover_acknowledged
    await page
      .getByRole("navigation", { name: "Primary Navigation" })
      .getByRole("link", { name: "Overview" })
      .click();
    await expect(
      page.getByText(/Acknowledged handover HO-205/),
    ).toBeVisible();

    assertNoRuntimeErrors(monitor);
  });
});
