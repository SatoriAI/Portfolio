# Portfolio — Frontend

[![Build Status](https://github.com/SatoriAI/Portfolio/actions/workflows/frontend-quality.yml/badge.svg)](https://github.com/SatoriAI/Portfolio/actions/workflows/frontend-quality.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

The public single-page app for the portfolio: a Vite + React + TypeScript site styled with Tailwind and shadcn/ui, and the chat client for Vex.

For the combined quick start, see the [repository README](../README.md).

## Commands

Run these from the repository root, where the [`Makefile`](../Makefile) holds the single
definition of each one — CI calls the same targets, so the two cannot drift.

- Install: `make install-frontend`
- Tests: `make test-frontend`
- Lint and formatting: `make lint-frontend`, `make format-frontend`
- Build, which is also what typechecks the project: `make build`

Serving and auto-formatting stay local to this directory:

```bash
cd frontend && npm run dev      # :8080
cd frontend && npm run format   # prettier --write
```

## Layout

Three routes — `/`, `/experience` and `/academic` — in `src/pages/`, on top of a thin data layer:

- `src/config/endpoints.ts` — every backend route, in one place
- `src/lib/*Service.ts` — one module per domain, mapping the API's `translations` payloads onto UI types
- `src/lib/locale.ts` — the language, read from the address: English at the plain paths, Polish under `/pl`
- `src/config/navigation.ts` — the header's links, shared by the desktop nav and the mobile sheet
- `src/utils/copy/en.ts` and `pl.ts` — all site copy, one file per language, including per-page titles (`src/lib/pageMeta.ts`); each is a chunk of its own, and `src/utils/translations.ts` answers the one the page's language loaded (`preparePage` in `src/pages/routes.ts` loads it before either entry renders, and the build has both)

Pages are composed from `src/components/layout/` (header, footer, `Section`, `SectionHeading`, the 12-column `Grid`) and one folder of page-specific pieces per route: `src/components/home/` (the skills-as-years ledger and the project index), `src/components/experience/` (the to-scale career timeline and the role entries) and `src/components/academic/` (the heat-kernel and cyclic-shift figures, the Jacobi-locality illustration, the research thread, the publication stack with its domain glyphs, and the quote wall). The shadcn primitives stay in `src/components/ui/`. The home page is in the main bundle; the other routes and the chat's Markdown renderer load lazily.

Pure layout logic lives in `src/lib/` where the node test suite can reach it: `timeline.ts` lays overlapping roles out into lanes, `skillYears.ts` reads a year count out of the backend's level text and declines the Polish unit, and `typography.ts` binds Polish one-letter words to the word after them with a non-breaking space — the Polish copy passes through it once at module load.

There is no i18n library. Localised content comes from the backend's `django-parler` translations, and the page's language is forwarded as an `Accept-Language` header by `src/lib/apiClient.ts`.

The address decides the language. English lives at `/`, `/research` and so on; Polish at `/pl`, `/pl/research`, the same English words after the prefix. The app reads the language once at boot and gives the router `/pl` as its basename, so routes and links are written without a prefix. The EN / PL toggle is a link to the same page in the other language, which loads afresh and stores the reader's choice as `languageChoice` in `localStorage`. The one automatic switch: a reader opening `/` who chose Polish with the toggle, or has no stored choice and a browser that prefers Polish, is sent to `/pl` before the bundle is fetched, by `public/boot.js`, the small blocking script in the head that also sets the theme before the first paint (a file, since the CSP allows no inline script; `src/lib/boot.test.ts` runs it). It moves only an arrival: a link from another page of the site (the toggle's EN opened in a new tab), Back, Forward and a reload keep the page asked for. No other address ever switches.

### Vex

The chat is available on every route: `PageLayout` renders the widget and its floating launcher, and `src/contexts/VexContext.tsx` holds the open state together with an optional question to send on opening, so the hero's ask bar, a project's "ask Vex about this" and a role's counterpart can hand a visitor over mid-sentence. Most visitors never open it, so the widget is a chunk of its own rather than part of every page's main chunk ([`src/components/chat/loadChatWidget.ts`](src/components/chat/loadChatWidget.ts)): it is fetched once the page has loaded and the browser is idle, or sooner when a pointer or focus reaches the launcher or anything asks Vex to open. Asked before it has arrived, the chat opens when it does, with the question kept, and the launcher stays where it is until then. Closed, the widget draws nothing, so the pages are rendered and hydrated without it. [`src/components/ChatWidget.tsx`](src/components/ChatWidget.tsx) POSTs to `/api/vex/chat/` for a session key, then opens an `EventSource` against `/api/vex/chat/stream/` and renders the token stream as Markdown. Most of its bulk is stream defence: SSE payloads arrive in several shapes, and Markdown split across chunk boundaries has to be repaired mid-flight — unclosed code fences, headings and list items severed from their newlines — before a final cleanup pass once the stream closes. On a phone the panel covers the page, so Back closes it ([`src/hooks/use-back-to-close.ts`](src/hooks/use-back-to-close.ts)) and so does following one of Vex's links to the site. Thirty seconds of silence, before the first token or between tokens, is treated as a failure and shown inline with an email fallback, so a broken backend never looks like a page that is merely slow.

Vex also reads the site's own writing. The build publishes the project write-ups and workshop pieces in `src/content/` as `/vex-kb/pl.json` and `/vex-kb/en.json` (the `vex-knowledge` plugin in `vite.config.ts`, built from [`src/lib/vexKnowledge.ts`](src/lib/vexKnowledge.ts)); the dev server answers the same paths from the files as they are. The backend fetches them from the deployed site, so a published edit reaches Vex with the next deploy and no step of its own. The site's pages never load these files, but they are public, as everything Vex can say is.

### Addresses and crawlers

The build also writes `/sitemap.xml`, the workshop's Atom feeds, one HTML file per page and language, and the static server's routes from the same list ([`scripts/prerender.mjs`](scripts/prerender.mjs), built from [`src/lib/siteMap.ts`](src/lib/siteMap.ts)): home, the standalone pages in `src/config/navigation.ts`, and every published workshop piece, each in both languages. Each file is `index.html` with that page's `<html lang>`, title, description, canonical, `hreflang` alternates (en, pl, x-default) and `og:locale` written in from [`src/lib/pageMeta.ts`](src/lib/pageMeta.ts), the same function the app uses to keep the head current as a reader moves between pages, and with the page itself rendered into `#root`, so a scraper that runs no script reads the right page and its text. Each page's JSON-LD comes from the same head ([`src/lib/structuredData.ts`](src/lib/structuredData.ts)): the person and the site on every page, a workshop piece as a `BlogPosting` and a research thread as an `Article` (both with `og:type` `article`), and the trail from home as a `BreadcrumbList` on every page below it. `npm run build` builds the app twice for that, for the browser into `dist` and for Node into `dist-ssr` ([`src/entry-server.tsx`](src/entry-server.tsx)), and the prerender renders each page with the second, and links the chunks the page is taken over with (its route's, a piece's text) from the browser build's manifest; `main.tsx` then hydrates the page rather than drawing it again. A rendered page has no reader yet: it is in the light theme at a phone's width, and whatever only the browser knows waits for `useHydrated`. Sections fed by the API are rendered from a snapshot of its lists ([`src/lib/snapshot.ts`](src/lib/snapshot.ts)): fresh from the API, else the previous deploy's `/snapshot.json`, else none, and they show as loading. With `REQUIRE_SNAPSHOT=1` that last case fails the build instead; the Dockerfile sets it, so a production deploy never ships its lists loading to crawlers, while CI and a local build, which have no API, stay lenient. To deploy once while both the API and the live site are down, set `REQUIRE_SNAPSHOT=0` on the Portfolio-UI service (and list it in `.railway/railway.ts`).

The sitemap gives a workshop piece a `<lastmod>`, its `updated` date, else its `date` (the later of its two, for a piece in both languages), and no other page one: their content follows the code and the API, which no date tracks, and a date stamped by every build teaches a crawler to ignore it. The workshop's feeds are `/workshop/feed.xml`, the pieces written in English, and `/pl/workshop/feed.xml`, those written in Polish ([`src/lib/workshopFeed.ts`](src/lib/workshopFeed.ts)); every page's head names its language's feed with `<link rel="alternate" type="application/atom+xml">`, the type before anything else so it is never read as an `hreflang` alternate, and they are sent as `application/atom+xml` with `no-cache`. `serve` runs without `-s`, so `dist/serve.json` answers each address, in any case and with or without a trailing slash, with its own file, the old addresses in `navigation.ts` with a 301 in both languages, and any other address with `404.html`, the same app showing its not-found page in the address's language under a real 404 and without a canonical. The other spellings of an address (`/Experience`, `/experience/`, `/experience/index.html`) are left to its canonical tag rather than redirected: `serve` drops the query string on a redirect, so a shared link would lose its `utm_` tags, and it matches a redirect's source in any case, so `/Experience` to `/experience` would send `/experience` to itself. `404.html` carries the not-found page's English title and description, as it answers for both languages and only the app can tell which the address was in. `/snapshot.json` and `/vex-kb/*.json` are sent with `X-Robots-Tag: noindex`, and not barred in `robots.txt`, which lets every crawler in: the next build and the backend fetch them. Pages are sent `Cache-Control: no-cache`; the hashed files in `assets/` are cached for a year. `scripts/check-dist.mjs` runs after every build and fails it if a page lacks its language, canonical, alternates, feed link or content, if a list is still loading where the build had the snapshot or required it, if its JSON-LD does not parse or a piece's lacks its `BlogPosting`, if its `og:image` is not in the build, if `404.html` names an address, has content or is not titled as not-found, if a feed is missing or not well-formed, or if any file carries an inline script, or if a page links more JavaScript for a first visit (its scripts and modulepreloads, measured gzipped, as production sends them) than the one budget for every page, `SCRIPT_BUDGET`, which is lowered as the chunks shrink and raised only on purpose, never to pass a build. `src/lib/siteMap.test.ts` fails if `src/pages/routes.ts` routes to a page the list lacks, and `src/entry-server.test.ts` if any page fails to render, or renders with a warning. The social preview, `public/og.png`, is drawn from `og/og.svg` by `sh og/render.sh`; rerun it after editing the SVG. Each published workshop piece (in the language it is written in) and each research thread (in both) is previewed by a card of its own instead, its title set under its section on the same ground: `node og/render-cards.mjs` draws them from `og/card.html` into `public/og/<section>/<slug>.<lang>.png` with Playwright's Chromium, which the build does not have, so rerun it by hand after publishing or retitling a piece and commit the PNGs. `pageMeta` names each page's card as its `og:image`, and `check-dist.mjs` fails the build if a page's image is not in it.

### Visual identity

The site implements Dawid's Visual Identity Kit ("Binary Axis", v5), which is versioned alongside the code in [`../visual-kit/`](../visual-kit/README.md) — read that first when adding colours, type, motion or decoration. It gives a single light palette, Manrope for text and IBM Plex Mono for tags, dates and labels, a 1160 px content column, and two decorative motifs. Everything lives in three places:

- `src/index.css` — the palette as HSL variables (`--ink`, `--lavender`, `--iris`, …) mapped onto the shadcn semantic names the `ui/` primitives consume, plus the `@font-face` rules
- `tailwind.config.ts` — the same tokens exposed as Tailwind colours, the kit's type scale (`text-display`, `text-h2`, `text-card-title`, …), the 20 px card radius and the reveal easing
- `src/components/brand/` — the `dh` mark drawn inline (`BrandLogo`, and `BinaryAxisMark` for the annotated reading of it as `0 · 1 → dh`), the geometric `RhythmMotif` band, and `HeatField`, the diffusion motif computed as a sum of heat kernels on a canvas rather than drawn as a gradient

The mark reduces the initials to `0 · 1 → dh`: the bowl of the `d` reads as zero, the shared vertical as one, and one curve completes the `h`. `BrandSymbol` carries both of the kit's cuts and picks between them by size — below 32 px the kit requires a separate, heavier micro drawing rather than a scaled-down standard one, so no call site has to remember that. `BrandLogo` sets the wordmark from the master artwork's proportions, so the lockup stays correct at any size.

`HeatField` is the one place the site knowingly goes past the kit's motion rules. The kit says nothing in a section entrance moves except an 8px rise, and the previous pass had ruled that nothing in the hero animates; the hero's field now spreads once from two point sources after load, with the equation and the kernel time printed under the copy, and takes heat from a mouse. It is the brand line made visible — the mathematics literally running under the engineering — and it is capped so the copy above it never sits on anything darker than the resting field. Under `prefers-reduced-motion` it renders at rest and ignores the pointer.

The kit defines no dark theme, so the site has none; adding one later means a second variable block in `src/index.css`, nothing else. It also leaves semantic error and success colours undefined — `--destructive` is a placeholder used only for error copy. Fonts are self-hosted from `public/fonts/` with their OFL licences, and the favicon set and manifest in `public/` are copied from `../visual-kit/favicon/`.

## Configuration

Copy `.env.example` to `.env.local`:

| Variable            | Meaning                                      |
| ------------------- | -------------------------------------------- |
| `VITE_API_BASE_URL` | Backend origin, e.g. `http://localhost:8000` |

Vite inlines it at build time, so changing it needs a rebuild rather than a restart. In Docker it is a build argument for the same reason. Without it the app stops at startup with an error naming the variable.

## Testing

```bash
npm test          # vitest, single run
npm run test:watch
```

[Vitest](https://vitest.dev) covers the pure logic: the SSE decoding and markdown repair in `src/lib/streamMarkdown.ts`, and the locale fallbacks in the service mappers. It runs in the `node` environment because nothing under test needs a DOM — add `jsdom` when component tests arrive.

The markdown repair applies its rules to prose only: fenced code blocks are lifted out before the rules run and put back afterwards, so code is reproduced literally. `streamMarkdown.test.ts` covers that boundary from both sides, and asserts that `normalizeMarkdown` is idempotent — it runs on every render, so applying it to its own output must change nothing.

CI also runs ESLint, a Prettier check, and the production build, which is what typechecks the project.
