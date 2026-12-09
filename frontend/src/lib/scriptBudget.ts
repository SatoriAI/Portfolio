/**
 * The scripts a page's HTML has the browser fetch as it opens, as paths under
 * the site's root (`assets/index-….js`), each once: every `<script src>` and
 * every modulepreload, which is the main chunk and the chunks the prerender
 * links for the page (scripts/prerender.mjs). A chunk the app imports later,
 * on a reader's click, is not among them, nor is a script on another site.
 */
export const firstVisitScripts = (html: string): string[] => {
  const scripts = new Set<string>();
  for (const [tag] of html.matchAll(/<(?:script|link)\b[^>]*>/g)) {
    const isScript = tag.startsWith("<script");
    if (!isScript && !/\brel="modulepreload"/.test(tag)) continue;
    const address = new RegExp(`\\b${isScript ? "src" : "href"}="/(?!/)([^"]+)"`).exec(tag)?.[1];
    if (address) scripts.add(address);
  }
  return [...scripts];
};

const kB = (bytes: number) => `${(bytes / 1000).toFixed(1)} kB`;

/**
 * What is wrong with a page whose `scripts` (each with its size in bytes)
 * weigh more than `budget` bytes together, naming the total, the budget and
 * the three heaviest files, the first place to look; undefined when they fit.
 */
export const scriptBudgetProblem = (
  scripts: { file: string; bytes: number }[],
  budget: number,
): string | undefined => {
  const total = scripts.reduce((sum, { bytes }) => sum + bytes, 0);
  if (total <= budget) return undefined;
  const largest = [...scripts]
    .sort((a, b) => b.bytes - a.bytes)
    .slice(0, 3)
    .map(({ file, bytes }) => `${file} ${kB(bytes)}`);
  return `${kB(total)} of JavaScript (gzip) to open it, over the ${kB(budget)} budget (largest: ${largest.join(", ")})`;
};
