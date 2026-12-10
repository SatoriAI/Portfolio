import { describe, expect, it } from "vitest";

import { firstVisitScripts, scriptBudgetProblem } from "./scriptBudget";

describe("firstVisitScripts", () => {
  it("names each script the page runs from a file", () => {
    const html =
      '<script src="/boot.js"></script><script type="module" crossorigin src="/assets/index-a.js"></script>';
    expect(firstVisitScripts(html)).toEqual(["boot.js", "assets/index-a.js"]);
  });

  it("names each chunk the page preloads", () => {
    const html = '<link rel="modulepreload" crossorigin href="/assets/Experience-b.js">';
    expect(firstVisitScripts(html)).toEqual(["assets/Experience-b.js"]);
  });

  it("names a file linked twice once", () => {
    const html =
      '<script type="module" src="/assets/index-a.js"></script><link rel="modulepreload" href="/assets/index-a.js">';
    expect(firstVisitScripts(html)).toEqual(["assets/index-a.js"]);
  });

  it("leaves out stylesheets, feeds and canonicals", () => {
    const html =
      '<link rel="stylesheet" href="/assets/index-c.css"><link rel="canonical" href="/experience"><link rel="alternate" type="application/atom+xml" href="/workshop/feed.xml">';
    expect(firstVisitScripts(html)).toEqual([]);
  });

  it("leaves out data blocks, which load nothing", () => {
    const html = '<script type="application/ld+json">{"@graph":[]}</script>';
    expect(firstVisitScripts(html)).toEqual([]);
  });

  it("leaves out a script on another site", () => {
    const html =
      '<script src="https://cdn.example.com/x.js"></script><script src="//cdn.example.com/y.js"></script>';
    expect(firstVisitScripts(html)).toEqual([]);
  });
});

describe("scriptBudgetProblem", () => {
  const scripts = [
    { file: "boot.js", bytes: 500 },
    { file: "assets/index-a.js", bytes: 200_000 },
    { file: "assets/Experience-b.js", bytes: 10_000 },
    { file: "assets/arrow-c.js", bytes: 1_000 },
  ];

  it("finds nothing wrong with scripts that fit the budget exactly", () => {
    expect(scriptBudgetProblem(scripts, 211_500)).toBeUndefined();
  });

  it("names the total and the budget when the scripts weigh more", () => {
    expect(scriptBudgetProblem(scripts, 200_000)).toMatch(
      /^211\.5 kB of JavaScript \(gzip\) to open it, over the 200\.0 kB budget/,
    );
  });

  it("names the three heaviest files, heaviest first", () => {
    expect(scriptBudgetProblem(scripts, 200_000)).toMatch(
      /\(largest: assets\/index-a\.js 200\.0 kB, assets\/Experience-b\.js 10\.0 kB, assets\/arrow-c\.js 1\.0 kB\)$/,
    );
  });
});
