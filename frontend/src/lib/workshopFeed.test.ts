import { describe, expect, it } from "vitest";

import { type ArticleHeader, parseArticle } from "./workshop";
import { feedPath, feedXml } from "./workshopFeed";

const piece = (path: string, title: string, date: string, summary = "A summary.") =>
  parseArticle(
    path,
    `---\ntitle: ${title}\ndate: ${date}\nformat: figure\nsummary: ${summary}\n---\nText.`,
  );

const pieces: ArticleHeader[] = [
  piece("heat.en.md", "Heat", "2026-10-01"),
  piece("heat.pl.md", "Ciepło", "2026-10-01"),
  piece("clock.en.md", "Clock", "2026-10-06"),
  piece("unfinished.en.draft.md", "Draft", "2026-11-01"),
];

describe("feedPath", () => {
  it("is under the workshop, in each language", () => {
    expect(feedPath("en")).toBe("/workshop/feed.xml");
    expect(feedPath("pl")).toBe("/pl/workshop/feed.xml");
  });
});

describe("feedXml", () => {
  it("holds the published pieces written in its language, newest first, no drafts", () => {
    const xml = feedXml("en", pieces);
    expect([...xml.matchAll(/<entry>\s*<title>([^<]*)</g)].map(([, title]) => title)).toEqual([
      "Clock",
      "Heat",
    ]);
    expect(feedXml("pl", pieces).match(/<entry>/g)).toHaveLength(1);
  });

  it("links each piece at its canonical address, which is also its id", () => {
    const xml = feedXml("pl", pieces);
    const url = "https://www.dawidhanrahan.com/pl/workshop/heat";
    expect(xml).toContain(`<link rel="alternate" type="text/html" href="${url}"/>`);
    expect(xml).toContain(`<id>${url}</id>`);
    expect(xml).toContain(
      '<link rel="self" type="application/atom+xml" href="https://www.dawidhanrahan.com/pl/workshop/feed.xml"/>',
    );
  });

  it("is updated as of its newest piece, never the build", () => {
    expect(feedXml("en", pieces)).toContain("<updated>2026-10-06T00:00:00Z</updated>\n  <author>");
    expect(feedXml("pl", pieces)).toContain("<updated>2026-10-01T00:00:00Z</updated>\n  <author>");
  });

  it("dates an updated piece, and the feed, by its update", () => {
    const updated = parseArticle(
      "heat.en.md",
      "---\ntitle: Heat\ndate: 2026-10-01\nupdated: 2026-11-11\nformat: figure\n---\nText.",
    );
    const xml = feedXml("en", [updated]);
    expect(xml).toContain("<published>2026-10-01T00:00:00Z</published>");
    expect(xml.match(/<updated>2026-11-11T00:00:00Z<\/updated>/g)).toHaveLength(2);
  });

  it("dates a language with no piece of its own by the other's newest", () => {
    const englishOnly = pieces.filter((p) => p.language === "en");
    expect(feedXml("pl", englishOnly)).toContain("<updated>2026-10-06T00:00:00Z</updated>");
    expect(feedXml("pl", englishOnly)).not.toContain("<entry>");
  });

  it("escapes what a title or summary could break the XML with", () => {
    const xml = feedXml("en", [piece("amp.en.md", "Fourier & <heat>", "2026-10-01", `"x" 'y'`)]);
    expect(xml).toContain("<title>Fourier &amp; &lt;heat&gt;</title>");
    expect(xml).toContain("<summary>&quot;x&quot; &apos;y&apos;</summary>");
  });
});
