import { describe, expect, it } from "vitest";

import { RESEARCH_THREADS } from "./researchThreads";
import { shareCardPath, shareCards } from "./shareCards";
import type { ArticleHeader } from "./workshop";

const piece = (slug: string, language: "en" | "pl", draft = false): ArticleHeader => ({
  slug,
  language,
  title: slug,
  date: "2026-10-01",
  format: "figure",
  summary: "",
  showcase: false,
  tags: [],
  draft,
  minutes: 1,
});

describe("shareCards", () => {
  const paths = shareCards([piece("heat", "pl"), piece("clock", "en", true)]).map(shareCardPath);

  it("draws a piece in the language it is written in only", () => {
    expect(paths).toContain("/og/workshop/heat.pl.png");
    expect(paths).not.toContain("/og/workshop/heat.en.png");
  });

  it("draws no draft, which is not published", () => {
    expect(paths.filter((path) => path.includes("clock"))).toEqual([]);
  });

  it("draws each research thread in both languages", () => {
    expect(paths.filter((path) => path.startsWith("/og/research/"))).toEqual(
      RESEARCH_THREADS.flatMap(({ slug }) => [
        `/og/research/${slug}.en.png`,
        `/og/research/${slug}.pl.png`,
      ]),
    );
  });
});
