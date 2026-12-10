import { describe, expect, it } from "vitest";

import { pages } from "@/config/navigation";
import { translations } from "@/utils/translations";

import { pageMeta, pageMetaPaths } from "./pageMeta";
import type { ArticleHeader } from "./workshop";

const SITE = "https://www.dawidhanrahan.com";

const piece = (slug: string, language: "en" | "pl", title: string): ArticleHeader => ({
  slug,
  language,
  title,
  date: "2026-10-01",
  format: "figure",
  summary: `${title}, briefly`,
  showcase: false,
  tags: [],
  draft: false,
  minutes: 1,
});
const pieces = [
  piece("heat", "en", "Heat"),
  piece("heat", "pl", "Ciepło"),
  piece("clock", "en", "Clock"),
];

describe("pageMeta", () => {
  it("has its own title and description for every standalone page", () => {
    expect(pageMetaPaths).toEqual(["/", ...pages.map((page) => page.to)]);
  });

  it("gives each language its own text and canonical, alternates the same in both", () => {
    const en = pageMeta("/research", "en", pieces);
    const pl = pageMeta("/research", "pl", pieces);
    expect(en.title).not.toBe(pl.title);
    expect(en.canonical).toBe(`${SITE}/research`);
    expect(pl.canonical).toBe(`${SITE}/pl/research`);
    expect(pl.alternates).toEqual(en.alternates);
    expect(en.alternates).toEqual([
      { hreflang: "en", href: `${SITE}/research` },
      { hreflang: "pl", href: `${SITE}/pl/research` },
      { hreflang: "x-default", href: `${SITE}/research` },
    ]);
  });

  it("names each page's alternates exactly as that page names its canonical", () => {
    for (const path of [...pageMetaPaths, "/workshop/heat"]) {
      const heads = (["en", "pl"] as const).map((language) => pageMeta(path, language, pieces));
      for (const head of heads) {
        expect(head.alternates.find((a) => a.hreflang === head.language)?.href).toBe(
          head.canonical,
        );
      }
    }
    expect(pageMeta("/", "en", pieces).canonical).toBe(`${SITE}/`);
    expect(pageMeta("/", "pl", pieces).canonical).toBe(`${SITE}/pl`);
  });

  it("is lower case, without a trailing slash, whatever the address's form", () => {
    expect(pageMeta("/Experience/", "pl", pieces).canonical).toBe(`${SITE}/pl/experience`);
  });

  it("titles a piece as the page shows it, in the reader's language", () => {
    expect(pageMeta("/workshop/heat", "pl", pieces)).toMatchObject({
      title: "Ciepło · Dawid Hanrahan",
      description: "Ciepło, briefly",
      canonical: `${SITE}/pl/workshop/heat`,
    });
  });

  it("describes a piece by its own description where it has one, not its summary", () => {
    const described = [{ ...piece("heat", "en", "Heat"), description: "Heat, for a search" }];
    expect(pageMeta("/workshop/heat", "en", described).description).toBe("Heat, for a search");
  });

  it("describes a research thread apart from the question its page leads with", () => {
    for (const language of ["en", "pl"] as const) {
      const t = translations[language];
      const { description } = pageMeta("/research/neural-operators", language, pieces);
      expect(description).toBe(t.academic.story.neuralOperators.metaDescription);
      expect(description).not.toBe(t.academic.story.neuralOperators.leadLine);
    }
  });

  it("points a piece in one language only at that language, without alternates", () => {
    for (const language of ["en", "pl"] as const) {
      expect(pageMeta("/workshop/clock", language, pieces)).toMatchObject({
        language,
        title: "Clock · Dawid Hanrahan",
        canonical: `${SITE}/workshop/clock`,
        alternates: [],
      });
    }
  });

  it("counts a draft only where the pages show drafts", () => {
    const withDraft = [...pieces, { ...piece("clock", "pl", "Zegar"), draft: true }];
    expect(pageMeta("/workshop/clock", "pl", withDraft).alternates).toEqual([]);
    expect(pageMeta("/workshop/clock", "pl", withDraft, { drafts: true })).toMatchObject({
      title: "Zegar · Dawid Hanrahan",
      canonical: `${SITE}/pl/workshop/clock`,
    });
    const onlyDraft = [{ ...piece("new", "en", "New"), draft: true }];
    expect(pageMeta("/workshop/new", "en", onlyDraft).canonical).toBeNull();
  });

  it("previews a thread by its own card in the reader's language", () => {
    expect(pageMeta("/research/heat-kernels", "pl", pieces)).toMatchObject({
      image: `${SITE}/og/research/heat-kernels.pl.png`,
      imageAlt: "Dawid Hanrahan · Badania: Jądra ciepła",
    });
  });

  it("previews a piece by its card in the language it is written in", () => {
    expect(pageMeta("/workshop/heat", "pl", pieces).image).toBe(`${SITE}/og/workshop/heat.pl.png`);
    expect(pageMeta("/workshop/clock", "pl", pieces)).toMatchObject({
      image: `${SITE}/og/workshop/clock.en.png`,
      imageAlt: "Dawid Hanrahan · In the workshop: Clock",
    });
  });

  it("previews every other page by the site's card", () => {
    for (const path of [...pageMetaPaths, "/nope"]) {
      expect(pageMeta(path, "en", pieces).image).toBe(`${SITE}/og.png`);
    }
  });

  it("previews a draft by the site's card, as it has none of its own", () => {
    const draft = [{ ...piece("new", "en", "New"), draft: true }];
    expect(pageMeta("/workshop/new", "en", draft, { drafts: true }).image).toBe(`${SITE}/og.png`);
  });

  it("makes a piece a BlogPosting dated by its header, in the language it is written in", () => {
    expect(pageMeta("/workshop/clock", "pl", pieces).article).toEqual({
      type: "BlogPosting",
      headline: "Clock",
      language: "en",
      published: "2026-10-01",
    });
  });

  it("makes a research thread an Article, without a date its source does not give", () => {
    const { article, title } = pageMeta("/research/heat-kernels", "pl", pieces);
    expect(article).toMatchObject({ type: "Article", language: "pl", published: null });
    expect(title).toBe(`${article!.headline} · Dawid Hanrahan`);
  });

  it("makes no standalone page an article", () => {
    for (const path of pageMetaPaths) expect(pageMeta(path, "en", pieces).article).toBeNull();
  });

  it("leads to a piece from home through its section, named in the page's language", () => {
    expect(pageMeta("/workshop/heat", "pl", pieces).breadcrumbs).toEqual([
      { name: "Strona główna", href: `${SITE}/pl` },
      { name: "Z\u00a0warsztatu", href: `${SITE}/pl/workshop` },
      { name: "Ciepło", href: `${SITE}/pl/workshop/heat` },
    ]);
  });

  it("ends a trail at the page's canonical address", () => {
    for (const path of ["/experience", "/research/neural-operators", "/workshop/clock"]) {
      const head = pageMeta(path, "pl", pieces);
      expect(head.breadcrumbs.at(-1)?.href).toBe(head.canonical);
    }
  });

  it("gives a research thread the Research page as its section", () => {
    const [, section] = pageMeta("/research/generalisation", "en", pieces).breadcrumbs;
    expect(section).toEqual({ name: "Research", href: `${SITE}/research` });
  });

  it("leads to a piece in one language only through that language's pages", () => {
    expect(pageMeta("/workshop/clock", "pl", pieces).breadcrumbs).toEqual([
      { name: "Home", href: `${SITE}/` },
      { name: "In the workshop", href: `${SITE}/workshop` },
      { name: "Clock", href: `${SITE}/workshop/clock` },
    ]);
  });

  it("titles each of the workshop's later pages apart, under the index's description", () => {
    const many = Array.from({ length: 9 }, (_, i) => piece(`p${i}`, "en", `P${i}`));
    const second = pageMeta("/workshop/page/2", "pl", many);
    expect(second.title).toBe(translations.pl.workshop.pager.title.replace("{n}", "2"));
    expect(second.description).toBe(translations.pl.meta.workshop.description);
    expect(second.canonical).toBe(`${SITE}/pl/workshop/page/2`);
    expect(second.alternates.map((a) => a.href)).toContain(`${SITE}/workshop/page/2`);
    expect(second.breadcrumbs.map((crumb) => crumb.name)).toEqual([
      translations.pl.nav.home,
      translations.pl.nav.workshop,
      translations.pl.workshop.pager.page.replace("{n}", "2"),
    ]);
  });

  it("finds no workshop page past the last, nor a first page at a second address", () => {
    for (const path of ["/workshop/page/2", "/workshop/page/1", "/workshop/page/x"]) {
      expect(pageMeta(path, "en", pieces).canonical).toBeNull();
    }
  });

  it("gives home and an unknown address no trail", () => {
    expect(pageMeta("/", "en", pieces).breadcrumbs).toEqual([]);
    expect(pageMeta("/nope", "en", pieces).breadcrumbs).toEqual([]);
  });

  it("gives an unknown address the not-found text and no address at all", () => {
    for (const path of ["/nope", "/workshop/nope", "/workshop/heat/more"]) {
      const head = pageMeta(path, "pl", pieces);
      expect(head.title).toBe("Nie znaleziono strony · Dawid Hanrahan");
      expect(head.canonical).toBeNull();
      expect(head.alternates).toEqual([]);
    }
  });
});
