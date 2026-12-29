import { createRoot, hydrateRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";

import { leaveStalePanelEntry } from "@/hooks/use-back-to-close";
import { renderAfresh } from "@/hooks/use-hydrated";
import { languageBasename, languageOf, stripLanguage } from "@/lib/locale";
import { createQueryClient } from "@/lib/queries";
import { readSnapshot } from "@/lib/snapshot";
import { startAfter } from "@/lib/startAfter";
import { preparePage } from "@/pages/routes";
import { loadCopy } from "@/utils/translations";

import App, { AppRoutes } from "./App.tsx";

import "./index.css";

leaveStalePanelEntry();

// public/boot.js has already set the theme, and sent a reader of Polish from
// the English home page to /pl, before this bundle was fetched.
const language = languageOf(window.location.pathname);
const queryClient = createQueryClient();
const root = document.getElementById("root")!;
const app = (
  <App language={language} queryClient={queryClient}>
    <BrowserRouter basename={languageBasename(language)}>
      <AppRoutes />
    </BrowserRouter>
  </App>
);

// Every page's HTML holds the page the build rendered (scripts/prerender.mjs),
// which the app takes over once it has what that render had: the page's
// chunk, its language's copy, a workshop piece's text, and the API's lists
// as the build had them, which the page carries in its HTML. Rendered with
// anything else, it would differ, and React would throw the page away and
// draw it again. 404.html's root is empty, as no page was rendered for an
// address that does not exist; it is drawn once its language's copy is in.
// Preparing can fail (a deploy between the HTML and its chunks); the page is
// taken over all the same, unless its copy is what failed (see startAfter).
if (root.hasChildNodes()) {
  const page = stripLanguage(window.location.pathname);
  const prepared = preparePage(page, language, queryClient, readSnapshot(document));
  void startAfter(loadCopy(language), prepared, () =>
    hydrateRoot(root, app, {
      // A mismatch is a bug in the render, not something to recover from quietly.
      onRecoverableError: (error) => console.error("Hydration:", error),
    }),
  );
} else {
  const copy = loadCopy(language);
  void startAfter(copy, copy, () => {
    renderAfresh();
    createRoot(root).render(app);
  });
}
