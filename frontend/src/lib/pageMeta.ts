import { pages } from "../config/navigation";
import { translations } from "../utils/translations";

import { DEFAULT_LANGUAGE, type Language, LANGUAGES, localizedPath } from "./locale";
import { findThread, threadCopy } from "./researchThreads";
import { absoluteUrl, canonicalPath } from "./siteMap";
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
  /** A piece of writing, a workshop piece or a research thread; null for any other page. */
  article: {
    type: "BlogPosting" | "Article";
    headline: string;
    /** The language it is written in: a piece's own, whichever language its page is in. */
    language: Language;
    /** YYYY-MM-DD; null where the source gives no date. */
    published: string | null;
  } | null;
  /** Home, the page's section, the page, named in its language; empty for home and not-found. */
  breadcrumbs: { name: string; href: string }[];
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

const everyLanguage = (path: string): PageHead["alternates"] => [
  ...LANGUAGES.map((hreflang) => ({ hreflang, href: urlIn(hreflang, path) })),
  { hreflang: "x-default", href: urlIn(DEFAULT_LANGUAGE, path) },
];

/**
 * The trail to a page below home: home, the standalone page it is in (as
 * the navigation names it), and the page itself where it is not that one.
 */
const trail = (language: Language, section: string, page?: { name: string; href: string }) => {
  const nav = translations[language].nav;
  const { labelKey } = pages.find((item) => item.to === section)!;
  return [
    { name: nav.home, href: urlIn(language, "/") },
    { name: nav[labelKey], href: urlIn(language, section) },
    ...(page ? [page] : []),
  ];
};

/**
 * The head of the page at `path` (the router's path, without the language
 * prefix, in any case) in `language`. A workshop piece takes its title and
 * summary from `pieces`, as the page shows it; a piece written in one
 * language only names that language's address as canonical and has no
 * alternates. Any other path is not-found, without an address. Drafts count
 * only when asked for, as the workshop's pages show them (showDrafts).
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
      article: null,
      breadcrumbs: page === "/" ? [] : trail(language, page),
    };
  }

  // A research thread's page, titled by the thread, its question for the description.
  const thread = findThread(/^\/research\/([^/]+)$/.exec(page)?.[1]);
  if (thread) {
    const { title, lead } = threadCopy(translations[language], thread.slug);
    const canonical = urlIn(language, page);
    return {
      language,
      title: `${title} · Dawid Hanrahan`,
      description: lead,
      canonical,
      alternates: everyLanguage(page),
      article: { type: "Article", headline: title, language, published: null },
      breadcrumbs: trail(language, "/research", { name: title, href: canonical }),
    };
  }

  const slug = /^\/workshop\/([^/]+)$/.exec(page)?.[1];
  const shown = slug && articlesFor(pieces, language, { drafts }).find((p) => p.slug === slug);
  if (shown) {
    const inBoth = LANGUAGES.every((other) =>
      pieces.some((piece) => piece.slug === slug && piece.language === other),
    );
    const canonical = urlIn(shown.language, page);
    return {
      language,
      title: `${shown.title} · Dawid Hanrahan`,
      description: shown.summary,
      canonical,
      alternates: inBoth ? everyLanguage(page) : [],
      article: {
        type: "BlogPosting",
        headline: shown.title,
        language: shown.language,
        published: shown.date,
      },
      breadcrumbs: trail(language, "/workshop", { name: shown.title, href: canonical }),
    };
  }

  return {
    language,
    ...meta.notFound,
    canonical: null,
    alternates: [],
    article: null,
    breadcrumbs: [],
  };
};
