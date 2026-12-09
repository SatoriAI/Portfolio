import type { Language } from "@/lib/locale";

type Copy = (typeof import("./copy/en"))["default"] | (typeof import("./copy/pl"))["default"];

// Each language's copy is a chunk of its own, as a reader reads the site in
// one language a visit and the two together were a seventh of the main
// chunk. Through a glob, like the pages (src/pages/routes.ts), so a
// language's source file and its loader are one key.
const LOADERS = import.meta.glob<{ default: Copy }>(["./copy/en.ts", "./copy/pl.ts"]);

const loaded: Partial<Record<Language, Copy>> = {};

/** The source module of a language's copy, as the build's manifest names it. */
export const copyModule = (language: Language) => `src/utils/copy/${language}.ts`;

/** Puts a language's copy in place, for the build, which has both at hand. */
export const provideCopy = (language: Language, copy: Copy) => {
  loaded[language] = copy;
};

/** Fetches a language's copy, which `translations` answers from then on. */
export const loadCopy = async (language: Language) => {
  loaded[language] ??= (await LOADERS[`./copy/${language}.ts`]()).default;
};

const copyIn = (language: Language): Copy => {
  const copy = loaded[language];
  if (!copy) throw new Error(`The ${language} copy was read before loadCopy("${language}").`);
  return copy;
};

/**
 * Site copy in both languages, each readable once `loadCopy` has fetched it:
 * preparePage (src/pages/routes.ts) loads the page's language before either
 * entry renders, and the build loads both.
 */
export const translations: Record<Language, Copy> = {
  get en() {
    return copyIn("en");
  },
  get pl() {
    return copyIn("pl");
  },
};

export type { Language };
