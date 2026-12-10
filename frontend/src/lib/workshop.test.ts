import { describe, expect, it } from "vitest";

import {
  articlesFor,
  formatDate,
  fromIndexPage,
  indexPageFor,
  indexPageFrom,
  pageCount,
  pageOf,
  parseArticle,
  parseHeader,
  parsePageNumber,
  readingMinutes,
  splitSections,
  workshopPagePath,
} from "./workshop";

const file = (header: string, body = "Tekst.") => `---\n${header}\n---\n${body}`;

describe("parseHeader", () => {
  it("reads key: value lines, keeping colons inside values", () => {
    const { header, body } = parseHeader(file('title: "Fale: na zegarze"\ndate: 2026-10-01'));
    expect(header).toEqual({ title: "Fale: na zegarze", date: "2026-10-01" });
    expect(body).toBe("Tekst.");
  });

  it("leaves a file without a header as all body", () => {
    expect(parseHeader("Just text.")).toEqual({ header: {}, body: "Just text." });
  });
});

describe("readingMinutes", () => {
  it("rounds up at 200 words a minute, and never says zero", () => {
    expect(readingMinutes("słowo ".repeat(201))).toBe(2);
    expect(readingMinutes("")).toBe(1);
  });
});

describe("parseArticle", () => {
  const header = "title: Grokking\ndate: 2026-10-01\nformat: figure\nsummary: Trzy przebiegi.";

  it("refuses the slug the index's later pages are at", () => {
    expect(() => parseArticle("page.en.md", file(header))).toThrow(/reserved/);
  });

  it("takes the slug and language from the file name", () => {
    const article = parseArticle("/src/content/workshop/grokking.pl.md", file(header));
    expect(article).toMatchObject({ slug: "grokking", language: "pl", draft: false });
  });

  it("reads its tags as a trimmed list, and none when there are none", () => {
    const tagged = parseArticle(
      "grokking.pl.md",
      file(`${header}\ntags: grokking, transformery , arytmetyka modularna`),
    );
    expect(tagged.tags).toEqual(["grokking", "transformery", "arytmetyka modularna"]);
    expect(parseArticle("grokking.pl.md", file(header)).tags).toEqual([]);
  });

  it("reads a description for search results apart from the summary, typeset", () => {
    const described = parseArticle(
      "grokking.pl.md",
      file(`${header}\ndescription: Model najpierw zapamiętuje, a potem uogólnia.`),
    );
    expect(described.summary).toBe("Trzy przebiegi.");
    expect(described.description).toBe("Model najpierw zapamiętuje, a\u00a0potem uogólnia.");
    expect(parseArticle("grokking.pl.md", file(header)).description).toBeUndefined();
  });

  it("marks a draft by its file name", () => {
    expect(parseArticle("grokking.en.draft.md", file(header))).toMatchObject({
      slug: "grokking",
      language: "en",
      draft: true,
    });
  });

  it("reads when a piece was updated, and refuses an update dated before it was published", () => {
    const dated = (lines: string) => file(`title: X\ndate: 2026-10-20\nformat: proof\n${lines}`);
    expect(parseArticle("x.en.md", dated("updated: 2026-11-11")).updated).toBe("2026-11-11");
    expect(parseArticle("x.en.md", dated("")).updated).toBeUndefined();
    expect(() => parseArticle("x.en.md", dated("updated: 2026-10-19"))).toThrow();
    expect(() => parseArticle("x.en.md", dated("updated: soon"))).toThrow();
  });

  it("refuses a file without a language in its name, or without a date", () => {
    expect(() => parseArticle("grokking.md", file(header))).toThrow();
    expect(() => parseArticle("grokking.pl.md", file("title: X\nformat: proof"))).toThrow();
  });
});

describe("articlesFor", () => {
  const make = (slug: string, language: "pl" | "en", date: string, draft = false) =>
    parseArticle(
      `${slug}.${language}${draft ? ".draft" : ""}.md`,
      file(`title: ${slug}\ndate: ${date}\nformat: proof`),
    );
  const all = [
    make("old", "pl", "2026-01-01"),
    make("old", "en", "2026-01-01"),
    make("new", "pl", "2026-05-01"),
    make("wip", "pl", "2026-09-01", true),
  ];

  it("shows each piece once, newest first, in the reader's language where it exists", () => {
    const shown = articlesFor(all, "en");
    expect(shown.map((a) => [a.slug, a.language, a.inOtherLanguage])).toEqual([
      ["new", "pl", true],
      ["old", "en", false],
    ]);
  });

  it("leaves drafts out unless asked for", () => {
    expect(articlesFor(all, "pl").map((a) => a.slug)).not.toContain("wip");
    expect(articlesFor(all, "pl", { drafts: true })[0].slug).toBe("wip");
  });
});

