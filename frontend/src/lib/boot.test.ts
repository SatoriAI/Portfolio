import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import { describe, expect, it } from "vitest";

import { LANGUAGE_CHOICE_KEY } from "./locale";

// public/boot.js itself, run against a stand-in for the page it starts.
const source = readFileSync(
  fileURLToPath(new URL("../../public/boot.js", import.meta.url)),
  "utf8",
);

const boot = ({
  path = "/",
  languages = ["en-GB"],
  stored = {} as Record<string, string>,
  dark = false,
  storageThrows = false,
  referrer = "",
  navigation = "navigate" as string | null,
} = {}) => {
  const { origin, pathname, search, hash } = new URL(path, "https://www.dawidhanrahan.com");
  const replaced: string[] = [];
  const location = {
    origin,
    pathname,
    search,
    hash,
    replace: (url: string) => void replaced.push(url),
  };
  const localStorage = {
    getItem: (key: string) => {
      if (storageThrows) throw new Error("blocked");
      return stored[key] ?? null;
    },
  };
  const navigator = { languages, language: languages[0] };
  const document = { referrer, documentElement: { dataset: {} as Record<string, string> } };
  const performance = { getEntriesByType: () => (navigation ? [{ type: navigation }] : []) };
  const matchMedia = () => ({ matches: dark });
  new Function(
    "location",
    "localStorage",
    "navigator",
    "document",
    "matchMedia",
    "performance",
    source,
  )(location, localStorage, navigator, document, matchMedia, performance);
  return { replaced, theme: document.documentElement.dataset.theme };
};

const polish = ["pl-PL", "en-GB"];

describe("boot.js, the language", () => {
  it("sends a Polish browser that has never chosen from the English home page to /pl", () => {
    expect(boot({ languages: polish }).replaced).toEqual(["/pl"]);
    expect(boot({ path: "/?ref=x#about", languages: ["PL"] }).replaced).toEqual([
      "/pl?ref=x#about",
    ]);
  });

  it("keeps a reader who chose English with the toggle on the English home page", () => {
    const stored = { [LANGUAGE_CHOICE_KEY]: "en" };
    expect(boot({ languages: polish, stored }).replaced).toEqual([]);
  });

  it("sends a reader who chose Polish with the toggle to /pl, whatever the browser prefers", () => {
    const stored = { [LANGUAGE_CHOICE_KEY]: "pl" };
    for (const languages of [polish, ["en-US", "pl-PL"], ["de"]]) {
      expect(boot({ languages, stored }).replaced).toEqual(["/pl"]);
    }
    // The toggle is the later word than English under the old key.
    expect(boot({ languages: polish, stored: { ...stored, language: "en" } }).replaced).toEqual([
      "/pl",
    ]);
  });

  it("counts English under the old language key as a choice, and nothing else there", () => {
    // Written on every visit as the browser's language, so for a Polish
    // browser "en" there came from the toggle; "pl" there is just the default.
    expect(boot({ languages: polish, stored: { language: "en" } }).replaced).toEqual([]);
    expect(boot({ languages: polish, stored: { language: "pl" } }).replaced).toEqual(["/pl"]);
  });

  it("moves only an arrival: not a link from the site, nor Back, Forward or a reload", () => {
    for (const stored of [{}, { [LANGUAGE_CHOICE_KEY]: "pl" }]) {
      const reader = { languages: polish, stored };
      const site = "https://www.dawidhanrahan.com";
      expect(boot({ ...reader, referrer: `${site}/pl` }).replaced).toEqual([]);
      for (const navigation of ["back_forward", "reload"]) {
        expect(boot({ ...reader, navigation }).replaced).toEqual([]);
      }
      // From elsewhere, a host merely starting like ours included, or in a
      // browser that does not say how it got here.
      for (const referrer of ["https://www.google.com/", `${site}.example/`]) {
        expect(boot({ ...reader, referrer }).replaced).toEqual(["/pl"]);
      }
      expect(boot({ ...reader, navigation: null }).replaced).toEqual(["/pl"]);
    }
  });

  it("never moves any other address, nor a browser that prefers another language", () => {
    for (const path of ["/research", "/workshop/heat", "/pl", "/nope"]) {
      expect(boot({ path, languages: polish }).replaced).toEqual([]);
      const stored = { [LANGUAGE_CHOICE_KEY]: "pl" };
      expect(boot({ path, languages: polish, stored }).replaced).toEqual([]);
    }
    for (const languages of [["en-US", "pl-PL"], ["de"], []]) {
      expect(boot({ languages }).replaced).toEqual([]);
    }
  });
});

describe("boot.js, the theme", () => {
  it("is the stored choice, else the machine's", () => {
    expect(boot().theme).toBe("light");
    expect(boot({ dark: true }).theme).toBe("dark");
    expect(boot({ stored: { theme: "light" }, dark: true }).theme).toBe("light");
    expect(boot({ storageThrows: true, dark: true }).theme).toBe("dark");
  });

  it("is set even when the page is leaving for /pl, so it never shows the wrong one", () => {
    const leaving = boot({ languages: polish, dark: true });
    expect(leaving.replaced).toEqual(["/pl"]);
    expect(leaving.theme).toBe("dark");
  });
});
