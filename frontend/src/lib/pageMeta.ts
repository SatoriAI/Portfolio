import { translations } from "../utils/translations";

import { DEFAULT_LANGUAGE, type Language, LANGUAGES, localizedPath } from "./locale";
import { findThread, threadCopy } from "./researchThreads";
import { pieceCard, type ShareCard, shareCardPath, threadCard } from "./shareCards";
import { absoluteUrl, canonicalPath, SITE_URL } from "./siteMap";
import { type ArticleHeader, articlesFor } from "./workshop";

/** The head of one page in one language: what the app sets, and what the build writes. */
export type PageHead = {
  language: Language;
  title: string;
  description: string;
  /** Absolute; null for a page with no address of its own, such as not-found. */
  canonical: string | null;
  /** The page in every language it exists in, then x-default; empty for a page in one only. */
  alternates: { hreflang: Language | "x-default"; href: string }[];
  /** The link preview, absolute: a piece's or a thread's own card, else the site's. */
  image: string;
  imageAlt: string;
};

type MetaKey = keyof (typeof translations)["en"]["meta"];

/** The standalone pages' own titles and descriptions, by path. */
const PAGE_META: Record<string, MetaKey> = {
  "/": "home",
  "/experience": "experience",
  "/research": "research",
  "/education": "education",
  "/workshop": "workshop",
};

export const pageMetaPaths = Object.keys(PAGE_META);

const urlIn = (language: Language, path: string) => absoluteUrl(localizedPath(language, path));

/** og/og.svg, drawn by og/render.sh: the site's card, for every page without its own. */
const siteImage = (language: Language): Pick<PageHead, "image" | "imageAlt"> => ({
  image: `${SITE_URL}/og.png`,
  imageAlt: `Dawid Hanrahan · ${translations[language].common.tagline}`,
});

const cardImage = (card: ShareCard): Pick<PageHead, "image" | "imageAlt"> => ({
  image: absoluteUrl(shareCardPath(card)),
  imageAlt: `Dawid Hanrahan · ${card.label}: ${card.title}`,
});

const everyLanguage = (path: string): PageHead["alternates"] => [
  ...LANGUAGES.map((hreflang) => ({ hreflang, href: urlIn(hreflang, path) })),
  { hreflang: "x-default", href: urlIn(DEFAULT_LANGUAGE, path) },
];

/**
 * The head of the page at `path` (the router's path, without the language
 * prefix, in any case) in `language`. A workshop piece takes its title and
 * summary from `pieces`, as the page shows it; a piece written in one
 * language only names that language's address as canonical and has no
 * alternates. A piece and a thread are previewed by their own card
 * (lib/shareCards.ts), a piece's in the language it is written in; every
 * other page by the site's. Any other path is not-found, without an
 * address. Drafts count only when asked for, as the workshop's pages show
 * them (showDrafts).
 */
export const pageMeta = (
  path: string,
  language: Language,
  all: readonly ArticleHeader[],
  { drafts = false } = {},
): PageHead => {
  const pieces = drafts ? all : all.filter((piece) => !piece.draft);
  const meta = translations[language].meta;
  const page = canonicalPath(path);

  const key = PAGE_META[page];
  if (key) {
    return {
      language,
      ...meta[key],
      canonical: urlIn(language, page),
      alternates: everyLanguage(page),
      ...siteImage(language),
    };
  }

  // A research thread's page, titled by the thread, its question for the description.
  const thread = findThread(/^\/research\/([^/]+)$/.exec(page)?.[1]);
  if (thread) {
    const { title, lead } = threadCopy(translations[language], thread.slug);
    return {
      language,
      title: `${title} · Dawid Hanrahan`,
      description: lead,
      canonical: urlIn(language, page),
      alternates: everyLanguage(page),
      ...cardImage(threadCard(thread.slug, language)),
    };
  }

  const slug = /^\/workshop\/([^/]+)$/.exec(page)?.[1];
  const shown = slug && articlesFor(pieces, language, { drafts }).find((p) => p.slug === slug);
  if (shown) {
    const inBoth = LANGUAGES.every((other) =>
      pieces.some((piece) => piece.slug === slug && piece.language === other),
    );
    return {
      language,
      title: `${shown.title} · Dawid Hanrahan`,
      description: shown.summary,
      canonical: urlIn(shown.language, page),
      alternates: inBoth ? everyLanguage(page) : [],
      // A draft has no card until it is published and the cards are drawn again.
      ...(shown.draft ? siteImage(language) : cardImage(pieceCard(shown))),
    };
  }

  return { language, ...meta.notFound, canonical: null, alternates: [], ...siteImage(language) };
};
