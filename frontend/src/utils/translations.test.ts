import { describe, expect, it, vi } from "vitest";

// A fresh module each time: the suite's setup has loaded both languages into
// the one every other test shares.
const freshTranslations = async () => {
  vi.resetModules();
  return import("./translations");
};

describe("translations", () => {
  it("answers a language's copy once it is loaded", async () => {
    const { loadCopy, translations } = await freshTranslations();
    await loadCopy("pl");
    expect(translations.pl.nav.workshop).toBe("Z\u00a0warsztatu");
  });

  it("refuses to answer a language whose copy is not loaded", async () => {
    const { loadCopy, translations } = await freshTranslations();
    await loadCopy("pl");
    expect(() => translations.en).toThrow(/loadCopy\("en"\)/);
  });
});
