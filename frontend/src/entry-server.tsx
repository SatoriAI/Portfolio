import { Writable } from "node:stream";
import { renderToPipeableStream } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server";

import { env } from "@/config/env";
import { pages as navigationPages, redirects } from "@/config/navigation";
import { workshopArticles } from "@/content/workshop";
import { pageHtml } from "@/lib/headTags";
import {
  DEFAULT_LANGUAGE,
  languageBasename,
  languageOf,
  LANGUAGES,
  stripLanguage,
} from "@/lib/locale";
import { pageMeta } from "@/lib/pageMeta";
import { createQueryClient } from "@/lib/queries";
import { researchThreadPaths } from "@/lib/researchThreads";
import {
  lastModified,
  localizedRedirects,
  notFoundHtml,
  pageAddresses,
  pageFile,
  publishedPieceSlugs,
  serveConfig,
  SITE_URL,
  sitemapXml,
  sitePaths,
} from "@/lib/siteMap";
import { loadSnapshot, type Snapshot, SNAPSHOT_FILE, snapshotElement } from "@/lib/snapshot";
import { feedPath, feedXml } from "@/lib/workshopFeed";
import { preparePage } from "@/pages/routes";
import en from "@/utils/copy/en";
import pl from "@/utils/copy/pl";
import { provideCopy } from "@/utils/translations";

import App, { AppRoutes } from "./App";

/**
 * The app as the build renders it, page by page (scripts/prerender.mjs), so
 * each page's HTML carries its content for a reader or a crawler that runs
 * no script; main.tsx then hydrates it. Built by `vite build --ssr` into
 * dist-ssr, never shipped.
 */

// Both languages' copy, which the browser loads one at a time: the build
// writes every page in both, and their heads, feeds and the not-found page
// read it below, outside any page's render, so it is in place at once.
provideCopy("en", en);
provideCopy("pl", pl);

/**
 * The markup of the page at `address` (`/pl/research`), once everything on
 * it has loaded, the source modules it needs beyond the main chunk, and the
 * lists of `snapshot` it was rendered with, for its HTML to carry (see
 * preparePage). Without a snapshot, API-backed sections render as loading,
 * as they do in the browser before their data arrives. Any error fails the
 * render, and the build with it, rather than leaving a page for the browser
 * to render.
 */
export const render = async (address: string, snapshot?: Snapshot) => {
  const language = languageOf(address);
  const queryClient = createQueryClient();
  const { modules, lists } = await preparePage(
    stripLanguage(address),
    language,
    queryClient,
    snapshot,
  );
  const html = await new Promise<string>((resolve, reject) => {
    let html = "";
    const sink = new Writable({
      write(chunk, _encoding, done) {
        html += chunk;
        done();
      },
      final(done) {
        resolve(html);
        done();
      },
    });
    const { pipe } = renderToPipeableStream(
      <App language={language} queryClient={queryClient}>
        <StaticRouter basename={languageBasename(language)} location={address}>
          <AppRoutes />
        </StaticRouter>
      </App>,
      {
        onAllReady: () => pipe(sink),
        onShellError: reject,
        onError: reject,
      },
    );
  });
  return { html, modules, lists };
};

/**
 * The snapshot this build renders with (lib/snapshot.ts): from the API the
 * bundle calls, else from the deploy at `previousSiteUrl` (the live site
 * unless given), else none, or a failed build where one is `required`.
 */
export const buildSnapshot = (previousSiteUrl = SITE_URL, required = false) =>
  loadSnapshot({ apiBaseUrl: env.apiBaseUrl, previousSiteUrl, required });

/**
 * Every page in both languages, from the same sources the app routes on
 * (lib/siteMap.ts), each with its head (lib/pageMeta.ts) and when it last
 * changed, where that is known.
 */
export const sitePages = pageAddresses(
  sitePaths(
    [...navigationPages.map((page) => page.to), ...researchThreadPaths],
    publishedPieceSlugs(workshopArticles),
  ),
).map(({ language, path, address }) => ({
  address,
  file: pageFile(address),
  head: pageMeta(path, language, workshopArticles),
  lastmod: lastModified(path, workshopArticles),
}));

/** The workshop's feed in each language (lib/workshopFeed.ts), by the file it is written to. */
export const workshopFeeds = LANGUAGES.map((language) => ({
  file: feedPath(language).slice(1),
  xml: feedXml(language, workshopArticles),
}));

/**
 * 404.html from index.html: the not-found page's title and description in
 * place of home's, so a crawler that runs no script does not read a missing
 * address as home, and without the tags that name an address
 * (lib/siteMap.ts). In English, the default language, though it answers
 * for both: which language the address was in, only the app can tell.
 */
export const notFoundHead = pageMeta("/404", DEFAULT_LANGUAGE, []);

export const notFoundPage = (template: string) => pageHtml(notFoundHtml(template), notFoundHead);

export const movedAddresses = localizedRedirects(redirects);

export { pageHtml, serveConfig, sitemapXml, SNAPSHOT_FILE, snapshotElement };

// For scripts/check-dist.mjs, which weighs what each page loads.
export { firstVisitScripts, scriptBudgetProblem } from "@/lib/scriptBudget";
