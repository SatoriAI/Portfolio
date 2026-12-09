import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import { describe, expect, it } from "vitest";

import { applyHeadTags } from "./applyHeadTags";
import { pageHeadTags, pageHtml } from "./headTags";
import type { PageHead } from "./pageMeta";

/** Just enough of a document head for applyHeadTags, without a DOM library. */
const fakeDocument = (tags: Record<string, string>[]) => {
  const children: FakeElement[] = [];
  class FakeElement {
    attributes = new Map<string, string>();
    textContent: string | null = null;
    constructor(readonly tagName: string) {}
    getAttribute = (name: string) => this.attributes.get(name) ?? null;
    setAttribute = (name: string, value: string) => void this.attributes.set(name, value);
    remove = () => void children.splice(children.indexOf(this), 1);
  }
  const head = {
    querySelector: (selector: string) => {
      const tag = /^\w+/.exec(selector)![0];
      const key = [...selector.matchAll(/\[([\w:-]+)="([^"]+)"\]/g)];
      return (
        children.find(
          (el) =>
            el.tagName === tag && key.every(([, name, value]) => el.getAttribute(name) === value),
        ) ?? null
      );
    },
    append: (...elements: FakeElement[]) => void children.push(...elements),
  };
  for (const { tag, ...attributes } of tags) {
    const element = new FakeElement(tag);
    for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value);
    children.push(element);
  }
  const document = { head, createElement: (tag: string) => new FakeElement(tag) };
  const read = (selector: string, attribute: string) =>
    head.querySelector(selector)?.getAttribute(attribute) ?? null;
  return {
    document: document as unknown as Document,
    canonical: () => read('link[rel="canonical"]', "href"),
    ogUrl: () => read('meta[property="og:url"]', "content"),
    description: () => read('meta[name="description"]', "content"),
    hreflang: (lang: string) => read(`link[rel="alternate"][hreflang="${lang}"]`, "href"),
    property: (property: string) => read(`meta[property="${property}"]`, "content"),
    jsonLd: () => head.querySelector('script[type="application/ld+json"]')?.textContent ?? null,
  };
};

const SITE = "https://www.dawidhanrahan.com";
const home: Record<string, string>[] = [
  { tag: "meta", name: "description", content: "Home" },
  { tag: "link", rel: "canonical", href: `${SITE}/` },
  { tag: "meta", property: "og:url", content: `${SITE}/` },
  { tag: "meta", property: "og:type", content: "website" },
];
const research: PageHead = {
  language: "pl",
  title: "Badania",
  description: "Jądra ciepła",
  canonical: `${SITE}/pl/research`,
  alternates: [
    { hreflang: "en", href: `${SITE}/research` },
    { hreflang: "pl", href: `${SITE}/pl/research` },
    { hreflang: "x-default", href: `${SITE}/research` },
  ],
  image: `${SITE}/og/research/heat-kernels.pl.png`,
  imageAlt: "Dawid Hanrahan · Badania: Jądra ciepła",
  article: null,
  breadcrumbs: [
    { name: "Strona główna", href: `${SITE}/pl` },
    { name: "Badania", href: `${SITE}/pl/research` },
  ],
};
const notFound: PageHead = {
  ...research,
  canonical: null,
  alternates: [],
  breadcrumbs: [],
};
const piece: PageHead = {
  language: "en",
  title: "Heat · Dawid Hanrahan",
  description: "Heat, briefly",
  canonical: `${SITE}/workshop/heat`,
  alternates: [],
  image: `${SITE}/og/workshop/heat.en.png`,
  imageAlt: "Dawid Hanrahan · In the workshop: Heat",
  article: { type: "BlogPosting", headline: "Heat", language: "en", published: "2026-10-01" },
  breadcrumbs: [],
};
const value = (head: PageHead, key: string) =>
  pageHeadTags(head).find((tag) => Object.values(tag.key).includes(key))?.value;

