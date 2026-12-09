import type { Language } from "./locale";
import type { PageHead } from "./pageMeta";
import { SITE_URL } from "./siteMap";
import { AUTHOR_URL, structuredData } from "./structuredData";
import { feedPath } from "./workshopFeed";

/**
 * One tag in the document head, found by its key attributes
 * (`link[rel="alternate"][hreflang="pl"]`), and the value it should carry,
 * or null for a tag the page must not have.
 */
export type HeadTag = {
  tag: "meta" | "link" | "script";
  key: Record<string, string>;
  /** The attribute the value is in; null for the JSON-LD block, whose text it is. */
  attribute: string | null;
  value: string | null;
};

const OG_LOCALE: Record<Language, string> = { en: "en_GB", pl: "pl_PL" };
const HREFLANGS = ["en", "pl", "x-default"] as const;

/**
 * The head tags a page carries. Every key is always listed, a missing value
 * as null, so moving between pages within the app takes a previous page's
 * alternates away rather than leaving them behind.
 */
export const pageHeadTags = (head: PageHead) => {
  const { language, description, title, canonical, alternates, image, imageAlt, article } = head;
  const href = (hreflang: string) =>
    alternates.find((alternate) => alternate.hreflang === hreflang)?.href ?? null;
  const other = alternates.find(
    (alternate) => alternate.hreflang !== language && alternate.hreflang !== "x-default",
  );
  const meta = (key: Record<string, string>, value: string | null): HeadTag => ({
    tag: "meta",
    key,
    attribute: "content",
    value,
  });
  return [
    meta({ name: "description" }, description),
    meta({ property: "og:title" }, title),
    meta({ property: "og:description" }, description),
    meta({ property: "og:url" }, canonical),
    meta({ property: "og:image" }, image),
    // Every card is a PNG of og.png's size; listed here, though the same on
    // every page, so they follow the og:image they describe in the HTML too.
    meta({ property: "og:image:type" }, "image/png"),
    meta({ property: "og:image:width" }, "1200"),
    meta({ property: "og:image:height" }, "630"),
    meta({ property: "og:image:alt" }, imageAlt),
    meta({ property: "og:type" }, article ? "article" : "website"),
    meta({ property: "article:published_time" }, article?.published ?? null),
    meta({ property: "article:author" }, article && AUTHOR_URL),
    { tag: "link", key: { rel: "canonical" }, attribute: "href", value: canonical },
    meta({ property: "og:locale" }, canonical && OG_LOCALE[language]),
    meta({ property: "og:locale:alternate" }, other ? OG_LOCALE[other.hreflang as Language] : null),
    ...HREFLANGS.map(
      (hreflang): HeadTag => ({
        tag: "link",
        key: { rel: "alternate", hreflang },
        attribute: "href",
        value: href(hreflang),
      }),
    ),
    // Keyed by its type, which is written before the href, so no hreflang
    // check ever counts it; a page without an address names no feed either.
    {
      tag: "link",
      key: { rel: "alternate", type: "application/atom+xml" },
      attribute: "href",
      value: canonical && `${SITE_URL}${feedPath(language)}`,
    },
    {
      tag: "script",
      key: { type: "application/ld+json" },
      attribute: null,
      value: structuredData(head),
    },
  ] satisfies HeadTag[];
};

const escapeHtml = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** The attributes written in one tag of an HTML source. */
const attributesOf = (source: string) =>
  Object.fromEntries([...source.matchAll(/([\w:-]+)="([^"]*)"/g)].map(([, name, v]) => [name, v]));

/** A tag of the template, with the whitespace that sets it on its own line. */
const TAG = /\n[ \t]*<(meta|link)\b[^>]*>/g;

/**
 * index.html as the page `head` describes, for a reader or a crawler that
 * runs no script: its language, its title, and its head tags in place of
 * the template's own, written where the template's last one stood, its
 * JSON-LD among them. Everything else, the icons and the bundle's scripts
 * among it, is kept.
 */
export const pageHtml = (template: string, head: PageHead) => {
  const tags = pageHeadTags(head);
  const owned = (source: string) => {
    const [, tag] = /^\s*<(\w+)/.exec(source)!;
    const attributes = attributesOf(source);
    return tags.some(
      (headTag) =>
        headTag.tag === tag &&
        Object.entries(headTag.key).every(([name, value]) => attributes[name] === value),
    );
  };
  const rendered = tags
    .filter((headTag) => headTag.value !== null)
    .map(({ tag, key, attribute, value }) => {
      const attributes = Object.entries(attribute ? { ...key, [attribute]: value! } : key)
        .map(([name, text]) => `${name}="${escapeHtml(text)}"`)
        .join(" ");
      // A block's text goes in as it is: structuredData escaped every `<` in it.
      if (!attribute) return `\n    <${tag} ${attributes}>${value}</${tag}>`;
      return `\n    <${tag} ${attributes} />`;
    })
    .join("");

  const lang = `<html lang="${head.language}">`;
  const title = `<title>${escapeHtml(head.title)}</title>`;
  const found = [...template.matchAll(TAG)].filter(([source]) => owned(source)).length;
  let left = found;
  const html = template
    .replace(/<html lang="[^"]*">/, lang)
    .replace(/<title>[^<]*<\/title>/, title)
    .replace(TAG, (source) => {
      if (!owned(source)) return source;
      return --left === 0 ? rendered : "";
    });
  if (found === 0 || !html.includes(lang) || !html.includes(title)) {
    throw new Error("index.html lacks the html lang, title or head tags a page is written over");
  }
  return html;
};
