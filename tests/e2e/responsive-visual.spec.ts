import fs from "node:fs";
import path from "node:path";
import { test, expect } from "@playwright/test";
import { assertNoRuntimeErrors, attachErrorMonitor } from "./helpers";

const VIEWPORTS = [
  { name: "desktop-1440x900", width: 1440, height: 900 },
  { name: "laptop-1366x768", width: 1366, height: 768 },
  { name: "tablet-768x1024", width: 768, height: 1024 },
  { name: "mobile-390x844", width: 390, height: 844 },
];

const SCREENSHOT_DIR = path.resolve(
  process.cwd(),
  "artifacts/qa/screenshots",
);

test.describe("Responsive & Visual Brand QA", () => {
  for (const vp of VIEWPORTS) {
    test(`captures screenshots and validates layout & brand palette at ${vp.name}`, async ({
      page,
    }) => {
      const monitor = attachErrorMonitor(page);
      await page.setViewportSize({ width: vp.width, height: vp.height });

      const outDir = path.join(SCREENSHOT_DIR, vp.name);
      fs.mkdirSync(outDir, { recursive: true });

      const checkNoHorizontalOverflow = async (label: string) => {
        const overflow = await page.evaluate(() => {
          return (
            document.documentElement.scrollWidth >
            document.documentElement.clientWidth
          );
        });
        expect(
          overflow,
          `Horizontal overflow detected on ${label} at ${vp.name}`,
        ).toBe(false);
      };

      // 1. Overview
      await page.goto("/");
      await expect(
        page.getByRole("heading", { name: "Operational Overview" }),
      ).toBeVisible();
      await checkNoHorizontalOverflow("overview");

      // Brand palette check on body & primary CTA button
      const palette = await page.evaluate(() => {
        const bodyBg = getComputedStyle(document.body).backgroundColor;
        const primaryBtn = Array.from(document.querySelectorAll("button")).find(
          (b) => b.textContent?.includes("Report Issue"),
        );
        const btnBg = primaryBtn ? getComputedStyle(primaryBtn).backgroundColor : "";
        return { bodyBg, btnBg };
      });
      expect(palette.bodyBg).toBe("rgb(247, 248, 250)"); // #F7F8FA
      expect(palette.btnBg).toBe("rgb(36, 75, 215)"); // #244BD7
      await page.screenshot({
        path: path.join(outDir, "overview.png"),
        fullPage: true,
      });

      // 2. Issue Reporting Modal
      await page.getByRole("button", { name: "Report Issue" }).click();
      await expect(
        page.getByRole("heading", { name: "Report Operational Issue" }),
      ).toBeVisible();
      await page.screenshot({
        path: path.join(outDir, "issue-report-modal.png"),
      });
      await page.getByRole("button", { name: "Close issue reporting modal" }).click();

      // 3. Issues & Issue Detail Drawer
      await page.goto("/issues");
      await expect(
        page.getByRole("heading", { name: "Operational Issues" }),
      ).toBeVisible();
      await checkNoHorizontalOverflow("issues");
      await page.screenshot({
        path: path.join(outDir, "issues.png"),
        fullPage: true,
      });

      await page.getByText("SB-101").click();
      await expect(page.getByRole("dialog")).toBeVisible();
      await page.screenshot({
        path: path.join(outDir, "issue-detail-drawer.png"),
      });
      await page.getByRole("button", { name: "Close issue details" }).click();

      // 4. Shift Handover
      await page.goto("/handover");
      await expect(
        page.getByRole("heading", { name: "Shift Handover", exact: true }),
      ).toBeVisible();
      await checkNoHorizontalOverflow("handover");
      await page.screenshot({
        path: path.join(outDir, "handover.png"),
        fullPage: true,
      });

      // 5. Teams
      await page.goto("/teams");
      await expect(
        page.getByRole("heading", { name: "Teams & Shifts" }),
      ).toBeVisible();
      await checkNoHorizontalOverflow("teams");
      await page.screenshot({
        path: path.join(outDir, "teams.png"),
        fullPage: true,
      });

      // 6. Settings
      await page.goto("/settings");
      await expect(
        page.getByRole("heading", { name: "Workspace Settings" }),
      ).toBeVisible();
      await checkNoHorizontalOverflow("settings");
      await page.screenshot({
        path: path.join(outDir, "settings.png"),
        fullPage: true,
      });

      assertNoRuntimeErrors(monitor);
    });
  }
});