describe("pageHeadTags", () => {
  it("names the workshop's feed in the page's language, and none without an address", () => {
    const feed = (head: PageHead) => value(head, "application/atom+xml");
    expect(feed(research)).toBe(`${SITE}/pl/workshop/feed.xml`);
    expect(feed(piece)).toBe(`${SITE}/workshop/feed.xml`);
    expect(feed(notFound)).toBeNull();
  });

  it("names the page's locale, the other one, and an alternate per language", () => {
    expect(value(research, "og:locale")).toBe("pl_PL");
    expect(value(research, "og:locale:alternate")).toBe("en_GB");
    expect(value(research, "x-default")).toBe(`${SITE}/research`);
  });

  it("types a piece as an article, with its date and its author", () => {
    expect(value(piece, "og:type")).toBe("article");
    expect(value(piece, "article:published_time")).toBe("2026-10-01");
    expect(value(piece, "article:author")).toBe(`${SITE}/`);
  });

  it("types any other page as a website, without article tags", () => {
    expect(value(research, "og:type")).toBe("website");
    expect(value(research, "article:published_time")).toBeNull();
    expect(value(research, "article:author")).toBeNull();
  });

  it("carries the page's structured data as a JSON-LD block", () => {
    const [block] = pageHeadTags(piece).filter((tag) => tag.tag === "script");
    expect(block.key).toEqual({ type: "application/ld+json" });
    expect(JSON.parse(block.value!)["@graph"][2]).toMatchObject({ "@type": "BlogPosting" });
  });

  it("lists every key without an address too, as null, so moving on takes them away", () => {
    const tags = pageHeadTags(notFound);
    expect(tags).toHaveLength(pageHeadTags(research).length);
    const gone = tags.filter((tag) => tag.value === null).map((tag) => Object.values(tag.key));
    expect(gone).toEqual([
      ["og:url"],
      ["article:published_time"],
      ["article:author"],
      ["canonical"],
      ["og:locale"],
      ["og:locale:alternate"],
      ["alternate", "en"],
      ["alternate", "pl"],
      ["alternate", "x-default"],
      ["alternate", "application/atom+xml"],
    ]);
  });
});

describe("applyHeadTags", () => {
  it("sets a page's tags over index.html's and puts them back", () => {
    const head = fakeDocument(home);
    const restore = applyHeadTags(head.document, pageHeadTags(research));
    expect(head.canonical()).toBe(`${SITE}/pl/research`);
    expect(head.ogUrl()).toBe(`${SITE}/pl/research`);
    expect(head.description()).toBe("Jądra ciepła");
    expect(head.hreflang("en")).toBe(`${SITE}/research`);
    expect(head.hreflang("pl")).toBe(`${SITE}/pl/research`);
    restore();
    expect(head.canonical()).toBe(`${SITE}/`);
    expect(head.description()).toBe("Home");
    expect(head.hreflang("en")).toBeNull();
  });

  it("creates the address tags after a landing on 404.html, which has none", () => {
    const head = fakeDocument(home.filter((tag) => tag.name));
    const restore = applyHeadTags(head.document, pageHeadTags(research));
    expect(head.canonical()).toBe(`${SITE}/pl/research`);
    expect(head.ogUrl()).toBe(`${SITE}/pl/research`);
    restore();
    expect(head.canonical()).toBeNull();
  });

  it("takes a piece's article tags away on the way to a page that is not one", () => {
    const head = fakeDocument(home);
    applyHeadTags(head.document, pageHeadTags(piece));
    applyHeadTags(head.document, pageHeadTags(research));
    expect(head.property("og:type")).toBe("website");
    expect(head.property("article:published_time")).toBeNull();
    expect(head.property("article:author")).toBeNull();
  });

  it("sets the JSON-LD block's text, and puts back what it was", () => {
    const head = fakeDocument(home);
    const leaveResearch = applyHeadTags(head.document, pageHeadTags(research));
    const researchJson = head.jsonLd();
    const leavePiece = applyHeadTags(head.document, pageHeadTags(piece));
    expect(head.jsonLd()).toContain('"BlogPosting"');
    leavePiece();
    expect(head.jsonLd()).toBe(researchJson);
    leaveResearch();
    expect(head.jsonLd()).toBeNull();
  });

  it("takes the address tags out for a page without one, and back after", () => {
    const head = fakeDocument(home);
    const restore = applyHeadTags(head.document, pageHeadTags(notFound));
    expect(head.canonical()).toBeNull();
    expect(head.ogUrl()).toBeNull();
    restore();
    expect(head.canonical()).toBe(`${SITE}/`);
    expect(head.ogUrl()).toBe(`${SITE}/`);
  });
});

