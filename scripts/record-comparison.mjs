/**
 * Records a comparison video showing per-field render counts climbing
 * differently across all three FormBuilder variants.
 *
 * Usage (from project root):
 *   1. Make sure the dev server is running on http://127.0.0.1:5179/
 *   2. node scripts/record-comparison.mjs
 *   3. Watch the video at ./recordings/<timestamped>.webm
 */

import { chromium } from "playwright";
import { mkdirSync, renameSync, existsSync } from "node:fs";
import path from "node:path";

const URL = process.env.POC_URL ?? "http://127.0.0.1:5179/";
const OUT_DIR = path.resolve("recordings");
mkdirSync(OUT_DIR, { recursive: true });

const slow = (ms) => new Promise((r) => setTimeout(r, ms));

async function typeSlowly(page, locator, text, delay = 200) {
  await locator.click();
  for (const ch of text) {
    await locator.type(ch);
    await slow(delay);
  }
}

async function captureCounts(page) {
  return await page.evaluate(() => {
    const sections = Array.from(document.querySelectorAll("section"));
    return sections
      .map((sec) => ({
        heading: sec.querySelector("h2")?.textContent?.trim(),
        fields: Array.from(sec.querySelectorAll("label"))
          .map((lbl) => ({
            label: lbl.querySelector("span:first-child")?.textContent?.trim() ?? "",
            badge: lbl.querySelector('span[title*="rendered"]')?.textContent?.trim() ?? null,
          }))
          .filter((f) => f.badge),
      }))
      .filter((s) => s.fields.length);
  });
}

(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1280, height: 900 },
    recordVideo: {
      dir: OUT_DIR,
      size: { width: 1280, height: 900 },
    },
  });

  const page = await context.newPage();
  console.log(`→ navigating to ${URL}`);
  await page.goto(URL, { waitUntil: "networkidle" });
  await slow(800);

  // Click Side-by-side tab
  console.log("→ switching to Side-by-side tab");
  await page.getByRole("button", { name: "Side-by-side" }).click();
  await slow(1500);

  console.log("→ baseline counts:", JSON.stringify(await captureCounts(page), null, 2));

  // ── Phase 1: type into Full Name in all three forms (sequentially) ──
  console.log("→ typing into Full Name (Formik)");
  const formikForm = page.locator("section", { hasText: "Formik POC" });
  await typeSlowly(page, formikForm.locator('input[name="fullName"]'), "Alice", 220);
  await slow(800);

  console.log("→ typing into Full Name (RHF production)");
  const rhfForm = page.locator("section", { hasText: "React Hook Form POC" });
  await typeSlowly(page, rhfForm.locator('input[name="fullName"]'), "Alice", 220);
  await slow(800);

  console.log("→ typing into Full Name (RHF Optimized)");
  const optForm = page.locator("section", { hasText: "React Hook Form (Optimized)" });
  await typeSlowly(page, optForm.locator('input[name="fullName"]'), "Alice", 220);
  await slow(1500);

  console.log("→ after Full Name typing:", JSON.stringify(await captureCounts(page), null, 2));

  // Scroll to top so all three forms are revisited visually
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "smooth" }));
  await slow(1500);

  // ── Phase 2: type into Email in all three (key contrast) ──
  console.log("→ typing into Email (Formik)");
  await typeSlowly(page, formikForm.locator('input[name="email"]'), "a@b.c", 220);
  await slow(800);

  console.log("→ typing into Email (RHF production)");
  await typeSlowly(page, rhfForm.locator('input[name="email"]'), "a@b.c", 220);
  await slow(800);

  console.log("→ typing into Email (RHF Optimized)");
  await typeSlowly(page, optForm.locator('input[name="email"]'), "a@b.c", 220);
  await slow(1500);

  console.log("→ after Email typing:", JSON.stringify(await captureCounts(page), null, 2));

  // ── Phase 3: scroll through the page so viewers see all final badges ──
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "smooth" }));
  await slow(1200);
  await page.evaluate(() => window.scrollTo({ top: 800, behavior: "smooth" }));
  await slow(1500);
  await page.evaluate(() => window.scrollTo({ top: 1800, behavior: "smooth" }));
  await slow(1500);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "smooth" }));
  await slow(1200);

  await context.close();

  // Find the produced video file and rename to a stable filename
  const videoPath = await page.video()?.path();
  await browser.close();

  const finalName = `formbuilder-comparison-${Date.now()}.webm`;
  const finalPath = path.join(OUT_DIR, finalName);
  if (videoPath && existsSync(videoPath)) {
    renameSync(videoPath, finalPath);
    console.log(`\n✓ video saved: ${finalPath}`);
  } else {
    console.log(`\n(video at ${videoPath ?? "(unknown)"})`);
  }
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
