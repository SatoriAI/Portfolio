import { readdirSync, readFileSync } from "fs";
import { fileURLToPath } from "url";
import { describe, expect, it } from "vitest";

import { pages } from "@/config/navigation";
import { workshopArticles } from "@/content/workshop";
import { PAGES } from "@/pages/routes";

import { pageMeta } from "./pageMeta";
import { researchThreadPaths } from "./researchThreads";
import {
  absoluteUrl,
  canonicalPath,
  lastModified,
  localizedRedirects,
  notFoundHtml,
  pageAddresses,
  pageFile,
  publishedPieceSlugs,
  serveConfig,
  sitemapXml,
  sitePaths,
} from "./siteMap";
import { type ArticleHeader, parseArticle } from "./workshop";

const source = (relative: string) =>
  readFileSync(fileURLToPath(new URL(relative, import.meta.url)), "utf8");

describe("canonicalPath", () => {
  it("is lower case, without a trailing slash, and keeps the root", () => {
    expect(canonicalPath("/experience/")).toBe("/experience");
    expect(canonicalPath("/Workshop/Heat")).toBe("/workshop/heat");
    expect(canonicalPath("/")).toBe("/");
  });

  it("gives absolute addresses on the www host", () => {
    expect(absoluteUrl("/")).toBe("https://www.dawidhanrahan.com/");
    expect(absoluteUrl("/Research/")).toBe("https://www.dawidhanrahan.com/research");
  });
});

const piece = (title: string) =>
  `---\ntitle: ${title}\ndate: 2026-10-01\nformat: figure\n---\nText.`;

const pieces: ArticleHeader[] = Object.entries({
  "heat.en.md": piece("Heat"),
  "heat.pl.md": piece("Ciepło"),
  "clock.pl.md": piece("Zegar"),
  "unfinished.en.draft.md": piece("Draft"),
}).map(([path, raw]) => parseArticle(path, raw));

describe("publishedPieceSlugs", () => {
  it("lists each published piece once, whatever its languages, and no drafts", () => {
    expect(publishedPieceSlugs(pieces)).toEqual(["clock", "heat"]);
  });
});

