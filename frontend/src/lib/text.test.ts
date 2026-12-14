import { describe, expect, it } from "vitest";

import {
  fillTemplate,
  formatCounter,
  markdownToPlainText,
  pad2,
  paragraphsOf,
  pluralize,
  splitLastWord,
} from "./text";

describe("text", () => {
  it("pads to two digits", () => {
    expect(pad2(3)).toBe("03");
    expect(pad2(12)).toBe("12");
  });

  it("formats a counter", () => {
    expect(formatCounter(1, 4)).toBe("01 / 04");
  });

  it("fills every slot, numbers included, and leaves unknown ones", () => {
    expect(fillTemplate("{n} min · {n}", { n: 4 })).toBe("4 min · 4");
    expect(fillTemplate("From {from} to {to}", { from: "a", to: "b" })).toBe("From a to b");
    expect(fillTemplate("Ask about {title}", {})).toBe("Ask about {title}");
  });

  it("cuts a line before its last word", () => {
    expect(splitLastWord("Kiedy sieć odkrywa zegar")).toEqual(["Kiedy sieć odkrywa ", "zegar"]);
    expect(splitLastWord("Słowo")).toEqual(["", "Słowo"]);
  });

  it("splits text into paragraphs at blank lines, keeping single line breaks", () => {
    expect(paragraphsOf("First\nstill first\n\n  \nSecond  \n\n")).toEqual([
      "First\nstill first",
      "Second",
    ]);
    expect(paragraphsOf("")).toEqual([]);
  });

  it("reads markdown as plain text", () => {
    expect(markdownToPlainText("He builds **Django** and *React* apps, `uv` and ~~pip~~.")).toBe(
      "He builds Django and React apps, uv and pip.",
    );
    expect(
      markdownToPlainText(
        "## Stack\n\n- one\n* two\n1. three\n\n> quoted\n\n---\n\n```py\nprint(x)\n```\n\nSee [the site](https://example.com).",
      ),
    ).toBe("Stack\n\none\ntwo\nthree\n\nquoted\n\nprint(x)\n\nSee the site.");
    expect(markdownToPlainText("snake_case_name and 2 * 3 * 4")).toBe(
      "snake_case_name and 2 * 3 * 4",
    );
  });
});

describe("pluralize", () => {
  const en = { one: "{n} read", other: "{n} reads" };
  const pl = {
    one: "{n} przeczytanie",
    few: "{n} przeczytania",
    many: "{n} przeczytań",
    other: "{n} przeczytania",
  };

  it("picks the English form", () => {
    expect(pluralize(en, 1, "en")).toBe("1 read");
    expect(pluralize(en, 20, "en")).toBe("20 reads");
  });

  it("picks each of the three Polish forms", () => {
    expect(pluralize(pl, 1, "pl")).toBe("1 przeczytanie");
    expect(pluralize(pl, 22, "pl")).toBe("22 przeczytania");
    expect(pluralize(pl, 25, "pl")).toBe("25 przeczytań");
    expect(pluralize(pl, 112, "pl")).toBe("112 przeczytań");
  });

  it("writes the number as the locale does", () => {
    expect(pluralize(en, 12345, "en")).toBe("12,345 reads");
    expect(pluralize(pl, 12345, "pl")).toBe("12\u00a0345 przeczytań");
  });

  it("falls back to the other form", () => {
    expect(pluralize({ other: "{n} reads" }, 1, "en")).toBe("1 reads");
  });
});
