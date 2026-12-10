import type { translations } from "@/utils/translations";

type NavLabelKey = keyof (typeof translations)["en"]["nav"];

export type NavItem = {
  /** Key into `translations[lang].nav`. */
  labelKey: NavLabelKey;
  /** Router path; a hash targets a section on the home page. */
  to: string;
};

/** Sections of the home page, in page order. */
export const homeSections: readonly NavItem[] = [
  { labelKey: "projects", to: "/#projects" },
  { labelKey: "about", to: "/#about" },
  { labelKey: "contact", to: "/#contact" },
];

/** Standalone routes. The sitemap and the server's routes are built from these (lib/siteMap.ts). */
export const pages: readonly NavItem[] = [
  { labelKey: "experience", to: "/experience" },
  { labelKey: "academic", to: "/research" },
  { labelKey: "education", to: "/education" },
  { labelKey: "workshop", to: "/workshop" },
];

/**
 * Addresses that open another page's: old ones, kept so shared links still
 * land, and the workshop index's first page under its later pages' form
 * (lib/workshop.ts). The server answers each with a 301.
 */
export const redirects: readonly { from: string; to: string }[] = [
  { from: "/academic", to: "/research" },
  { from: "/workshop/page/1", to: "/workshop" },
];