describe("the site's addresses", () => {
  const paths = sitePaths(["/experience", "/workshop"], ["clock", "heat"]);

  it("are home, the pages and every piece", () => {
    expect(paths).toEqual(["/", "/experience", "/workshop", "/workshop/clock", "/workshop/heat"]);
  });

  it("add the workshop index's later pages once the pieces fill more than one", () => {
    const slugs = (n: number) => Array.from({ length: n }, (_, i) => `p${i}`);
    const later = (n: number) =>
      sitePaths(["/workshop"], slugs(n)).filter((path) => path.startsWith("/workshop/page/"));
    expect(later(8)).toEqual([]);
    expect(later(9)).toEqual(["/workshop/page/2"]);
    expect(later(17)).toEqual(["/workshop/page/2", "/workshop/page/3"]);
  });

  it("are each in both languages, each in a file of its own", () => {
    const addresses = pageAddresses(["/", "/experience"]).map(({ address }) => address);
    expect(addresses).toEqual(["/", "/experience", "/pl", "/pl/experience"]);
    expect(addresses.map(pageFile)).toEqual([
      "index.html",
      "experience/index.html",
      "pl/index.html",
      "pl/experience/index.html",
    ]);
  });

  it("make a sitemap of canonical addresses, each with its alternates", () => {
    const xml = sitemapXml(
      pageAddresses(paths).map(({ language, path }) => ({
        head: pageMeta(path, language, pieces),
      })),
    );
    expect(xml).toContain('xmlns:xhtml="http://www.w3.org/1999/xhtml"');
    // Every page twice, but clock, written in Polish only, once.
    expect(xml.match(/<loc>/g)).toHaveLength(paths.length * 2 - 1);
    expect(xml).toContain("<loc>https://www.dawidhanrahan.com/pl/workshop/heat</loc>");
    expect(xml).toContain("<loc>https://www.dawidhanrahan.com/pl/workshop/clock</loc>");
    expect(xml).not.toContain("<loc>https://www.dawidhanrahan.com/workshop/clock</loc>");
    expect(xml).toContain(
      '<xhtml:link rel="alternate" hreflang="x-default" href="https://www.dawidhanrahan.com/workshop/heat"/>',
    );
    expect(xml.match(/<xhtml:link/g)).toHaveLength((paths.length - 1) * 2 * 3);
  });

  it("date a piece in the sitemap, and no other page", () => {
    const xml = sitemapXml(
      pageAddresses(paths).map(({ language, path }) => ({
        head: pageMeta(path, language, pieces),
        lastmod: lastModified(path, pieces),
      })),
    );
    expect(xml).toContain(
      "<loc>https://www.dawidhanrahan.com/workshop/heat</loc>\n    <lastmod>2026-10-01</lastmod>",
    );
    expect(xml).toContain("<loc>https://www.dawidhanrahan.com/experience</loc>\n    <xhtml:link");
    expect(xml.match(/<lastmod>/g)).toHaveLength(3);
  });

  it("cover every published piece, as the site's own parser reads the folder", () => {
    const built = sitePaths(
      pages.map((page) => page.to),
      publishedPieceSlugs(workshopArticles),
    );
    const folder = fileURLToPath(new URL("../content/workshop", import.meta.url));
    const published = readdirSync(folder)
      .filter((name) => name.endsWith(".md"))
      .map((name) => parseArticle(name, readFileSync(`${folder}/${name}`, "utf8")))
      .filter((article) => !article.draft);
    expect(published.length).toBeGreaterThan(0);
    for (const article of published) expect(built).toContain(`/workshop/${article.slug}`);
  });

  it("cover every page the app routes to, so none 404s on a direct load", () => {
    const known = sitePaths(
      pages.map((page) => page.to),
      [],
    );
    // A route with a parameter must be listed here, with how its addresses
    // reach the server: /workshop/:slug from the published pieces,
    // /research/:thread from the research threads (lib/researchThreads.ts),
    // /workshop/page/:page from how many pages the published pieces fill.
    const parameterRoutes = ["/workshop/:slug", "/workshop/page/:page", "/research/:thread"];
    for (const { path } of PAGES) {
      expect(path.includes(":") ? parameterRoutes : known).toContain(path);
    }
  });
});

describe("lastModified", () => {
  const dated = (path: string, date: string) =>
    parseArticle(path, `---\ntitle: T\ndate: ${date}\nformat: figure\n---\nText.`);

  it("is the later date of a piece written in both languages", () => {
    const both = [dated("heat.en.md", "2026-10-01"), dated("heat.pl.md", "2026-10-05")];
    expect(lastModified("/workshop/heat", both)).toBe("2026-10-05");
  });

  it("is when a piece was updated, where it was", () => {
    const updated = parseArticle(
      "heat.en.md",
      "---\ntitle: T\ndate: 2026-10-01\nupdated: 2026-11-11\nformat: figure\n---\nText.",
    );
    expect(lastModified("/workshop/heat", [updated])).toBe("2026-11-11");
  });

  it("is nothing for any page but a published piece", () => {
    const draft = [dated("heat.en.draft.md", "2026-10-01")];
    expect(lastModified("/workshop/heat", draft)).toBeUndefined();
    expect(lastModified("/workshop", pieces)).toBeUndefined();
    expect(lastModified("/", pieces)).toBeUndefined();
  });
});

