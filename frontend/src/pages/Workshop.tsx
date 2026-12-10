import { useParams } from "react-router-dom";

import HeaderShapes from "@/components/brand/HeaderShapes";
import StatusMessage from "@/components/feedback/StatusMessage";
import PageClosing from "@/components/layout/PageClosing";
import Section from "@/components/layout/Section";
import SectionHeading from "@/components/layout/SectionHeading";
import WorkshopIndex from "@/components/workshop/WorkshopIndex";
import WorkshopPager from "@/components/workshop/WorkshopPager";
import { showDrafts, workshopArticles } from "@/content/workshop";
import { useSettings } from "@/contexts/SettingsContext";
import { fillTemplate } from "@/lib/text";
import { articlesFor, indexPageFor, pageCount, pageOf } from "@/lib/workshop";
import NotFound from "@/pages/NotFound";
import { translations } from "@/utils/translations";

/**
 * Every piece from the workshop, newest first: the heading with the lead
 * beside it, then a row per piece with its evidence beside its text (see
 * WorkshopIndex), a page of them at a time (lib/workshop.ts) with the way to
 * the pages either side under them, then the shared closing. The first page
 * is `/workshop`, the rest `/workshop/page/<n>`; a page past the last, or not
 * written as a plain number, is not found, and `/workshop/page/1` goes to
 * `/workshop` by the router's redirects (config/navigation.ts).
 */
const Workshop = () => {
  const { language } = useSettings();
  const t = translations[language];
  const w = t.workshop;

  const { page: raw } = useParams();
  const articles = articlesFor(workshopArticles, language, { drafts: showDrafts });
  const at = indexPageFor(raw, pageCount(articles.length));
  // NotFound is imported, not its lazy chunk from routes.ts: the browser
  // takes over the server's 404.html here having loaded only this page's
  // chunk, and a lazy one would suspend and blank the page. It costs this
  // chunk under 1 kB gzip, as it does WorkshopArticle and ResearchThreadPage.
  if (at === null) return <NotFound />;
  const shown = pageOf(articles, at);
  const indexLabels = {
    minutes: w.minutes,
    onlyIn: w.onlyIn,
    tags: w.tags,
    exhibit: w.figure,
  };

  return (
    <>
      {/* The header as every subpage opens: alone on the page background,
          over its own drawing, here a sheet from the bench. */}
      <Section className="relative isolate overflow-hidden md:py-10">
        <HeaderShapes variant="workshop" />
        <SectionHeading
          level={1}
          heading="eyebrow"
          eyebrow={
            // On a later page the heading names which, for a reader who
            // hears the page rather than sees its title.
            shown.page > 1 ? (
              <>
                {t.nav.workshop}
                <span className="sr-only">
                  {", "}
                  {fillTemplate(w.pager.page, { n: shown.page }).toLowerCase()}
                </span>
              </>
            ) : (
              t.nav.workshop
            )
          }
          title={w.headline}
          leadLine={w.lead}
          className="mb-0 md:mb-0"
        />
      </Section>

      <Section tone="surface">
        {articles.length === 0 ? (
          <StatusMessage variant="empty" message={w.empty} />
        ) : (
          <>
            <WorkshopIndex
              articles={shown.pieces}
              page={shown.page}
              locale={language}
              labels={indexLabels}
            />
            <WorkshopPager
              page={shown.page}
              total={shown.total}
              newer={shown.newer}
              older={shown.older}
              labels={w.pager}
            />
          </>
        )}
      </Section>

      <PageClosing copy={w.closing} />
    </>
  );
};

export default Workshop;
