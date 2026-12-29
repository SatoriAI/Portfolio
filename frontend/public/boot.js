// Runs before the first paint, from index.html's head: a file of its own,
// not inline, because the site's CSP allows scripts from the site only.
// Classic and blocking on purpose; it is a few lines, and src/lib/boot.test.ts
// runs this very file.
(function () {
  var stored = function (key) {
    try {
      return localStorage.getItem(key);
    } catch (error) {
      return null;
    }
  };

  // The theme first, so even a page that leaves at once never shows the
  // wrong one: the reader's remembered choice, else the machine's.
  // SettingsContext takes over after.
  var theme = stored("theme");
  if (theme !== "light" && theme !== "dark") {
    theme = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  document.documentElement.dataset.theme = theme;

  // A reader opening the English home page goes to /pl, before the bundle is
  // even fetched, if they chose Polish with the toggle (src/lib/locale.ts
  // keeps that choice), or never chose and their browser prefers Polish. No
  // other address ever moves, and a crawler asks in English, so it reads the
  // page it requested.
  var choice = stored("languageChoice");
  var languages =
    navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language];
  var preferred = String(languages[0] || "").toLowerCase();
  // The site used to store "language" on every visit, as the browser's
  // language until the toggle changed it; for a browser that prefers Polish,
  // "en" there can only have come from the toggle, so it counts as a choice.
  var choseEnglishBefore = stored("language") === "en";
  // Only an arrival moves. A reader coming from another page of the site asked
  // for this one, as with the toggle's EN opened in a new tab, where no click
  // stores the choice; and Back, Forward and a reload return to the page as
  // it was.
  var fromSite = document.referrer.indexOf(location.origin + "/") === 0;
  var entry = performance.getEntriesByType("navigation")[0];
  var returning = !!entry && (entry.type === "back_forward" || entry.type === "reload");
  if (
    location.pathname === "/" &&
    !fromSite &&
    !returning &&
    (choice === "pl" || (choice !== "en" && !choseEnglishBefore && preferred.indexOf("pl") === 0))
  ) {
    location.replace("/pl" + location.search + location.hash);
  }
})();
