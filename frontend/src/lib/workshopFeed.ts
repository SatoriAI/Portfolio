import { type Language, localizedPath } from "./locale";
import { pageMeta } from "./pageMeta";
import { absoluteUrl, SITE_URL } from "./siteMap";
import type { ArticleHeader } from "./workshop";

/**
 * The workshop as an Atom feed, one per language: `/workshop/feed.xml` holds
 * the pieces written in English, `/pl/workshop/feed.xml` those written in
 * Polish, so a reader subscribes to a language rather than to a mix. Atom
 * rather than RSS because it requires what a reader needs to tell entries
 * apart (a permanent id and an updated time per entry) and dates them in one
 * unambiguous format. Written by the build (scripts/prerender.mjs) and named
 * in every page's head in its language, for a reader's software to find.
 */

const AUTHOR = "Dawid Hanrahan";

const escapeXml = (text: string) =>
  text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");

/** A piece's `date` (YYYY-MM-DD) as Atom's timestamp, at midnight UTC. */
const timestamp = (date: string) => `${date}T00:00:00Z`;

/** Where the feed in `language` is, from the site's root: `/pl/workshop/feed.xml`. */
export const feedPath = (language: Language) => localizedPath(language, "/workshop/feed.xml");

/** The tag that names the feed in `language` in a page's head. */
export const feedLinkTag = (language: Language) => {
  const { title } = pageMeta("/workshop", language, []);
  return `<link rel="alternate" type="application/atom+xml" title="${escapeXml(title)}" href="${SITE_URL}${feedPath(language)}" />`;
};

/**
 * The feed of the published pieces written in `language`, newest first,
 * each linked at its canonical address. The feed's `updated` is its newest
 * piece's date, or, with none in this language yet, the newest in the
 * other, so it never claims the build's time.
 */
export const feedXml = (language: Language, all: readonly ArticleHeader[]) => {
  const published = all.filter((piece) => !piece.draft);
  const pieces = published
    .filter((piece) => piece.language === language)
    .sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
  const newest = (pieces.length ? pieces : published)
    .map((piece) => piece.date)
    .sort()
    .pop();
  if (!newest) throw new Error("No published workshop piece to date the feed by");
  const workshop = pageMeta("/workshop", language, published);
  const self = `${SITE_URL}${feedPath(language)}`;
  return [
    '<?xml version="1.0" encoding="utf-8"?>',
    `<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="${language}">`,
    `  <title>${escapeXml(workshop.title)}</title>`,
    `  <subtitle>${escapeXml(workshop.description)}</subtitle>`,
    `  <link rel="alternate" type="text/html" href="${workshop.canonical}"/>`,
    `  <link rel="self" type="application/atom+xml" href="${self}"/>`,
    `  <id>${self}</id>`,
    `  <updated>${timestamp(newest)}</updated>`,
    `  <author><name>${AUTHOR}</name><uri>${absoluteUrl("/")}</uri></author>`,
    ...pieces.map((piece) => {
      const url = absoluteUrl(localizedPath(language, `/workshop/${piece.slug}`));
      return [
        "  <entry>",
        `    <title>${escapeXml(piece.title)}</title>`,
        `    <link rel="alternate" type="text/html" href="${url}"/>`,
        `    <id>${url}</id>`,
        `    <published>${timestamp(piece.date)}</published>`,
        `    <updated>${timestamp(piece.date)}</updated>`,
        `    <summary>${escapeXml(piece.summary)}</summary>`,
        "  </entry>",
      ].join("\n");
    }),
    "</feed>",
    "",
  ].join("\n");
};
