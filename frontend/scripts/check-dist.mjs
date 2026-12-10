// Run last in `npm run build`: checks the HTML the build wrote, which no unit
// test sees. Every address in the sitemap must have its file, and every page
// must name its language (Polish under pl/) and its canonical address, and its
// alternates in both languages and x-default (a workshop piece written in one
// language only has none), and the workshop's feed in its language, and
// carry its content in the root (with no list still loading, when the build
// had the API's lists, or had to: REQUIRE_SNAPSHOT=1, as in production), and
// one JSON-LD block that parses, naming the person, and a piece's
// BlogPosting; 404.html must carry the not-found page's title, name no
// address at all, and leave the root empty; each feed must be well-formed
// XML; and no file
// may carry a script that runs from inline, nor a theme baked into <html>,
// nor lack boot.js (theme and language before the first paint), nor link a
// file in assets/ the build did not write, nor an og:image it lacks. An inline
// script would work locally and be blocked in production by the site's
// policy (script-src 'self').
import { access, readdir, readFile } from "fs/promises";
import path from "path";
import { pathToFileURL } from "url";
import { gzipSync } from "zlib";

const dist = process.argv[2] ?? "dist";
const exists = (file) =>
  access(file).then(
    () => true,
    () => false,
  );
const DATA_SCRIPTS = new Set(["application/json", "application/ld+json"]);
const HREFLANGS = ["en", "pl", "x-default"];
const FEEDS = { en: "workshop/feed.xml", pl: "pl/workshop/feed.xml" };
const { firstVisitScripts, notFoundHead, scriptBudgetProblem } = await import(
  pathToFileURL(path.resolve("dist-ssr/entry-server.js")).href
);

const files = (await readdir(dist, { recursive: true }))
  .filter((name) => name.endsWith(".html"))
  .sort();
const problems = [];
// Written by the prerender when it had the API's lists (src/lib/snapshot.ts).
const snapshot = await exists(path.join(dist, "snapshot.json"));
// Set where a build without the lists must not deploy (scripts/prerender.mjs).
const required = process.env.REQUIRE_SNAPSHOT === "1";
if (required && !snapshot) problems.push("snapshot.json: missing, though this build requires it");

for (const file of files) {
  const html = await readFile(path.join(dist, file), "utf8");
  const fail = (problem) => problems.push(`${file}: ${problem}`);

  for (const [, attributes] of html.matchAll(/<script\b([^>]*)>/g)) {
    const type = /\btype="([^"]*)"/.exec(attributes)?.[1];
    if (!/\bsrc=/.test(attributes) && !DATA_SCRIPTS.has(type)) fail("an inline script");
  }

  // The theme is the reader's, set by boot.js; a page must never ship one.
  if (/<html\b[^>]*\b(data-theme|class)=/.test(html)) fail("a theme baked into <html>");
  if (!html.includes('<script src="/boot.js"></script>')) fail("no boot.js");

  // Every script and style a page links (its chunks among them) is in the build.
  for (const [, href] of html.matchAll(
    /<(?:script|link)\b[^>]*\b(?:src|href)="\/(assets\/[^"]+)"/g,
  )) {
    if (!(await exists(path.join(dist, href)))) fail(`links ${href}, which the build lacks`);
  }

  // Each page's preview is a file the build carries: a piece or a thread
  // published since the cards were last drawn names a card not yet drawn.
  const image =
    /<meta property="og:image" content="https:\/\/www\.dawidhanrahan\.com\/([^"]+)"/.exec(
      html,
    )?.[1];
  if (!image) fail("no og:image on the site");
  else if (!(await exists(path.join(dist, image))))
    fail(`og:image ${image} is not in the build: run \`node og/render-cards.mjs\` and commit it`);

  const canonicals = html.match(/<link rel="canonical"/g)?.length ?? 0;
  const hreflangs = [...html.matchAll(/<link rel="alternate" hreflang="([^"]+)"/g)].map(
    ([, hreflang]) => hreflang,
  );
  // A page carries its content (scripts/prerender.mjs); 404.html none, as
  // the app renders whichever address it was opened at.
  const empty = html.includes('<div id="root"></div>');
  if (file === "404.html") {
    if (/<title>([^<]*)<\/title>/.exec(html)?.[1] !== notFoundHead.title)
      fail(`not titled "${notFoundHead.title}"`);
    if (canonicals || hreflangs.length || /property="og:(url|locale)/.test(html))
      fail("names an address, though it answers for every unknown one");
    if (!empty) fail("a rendered page, though it answers for every unknown address");
    continue;
  }
  if (empty) fail("an empty root");
  // With the API's lists in hand, a page still loading one reads a list its
  // route does not name (src/pages/routes.ts).
  if ((snapshot || required) && html.includes('data-status="loading"'))
    fail("a list loading, though the build had it");
  // A file under pl/ is the Polish page, any other the English one.
  const language = file.startsWith("pl/") ? "pl" : "en";
  // Its type first, so the hreflang check above can never count it.
  const feed = new RegExp(
    `<link rel="alternate" type="application/atom\\+xml" [^>]*href="https://[^"/]+/${FEEDS[language]}"`,
  );
  if (!feed.test(html)) fail(`no link to ${FEEDS[language]}`);
  if (!html.includes(`<html lang="${language}">`)) fail(`not <html lang="${language}">`);
  if (canonicals !== 1) fail(`${canonicals} canonical links`);
  const complete = hreflangs.join() === HREFLANGS.join();
  const oneLanguagePiece =
    hreflangs.length === 0 && /(^|\/)workshop\/[^/]+\/index\.html$/.test(file);
  if (!complete && !oneLanguagePiece) fail(`alternates ${JSON.stringify(hreflangs)}`);

  const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  if (blocks.length !== 1) fail(`${blocks.length} JSON-LD blocks`);
  for (const [, json] of blocks) {
    let types;
    try {
      types = JSON.parse(json)["@graph"].map((node) => node["@type"]);
    } catch (error) {
      fail(`JSON-LD that does not parse: ${error.message}`);
      continue;
    }
    if (!types.includes("Person")) fail("JSON-LD without the person");
    if (/(^|\/)workshop\/[^/]+\/index\.html$/.test(file) && !types.includes("BlogPosting"))
      fail("a piece without its BlogPosting");
  }
}

