import { describe, expect, it } from "vitest";

import { ApiSkill, mapApiSkillToUi } from "./skillsService";

// Localisation lives in the backend's parler translations rather than in an i18n
// library here, so this mapping is the whole of the frontend's language handling
// for skills. Its fallbacks are worth pinning.
const skill = (translations: ApiSkill["translations"]): ApiSkill => ({
  id: 1,
  translations,
  created_at: "2026-01-01T00:00:00Z",
  updated_at: "2026-01-01T00:00:00Z",
  since: 2016,
  since_launch: false,
  icon: "Brain",
  order: 0,
  category: {
    id: 1,
    order: 0,
    translations: { en: { name: "Languages" }, pl: { name: "Języki" } },
  },
  proven_by: ["Python", "Django"],
});

describe("mapApiSkillToUi", () => {
  const bilingual = skill({
    en: { name: "Python", description: "Backend systems" },
    pl: { name: "Python", description: "Systemy backendowe" },
  });

  it("uses the requested language", () => {
    expect(mapApiSkillToUi(bilingual, "pl").description).toBe("Systemy backendowe");
  });

  it("matches the language case-insensitively", () => {
    expect(mapApiSkillToUi(bilingual, "PL").description).toBe("Systemy backendowe");
  });

  it("falls back to English when the requested language is missing", () => {
    const englishOnly = skill({ en: { name: "Python", description: "Backend systems" } });
    expect(mapApiSkillToUi(englishOnly, "pl").description).toBe("Backend systems");
  });

  it("yields empty strings rather than undefined when no translation exists", () => {
    const untranslated = mapApiSkillToUi(skill({}), "pl");
    expect(untranslated.name).toBe("");
    expect(untranslated.description).toBe("");
  });

  it("carries the start year and the launch flag through", () => {
    expect(mapApiSkillToUi(bilingual, "en")).toMatchObject({ since: 2016, sinceLaunch: false });
    const launched = { ...bilingual, since: null, since_launch: true };
    expect(mapApiSkillToUi(launched, "en")).toMatchObject({ since: null, sinceLaunch: true });
  });

  it("names the category in the requested language, falling back to English", () => {
    expect(mapApiSkillToUi(bilingual, "pl").category).toEqual({ id: 1, order: 0, name: "Języki" });
    expect(mapApiSkillToUi(bilingual, "de").category?.name).toBe("Languages");
    expect(mapApiSkillToUi({ ...bilingual, category: null }, "en").category).toBeNull();
  });

  // As the copy it replaced was: a one-letter word keeps to the next one.
  it("typesets the category name for its language", () => {
    const set = {
      ...bilingual,
      category: { id: 1, order: 0, translations: { pl: { name: "Języki i frameworki" } } },
    };
    expect(mapApiSkillToUi(set, "pl").category?.name).toBe("Języki i\u00a0frameworki");
  });

  it("carries the order and the proving technologies through", () => {
    expect(mapApiSkillToUi(bilingual, "en")).toMatchObject({
      order: 0,
      provenBy: ["Python", "Django"],
    });
  });

  // Drawn by lib/skillIcon where the skill is shown, so its marks load with the
  // pages that show them rather than with the lists every page can seed.
  it("carries the icon's name through, not its drawing", () => {
    expect(mapApiSkillToUi(bilingual, "en").icon).toBe("Brain");
  });
});