describe("pageHtml", () => {
  const template = readFileSync(
    fileURLToPath(new URL("../../index.html", import.meta.url)),
    "utf8",
  );
  const html = pageHtml(template, research);
  const count = (pattern: RegExp) => html.match(pattern)?.length ?? 0;

  it("writes the page's language, title and head tags over the template's, once each", () => {
    expect(html).toContain('<html lang="pl">');
    expect(html).toContain("<title>Badania</title>");
    expect(count(/<link rel="canonical"/g)).toBe(1);
    expect(html).toContain(`<link rel="canonical" href="${SITE}/pl/research" />`);
    expect(count(/<meta property="og:url"/g)).toBe(1);
    expect(count(/name="description"/g)).toBe(1);
    expect(count(/<link rel="alternate" hreflang=/g)).toBe(3);
    expect(html).toContain('<meta property="og:locale" content="pl_PL" />');
  });

  it("writes the page's image with its type, size and alt after it, once each", () => {
    const image = /<meta property="og:image" [^>]*>(\s*<meta property="og:image:[^>]*>)*/.exec(
      html,
    );
    expect(image?.[0]).toBe(
      [
        `<meta property="og:image" content="${SITE}/og/research/heat-kernels.pl.png" />`,
        '<meta property="og:image:type" content="image/png" />',
        '<meta property="og:image:width" content="1200" />',
        '<meta property="og:image:height" content="630" />',
        '<meta property="og:image:alt" content="Dawid Hanrahan · Badania: Jądra ciepła" />',
      ].join("\n    "),
    );
    expect(count(/property="og:image/g)).toBe(5);
  });

  it("keeps everything else: the icons and the app's script", () => {
    expect(html).toContain('rel="apple-touch-icon"');
    expect(html).toContain('<script type="module" src="/src/main.tsx"></script>');
  });

  it("writes the page's og:type and JSON-LD once each, the JSON-LD as a data block", () => {
    expect(count(/property="og:type"/g)).toBe(1);
    expect(html).toContain('<meta property="og:type" content="website" />');
    const blocks = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)];
    expect(blocks).toHaveLength(1);
    expect(JSON.parse(blocks[0][1])["@graph"]).toContainEqual(
      expect.objectContaining({ "@type": "BreadcrumbList" }),
    );
  });

  it("writes the JSON-LD without a `<` that could close its block", () => {
    const page = pageHtml(template, { ...piece, description: "</script><script>alert(1)" });
    const [, json] = /<script type="application\/ld\+json">(.*?)<\/script>/.exec(page)!;
    expect(json).not.toContain("<");
    expect(JSON.stringify(JSON.parse(json))).toContain("</script><script>alert(1)");
  });

  it("escapes what it writes", () => {
    const page = pageHtml(template, { ...research, title: 'A <b> & "c"' });
    expect(page).toContain("<title>A &lt;b&gt; &amp; &quot;c&quot;</title>");
    expect(page).toContain('content="A &lt;b&gt; &amp; &quot;c&quot;"');
  });

  it("refuses a template without the tags it writes over", () => {
    expect(() => pageHtml("<html><head></head></html>", research)).toThrow();
  });
});
