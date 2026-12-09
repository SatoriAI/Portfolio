import { describe, expect, it } from "vitest";

import type { PageHead } from "./pageMeta";
import { structuredData } from "./structuredData";

const SITE = "https://www.dawidhanrahan.com";

const research: PageHead = {
  language: "en",
  title: "Research · Dawid Hanrahan",
  description: "Heat kernels",
  canonical: `${SITE}/research`,
  alternates: [],
  image: `${SITE}/og.png`,
  imageAlt: "Dawid Hanrahan · Mathematician by training, engineer by trade",
  article: null,
  breadcrumbs: [
    { name: "Home", href: `${SITE}/` },
    { name: "Research", href: `${SITE}/research` },
  ],
};
const piece: PageHead = {
  language: "pl",
  title: "Heat · Dawid Hanrahan",
  description: "Heat, briefly",
  canonical: `${SITE}/workshop/heat`,
  alternates: [],
  image: `${SITE}/og/workshop/heat.en.png`,
  imageAlt: "Dawid Hanrahan · In the workshop: Heat",
  article: { type: "BlogPosting", headline: "Heat", language: "en", published: "2026-10-01" },
  breadcrumbs: [],
};
const home: PageHead = { ...research, canonical: `${SITE}/`, breadcrumbs: [] };

const graph = (head: PageHead): Record<string, unknown>[] =>
  JSON.parse(structuredData(head))["@graph"];
const node = (head: PageHead, type: string) => graph(head).find((n) => n["@type"] === type);

describe("structuredData", () => {
  it("names only the person and the site on home", () => {
    expect(graph(home).map((n) => n["@id"])).toEqual([`${SITE}/#person`, `${SITE}/#website`]);
  });

  it("describes a piece as a BlogPosting by the person, at its canonical, part of the site", () => {
    expect(node(piece, "BlogPosting")).toEqual({
      "@type": "BlogPosting",
      "@id": `${SITE}/workshop/heat#article`,
      headline: "Heat",
      description: "Heat, briefly",
      datePublished: "2026-10-01",
      inLanguage: "en",
      url: `${SITE}/workshop/heat`,
      mainEntityOfPage: `${SITE}/workshop/heat`,
      image: `${SITE}/og/workshop/heat.en.png`,
      author: { "@id": `${SITE}/#person` },
      publisher: { "@id": `${SITE}/#person` },
      isPartOf: { "@id": `${SITE}/#website` },
    });
  });

  it("gives an article without a date none", () => {
    const thread: PageHead = {
      ...piece,
      article: { type: "Article", headline: "Heat kernels", language: "en", published: null },
    };
    expect(node(thread, "Article")).not.toHaveProperty("datePublished");
  });

  it("numbers the trail's steps from one, in order", () => {
    expect(node(research, "BreadcrumbList")).toEqual({
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
        { "@type": "ListItem", position: 2, name: "Research", item: `${SITE}/research` },
      ],
    });
  });

  it("escapes every `<`, so no text can close the block it is written into", () => {
    const text = structuredData({ ...piece, description: "</script>" });
    expect(text).not.toContain("<");
    expect(node({ ...piece, description: "</script>" }, "BlogPosting")?.description).toBe(
      "</script>",
    );
  });
});
