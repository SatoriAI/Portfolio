import { describe, expect, it } from "vitest";

import { followsAfterScroll } from "./followScroll";

const at = (scrollTop: number) => ({ scrollTop, scrollHeight: 1500, clientHeight: 500 });

describe("followsAfterScroll", () => {
  it("lets go when the reader scrolls up", () => {
    expect(followsAfterScroll(true, 1000, at(800))).toBe(false);
  });

  it("keeps following while its own scroll is still on the way down", () => {
    expect(followsAfterScroll(true, 600, at(700))).toBe(true);
  });

  it("stays let go while the reader scrolls down short of the end", () => {
    expect(followsAfterScroll(false, 600, at(700))).toBe(false);
  });

  it("takes up again at the end, or near enough", () => {
    expect(followsAfterScroll(false, 900, at(1000))).toBe(true);
    expect(followsAfterScroll(false, 900, at(980))).toBe(true);
  });

  it("keeps following through a bounce past the end", () => {
    expect(followsAfterScroll(true, 1040, at(1010))).toBe(true);
  });
});