// The JavaScript a first visit to a page has to fetch before the page works
// (its scripts and modulepreloads: the main chunk and its route's chunks), in
// bytes gzipped, as production sends it and as a phone waits for it. One
// figure for every page, set from the heaviest once the chat and each
// language's copy left the main chunk (a Polish workshop piece, 235 kB) with
// 15 kB of room for a longer piece's text, so the build fails when a change
// makes every page heavier, or one piece far longer than any yet. Raising it is a decision about every
// visitor's first load, not a fix for a failing build: lower it as the
// chunks shrink, and raise it only on purpose.
const SCRIPT_BUDGET = 250_000;
const gzipped = new Map();
for (const file of files) {
  const scripts = [];
  for (const script of firstVisitScripts(await readFile(path.join(dist, file), "utf8"))) {
    if (!gzipped.has(script)) {
      const source = await readFile(path.join(dist, script)).catch(() => null);
      // A file the build lacks is reported above, as a link it lacks.
      gzipped.set(script, source && gzipSync(source).length);
    }
    if (gzipped.get(script) !== null) scripts.push({ file: script, bytes: gzipped.get(script) });
  }
  const problem = scriptBudgetProblem(scripts, SCRIPT_BUDGET);
  if (problem) problems.push(`${file}: ${problem}`);
}

// Every address the sitemap lists has its file, and so does 404.html. A file
// the sitemap leaves out is only the other language of a one-language piece,
// whose canonical names the page that is listed.
const sitemap = await readFile(path.join(dist, "sitemap.xml"), "utf8");
const listed = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, loc]) => {
  const { pathname } = new URL(loc);
  return pathname === "/" ? "index.html" : `${pathname.slice(1)}/index.html`;
});
if (listed.length === 0) problems.push("sitemap.xml lists no address");
for (const file of [...listed, "404.html"]) {
  if (!files.includes(file)) problems.push(`${file}: missing`);
}
for (const file of files.filter((name) => name !== "404.html" && !listed.includes(name))) {
  const html = await readFile(path.join(dist, file), "utf8");
  const canonical = /<link rel="canonical" href="([^"]+)"/.exec(html)?.[1];
  const own = `/${file.replace(/(^|\/)index\.html$/, "")}`;
  if (!canonical || new URL(canonical).pathname === own)
    problems.push(`${file}: a page the sitemap does not list`);
}
/**
 * Whether `xml` is well-formed as far as a feed needs: one root, every
 * element closed in order, every attribute quoted, and no stray `<` or bare
 * `&` in the text, which is what an unescaped title would leave.
 */
const wellFormed = (xml) => {
  const TAG = /<(\/?)([\w:-]+)(?:\s+[\w:-]+="[^"<]*")*\s*(\/?)>/g;
  const body = xml.replace(/^<\?xml [^?]*\?>\s*/, "");
  const open = [];
  let roots = 0;
  for (const [, closing, name, empty] of body.matchAll(TAG)) {
    if (closing) {
      if (open.pop() !== name) return false;
    } else {
      if (open.length === 0) roots += 1;
      if (!empty) open.push(name);
    }
  }
  const text = body.replace(TAG, "");
  return (
    open.length === 0 &&
    roots === 1 &&
    !text.includes("<") &&
    !/&(?!(?:amp|lt|gt|quot|apos|#\d+|#x[\da-f]+);)/i.test(text)
  );
};

for (const file of Object.values(FEEDS)) {
  const xml = await readFile(path.join(dist, file), "utf8").catch(() => null);
  if (xml === null) problems.push(`${file}: missing`);
  else if (!xml.includes('<feed xmlns="http://www.w3.org/2005/Atom"') || !wellFormed(xml))
    problems.push(`${file}: not a well-formed Atom feed`);
}

if (problems.length) {
  console.error(`check-dist: ${problems.length} problem(s)\n${problems.join("\n")}`);
  process.exit(1);
}
console.log(`check-dist: ${files.length} HTML files OK`);
