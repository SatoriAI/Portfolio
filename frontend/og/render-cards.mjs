// Draws the share card of every published workshop piece and research thread
// (src/lib/shareCards.ts) from og/card.html into public/og/, with headless
// Chromium so the site's own font files set the text. Run it by hand after
// publishing a piece or retitling one, and commit the PNGs: the build only
// copies them, and fails while a page's card is missing (scripts/check-dist.mjs).
//
//   node og/render-cards.mjs     (from frontend/)
//
// Needs Playwright and its Chromium where Node can require them, which the
// site does not depend on: `npm install --no-save playwright && npx
// playwright install chromium`, unless a global install is on NODE_PATH.
import { mkdir, rm, writeFile } from "fs/promises";
import { createRequire } from "module";
import path from "path";
import { fileURLToPath, pathToFileURL } from "url";
import { createServer } from "vite";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

const here = path.dirname(fileURLToPath(import.meta.url));
const out = path.join(here, "../public");
// The title's size, stepped down until it fits in three lines.
const SIZES = [68, 62, 56, 50];
const MAX_LINES = 3;

// Vite loads the site's own modules, so the cards list what the pages do.
const vite = await createServer({
  server: { middlewareMode: true, hmr: false },
  appType: "custom",
  optimizeDeps: { noDiscovery: true },
  logLevel: "error",
});
const { workshopArticles } = await vite.ssrLoadModule("/src/content/workshop/index.ts");
const { shareCardPath, shareCards } = await vite.ssrLoadModule("/src/lib/shareCards.ts");
const { loadCopy } = await vite.ssrLoadModule("/src/utils/translations.ts");
await Promise.all(["en", "pl"].map(loadCopy));
const cards = shareCards(workshopArticles);
await vite.close();

// Drawn afresh, so a piece renamed or withdrawn leaves no card behind.
await rm(path.join(out, "og"), { recursive: true, force: true });

const browser = await chromium.launch();
const page = await browser.newPage({
  viewport: { width: 1200, height: 630 },
  deviceScaleFactor: 1,
});
await page.goto(pathToFileURL(path.join(here, "card.html")).href);
await page.evaluate(() => document.fonts.ready);
// Chrome's own capture, as og/render.sh's: Playwright's screenshot asks for
// the fast encoder, whose PNGs are twice the size.
const cdp = await page.context().newCDPSession(page);

for (const card of cards) {
  const lines = await page.evaluate(
    ({ card, sizes, maxLines }) => {
      document.documentElement.lang = card.language;
      document.getElementById("label").textContent = card.label;
      const title = document.getElementById("title");
      title.textContent = card.title;
      for (const size of sizes) {
        title.style.fontSize = `${size}px`;
        const lines = Math.round(
          title.offsetHeight / parseFloat(getComputedStyle(title).lineHeight),
        );
        if (lines <= maxLines || size === sizes.at(-1)) return lines;
      }
    },
    { card, sizes: SIZES, maxLines: MAX_LINES },
  );
  if (lines > MAX_LINES) throw new Error(`"${card.title}" takes ${lines} lines on its card`);
  const file = path.join(out, shareCardPath(card));
  await mkdir(path.dirname(file), { recursive: true });
  const { data } = await cdp.send("Page.captureScreenshot", { format: "png" });
  await writeFile(file, Buffer.from(data, "base64"));
}

await browser.close();
console.log(`render-cards: ${cards.length} cards`);
