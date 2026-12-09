import type { PageHead } from "./pageMeta";
import { SITE_URL } from "./siteMap";

const PERSON_ID = `${SITE_URL}/#person`;
const WEBSITE_ID = `${SITE_URL}/#website`;

/** Who a piece or a thread is by, for Open Graph: the home page, which is about him. */
export const AUTHOR_URL = `${SITE_URL}/`;

/** The image a piece or a thread names: the site's social preview, until pages have their own. */
const ARTICLE_IMAGE = `${SITE_URL}/og.png`;

const UNIVERSITY = {
  "@type": "CollegeOrUniversity",
  name: "Wrocław University of Science and Technology",
};

// Facts the site states, with the job title and ORCID record as Dawid gave
// them. In English on every page, Polish ones included: it is one entity,
// named by its @id wherever it appears, and two wordings of it would be two
// claims about the same man. The page's own words are in the nodes below it.
const PERSON = {
  "@type": "Person",
  "@id": PERSON_ID,
  name: "Dawid Hanrahan",
  url: `${SITE_URL}/`,
  image: `${SITE_URL}/avatar.webp`,
  jobTitle: "Python Backend Engineer",
  description: "Mathematician by training. Engineer by trade.",
  alumniOf: UNIVERSITY,
  // His PhD, at the university's doctoral school (the Education page).
  affiliation: UNIVERSITY,
  homeLocation: { "@type": "Place", name: "Wrocław" },
  award: [
    "9th place in the TOP 10 competition for the best bachelor's graduates (2019)",
    "2nd place in the Józef Marcinkiewicz Competition for the best master's thesis in mathematics in Poland",
  ],
  knowsAbout: [
    "Python",
    "Backend development",
    "Artificial intelligence",
    "Harmonic analysis",
    "Heat kernels",
  ],
  sameAs: [
    "https://github.com/SatoriAI",
    "https://orcid.org/0009-0000-0534-0408",
    "https://arxiv.org/search/math?searchtype=author&query=Hanrahan,+D",
  ],
};

const WEBSITE = {
  "@type": "WebSite",
  "@id": WEBSITE_ID,
  url: `${SITE_URL}/`,
  name: "Dawid Hanrahan",
  inLanguage: ["en", "pl"],
  publisher: { "@id": PERSON_ID },
};

/**
 * The page's JSON-LD, as the text of its `application/ld+json` block: the
 * person and the site on every page, a piece or a thread as the article it
 * is, and the trail from home to any page below it. Every `<` is escaped, so
 * no text in it can close the block it is written into.
 */
export const structuredData = ({ article, breadcrumbs, canonical, description }: PageHead) => {
  const graph: object[] = [PERSON, WEBSITE];
  if (article && canonical) {
    graph.push({
      "@type": article.type,
      "@id": `${canonical}#article`,
      headline: article.headline,
      description,
      ...(article.published && { datePublished: article.published }),
      inLanguage: article.language,
      url: canonical,
      mainEntityOfPage: canonical,
      image: ARTICLE_IMAGE,
      author: { "@id": PERSON_ID },
      publisher: { "@id": PERSON_ID },
      isPartOf: { "@id": WEBSITE_ID },
    });
  }
  if (breadcrumbs.length) {
    graph.push({
      "@type": "BreadcrumbList",
      itemListElement: breadcrumbs.map(({ name, href }, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name,
        item: href,
      })),
    });
  }
  return JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(
    /</g,
    "\\u003c",
  );
};