describe("paging the index", () => {
  const list = (n: number) => Array.from({ length: n }, (_, i) => i + 1);

  it("counts pages, one even when there is nothing to list", () => {
    expect([0, 1, 8, 9, 16, 17].map((n) => pageCount(n))).toEqual([1, 1, 1, 2, 2, 3]);
  });

  it("cuts a page out, with the pages either side", () => {
    expect(pageOf(list(17), 1)).toEqual({
      pieces: list(8),
      page: 1,
      total: 3,
      newer: null,
      older: 2,
    });
    expect(pageOf(list(17), 2)).toMatchObject({ pieces: list(16).slice(8), newer: 1, older: 3 });
    expect(pageOf(list(17), 3)).toMatchObject({ pieces: [17], newer: 2, older: null });
    expect(pageOf(list(4), 1)).toMatchObject({ total: 1, newer: null, older: null });
  });

  it("keeps the first page at the workshop's own address", () => {
    expect(workshopPagePath(1)).toBe("/workshop");
    expect(workshopPagePath(3)).toBe("/workshop/page/3");
  });

  it("finds the index's pages, but no page past the last nor the first under a second name", () => {
    expect(indexPageFor(undefined, 1)).toBe(1);
    expect(indexPageFor("2", 3)).toBe(2);
    expect(indexPageFor("1", 3)).toBeNull();
    expect(indexPageFor("2", 1)).toBeNull();
    expect(indexPageFor("x", 3)).toBeNull();
  });

  it("leads a piece back to the index page it was opened from", () => {
    expect(fromIndexPage(1)).toBeUndefined();
    expect(indexPageFrom(fromIndexPage(3), 3)).toBe(3);
    expect(indexPageFrom(fromIndexPage(1), 3)).toBe(1);
  });

  it("falls back to the first page for a state that names no page there still is", () => {
    for (const state of [null, undefined, {}, "3", { workshopPage: "3" }, { workshopPage: 2.5 }]) {
      expect(indexPageFrom(state, 3)).toBe(1);
    }
    expect(indexPageFrom({ workshopPage: 4 }, 3)).toBe(1);
    expect(indexPageFrom({ workshopPage: 0 }, 3)).toBe(1);
  });

  it("reads only plain page numbers within the pages there are", () => {
    expect(parsePageNumber("2", 3)).toBe(2);
    expect(parsePageNumber("3", 3)).toBe(3);
    for (const raw of [undefined, "0", "4", "02", "2x", "-1", "1.5", ""]) {
      expect(parsePageNumber(raw, 3)).toBeNull();
    }
  });
});

describe("formatDate", () => {
  it("writes the date in full", () => {
    expect(formatDate("2026-10-01", "pl")).toBe("1 października 2026");
    expect(formatDate("2026-10-01", "en")).toBe("1 October 2026");
  });
});

describe("splitSections", () => {
  it("cuts at ## headings, keeping the part before the first", () => {
    expect(splitSections("Intro.\n\n## One\n\nText one.\n\n## Two\n\nText two.")).toEqual([
      { heading: undefined, body: "Intro." },
      { heading: "One", body: "Text one." },
      { heading: "Two", body: "Text two." },
    ]);
  });

  it("starts with a heading when there is no intro, and leaves ### alone", () => {
    expect(splitSections("## One\n\n### Sub\n\nText.")).toEqual([
      { heading: "One", body: "### Sub\n\nText." },
    ]);
  });

  it("treats a ## inside a code block as code", () => {
    const [only] = splitSections("```\n## not a heading\n```");
    expect(only.heading).toBeUndefined();
    expect(only.body).toContain("## not a heading");
  });

  it("gives each footnote's definition to the section that cites it", () => {
    const sections = splitSections("A[^a].\n\n## B\n\nB[^b].\n\n[^a]: Note a.\n[^b]: Note b.");
    expect(sections[0].body).toBe("A[^a].\n\n[^a]: Note a.");
    expect(sections[1].body).toBe("B[^b].\n\n[^b]: Note b.");
  });
});
