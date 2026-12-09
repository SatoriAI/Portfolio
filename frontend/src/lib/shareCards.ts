import { translations } from "../utils/translations";

import { type Language, LANGUAGES } from "./locale";
import { RESEARCH_THREADS, type ResearchSlug, threadCopy } from "./researchThreads";
import type { ArticleHeader } from "./workshop";

/**
 * The link preview of one page that has its own: a workshop piece in the
 * language it is written in, or a research thread in either. og/card.html
 * sets `label` over `title`; og/render-cards.mjs draws every card into
 * public/og/, and pageMeta names the page's card as its og:image.
 */
export type ShareCard = {
  section: "workshop" | "research";
  slug: string;
  language: Language;
  label: string;
  title: string;
};

export const pieceCard = ({ slug, language, title }: ArticleHeader): ShareCard => ({
  section: "workshop",
  slug,
  language,
  label: translations[language].nav.workshop,
  title,
});

export const threadCard = (slug: ResearchSlug, language: Language): ShareCard => ({
  section: "research",
  slug,
  language,
  label: translations[language].nav.academic,
  title: threadCopy(translations[language], slug).title,
});

/** Where a card is served, from the site's root. */
export const shareCardPath = ({ section, slug, language }: ShareCard) =>
  `/og/${section}/${slug}.${language}.png`;

/** Every card the site needs: each published piece in its language, each thread in both. */
export const shareCards = (pieces: readonly ArticleHeader[]): ShareCard[] => [
  ...pieces.filter((piece) => !piece.draft).map(pieceCard),
  ...RESEARCH_THREADS.flatMap(({ slug }) =>
    LANGUAGES.map((language) => threadCard(slug, language)),
  ),
];
