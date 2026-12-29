import { describe, expect, it } from "vitest";

import { followsAfterScroll } from "./followScroll";

const at = (scrollTop: number, scrollHeight = 1500, clientHeight = 500) => ({
  scrollTop,
  scrollHeight,
  clientHeight,
});

describe("followsAfterScroll", () => {
  it("lets go when the reader scrolls up", () => {
    expect(followsAfterScroll(true, at(1000), at(800))).toBe(false);
  });

  it("lets go of a slow scroll up, still close to the end", () => {
    expect(followsAfterScroll(true, at(1000), at(985))).toBe(false);
  });

  it("lets go when the reader scrolls up as the reply grows", () => {
    expect(followsAfterScroll(true, at(1000), at(990, 1530))).toBe(false);
  });

  it("keeps following while its own scroll is still on the way down", () => {
    expect(followsAfterScroll(true, at(600), at(700))).toBe(true);
  });

  it("stays let go while the reader scrolls down short of the end", () => {
    expect(followsAfterScroll(false, at(600), at(700))).toBe(false);
  });

  it("takes up again at the end, or on the way down near enough", () => {
    expect(followsAfterScroll(false, at(900), at(1000))).toBe(true);
    expect(followsAfterScroll(false, at(900), at(980))).toBe(true);
  });

  it("keeps following through a bounce past the end", () => {
    expect(followsAfterScroll(true, at(1040), at(1010))).toBe(true);
  });

  it("does not take a turned phone for the reader", () => {
    const before = at(2267, 2800, 533);
    const after = at(1938, 2374, 189);
    expect(followsAfterScroll(true, before, after)).toBe(true);
    expect(followsAfterScroll(false, before, after)).toBe(false);
  });
});
