import { Page, expect } from "@playwright/test";

export interface ErrorMonitor {
  consoleErrors: string[];
  pageErrors: string[];
  failedRequests: string[];
  httpErrors: string[];
}

export function attachErrorMonitor(page: Page): ErrorMonitor {
  const monitor: ErrorMonitor = {
    consoleErrors: [],
    pageErrors: [],
    failedRequests: [],
    httpErrors: [],
  };

  page.on("console", (msg) => {
    if (msg.type() === "error") {
      monitor.consoleErrors.push(msg.text());
    }
  });

  page.on("pageerror", (err) => {
    monitor.pageErrors.push(err.message);
  });

  page.on("requestfailed", (req) => {
    const errText = req.failure()?.errorText ?? "failed";
    const url = req.url();
    // Ignore aborted Next.js dev-server RSC prefetches / HMR polls during navigation
    if (
      errText === "net::ERR_ABORTED" &&
      (url.includes("_rsc=") || url.includes("webpack.hot-update"))
    ) {
      return;
    }
    monitor.failedRequests.push(`${req.method()} ${url}: ${errText}`);
  });

  page.on("response", (res) => {
    if (res.status() >= 400 && !res.url().includes("favicon.ico")) {
      monitor.httpErrors.push(`${res.status()} ${res.url()}`);
    }
  });

  return monitor;
}

export function assertNoRuntimeErrors(monitor: ErrorMonitor) {
  expect(monitor.pageErrors, `Page errors: ${monitor.pageErrors.join("; ")}`).toEqual([]);
  expect(monitor.consoleErrors, `Console errors: ${monitor.consoleErrors.join("; ")}`).toEqual([]);
  expect(monitor.failedRequests, `Failed requests: ${monitor.failedRequests.join("; ")}`).toEqual([]);
  expect(monitor.httpErrors, `HTTP errors: ${monitor.httpErrors.join("; ")}`).toEqual([]);
}
