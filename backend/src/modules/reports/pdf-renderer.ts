import puppeteer, { type Browser } from "puppeteer";
import { logger } from "@/config/logger";

let browserPromise: Promise<Browser> | null = null;

/**
 * Lazily launches (and reuses) a single headless Chromium instance for the
 * process lifetime. Set PUPPETEER_EXECUTABLE_PATH to point at a
 * system-installed Chromium/Chrome in environments where the bundled
 * download isn't available (locked-down CI, some containers).
 */
async function getBrowser(): Promise<Browser> {
  if (!browserPromise) {
    browserPromise = puppeteer
      .launch({
        headless: true,
        executablePath: process.env.PUPPETEER_EXECUTABLE_PATH || undefined,
        args: ["--no-sandbox", "--disable-setuid-sandbox", "--disable-dev-shm-usage"],
      })
      .catch((err) => {
        browserPromise = null; // allow retry on next call instead of caching a failed launch
        throw err;
      });
  }
  return browserPromise;
}

export async function renderHtmlToPdf(html: string): Promise<Buffer> {
  const browser = await getBrowser();
  const page = await browser.newPage();
  try {
    await page.setContent(html, { waitUntil: "load" });
    const pdf = await page.pdf({
      // Page size and margins come from the template's @page rule (legal, landscape),
      // matching the wide paper the budget is printed on.
      preferCSSPageSize: true,
      printBackground: true,
    });
    return Buffer.from(pdf);
  } finally {
    await page.close();
  }
}

export async function shutdownPdfRenderer(): Promise<void> {
  if (browserPromise) {
    try {
      const browser = await browserPromise;
      await browser.close();
    } catch (err) {
      logger.warn({ err }, "Error shutting down PDF renderer browser");
    } finally {
      browserPromise = null;
    }
  }
}
