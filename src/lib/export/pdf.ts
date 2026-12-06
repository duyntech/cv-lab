import fs from "fs";
import puppeteer from "puppeteer-core";
import type { CvContent } from "@/lib/cv-schema";
import { renderCvToHtml } from "./html-renderer";

function findLocalBrowserExecutable(): string {
  const candidates = [
    process.env.CHROME_EXECUTABLE_PATH,
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium-browser",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  ].filter(Boolean) as string[];

  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  throw new Error(
    "Không tìm thấy trình duyệt Chrome/Edge trên máy để xuất PDF. Hãy cấu hình CHROME_EXECUTABLE_PATH trong .env."
  );
}

export async function generateCvPdfBuffer(
  content: CvContent,
  lang: "vi" | "en",
  layoutKey: string
): Promise<Buffer> {
  const html = renderCvToHtml(content, lang, layoutKey);
  const executablePath = findLocalBrowserExecutable();

  const browser = await puppeteer.launch({
    executablePath,
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox", "--disable-gpu"],
  });

  try {
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: "load" });
    const pdfBytes = await page.pdf({
      format: "A4",
      printBackground: true,
      preferCSSPageSize: true,
    });
    return Buffer.from(pdfBytes);
  } finally {
    await browser.close();
  }
}