describe("serveConfig", () => {
  const addresses = ["/", "/experience", "/pl", "/pl/experience"];
  const moved = localizedRedirects([{ from: "/academic", to: "/research" }]);

  it("answers each address with its own file and old ones with a 301, in both languages", () => {
    const security = { source: "**", headers: [{ key: "X-Frame-Options", value: "DENY" }] };
    const config = serveConfig({ headers: [security] }, addresses, moved);
    expect(config.rewrites).toEqual([
      { source: "/", destination: "/index.html" },
      { source: "/experience", destination: "/experience/index.html" },
      { source: "/pl", destination: "/pl/index.html" },
      { source: "/pl/experience", destination: "/pl/experience/index.html" },
    ]);
    expect(config.redirects).toEqual(
      expect.arrayContaining([
        { source: "/academic", destination: "/research", type: 301 },
        { source: "/pl/academic", destination: "/pl/research", type: 301 },
      ]),
    );
    // Others' headers kept, then a page asked about on every visit, the bundle kept for good.
    expect(config.headers?.map((entry) => entry.source)).toEqual([
      "**",
      "**/*.html",
      "boot.js",
      "snapshot.json",
      "assets/**",
      "workshop/feed.xml",
      "pl/workshop/feed.xml",
      "snapshot.json",
      "vex-kb/*.json",
    ]);
    expect(config.headers?.[0]).toBe(security);
  });

  it("redirects nothing but the old addresses, so a shared link keeps its query", () => {
    const config = serveConfig({}, addresses, moved);
    expect(config.redirects?.map((redirect) => redirect.source)).toEqual([
      "/academic",
      "/pl/academic",
    ]);
    expect(config).not.toHaveProperty("trailingSlash");
  });

  it("keeps the files for machines out of search results, and no page", () => {
    const noindexed = serveConfig({}, addresses, moved)
      .headers?.filter((entry) => entry.headers.some((header) => header.key === "X-Robots-Tag"))
      .map((entry) => [entry.source, entry.headers]);
    expect(noindexed).toEqual([
      ["snapshot.json", [{ key: "X-Robots-Tag", value: "noindex" }]],
      ["vex-kb/*.json", [{ key: "X-Robots-Tag", value: "noindex" }]],
    ]);
  });

  it("sends the feeds as Atom, asked about again on every visit", () => {
    const feed = serveConfig({}, addresses, moved).headers?.find(
      (entry) => entry.source === "pl/workshop/feed.xml",
    );
    expect(feed?.headers).toEqual([
      { key: "Content-Type", value: "application/atom+xml; charset=utf-8" },
      { key: "Cache-Control", value: "no-cache" },
    ]);
  });

  it("gives the same file when merged twice, and keeps routes it does not own", () => {
    const other = { source: "/elsewhere", destination: "/other.html" };
    const once = serveConfig({ rewrites: [other] }, addresses, moved);
    expect(serveConfig(once, addresses, moved)).toEqual(once);
    expect(once.rewrites).toContainEqual(other);
  });
});

describe("notFoundHtml", () => {
  it("takes the canonical and og:url out of the real index.html, and nothing else", () => {
    const index = source("../../index.html");
    const page = notFoundHtml(index);
    expect(page).not.toMatch(/<link rel="canonical"|property="og:url"/);
    // Nor does it name a language's address: the app reads that from the address.
    expect(page).not.toMatch(/hreflang="|property="og:locale/);
    expect(page).toContain('property="og:image"');
    expect(index.length - page.length).toBeLessThan(200);
  });

  it("refuses an index.html whose tags it cannot find", () => {
    expect(() => notFoundHtml("<html></html>")).toThrow();
  });
});

describe("the research threads' pages", () => {
  it("are each an address in both languages, with a head of its own", () => {
    const addresses = pageAddresses(researchThreadPaths).map(({ address }) => address);
    expect(addresses).toContain("/research/neural-operators");
    expect(addresses).toContain("/pl/research/neural-operators");
    for (const path of researchThreadPaths) {
      const head = pageMeta(path, "pl", []);
      expect(head.canonical).toBe(`https://www.dawidhanrahan.com/pl${path}`);
      expect(head.title).toMatch(/ · Dawid Hanrahan$/);
      expect(head.alternates).toHaveLength(3);
    }
    expect(pageMeta("/research/no-such-thread", "en", []).canonical).toBeNull();
  });
});
