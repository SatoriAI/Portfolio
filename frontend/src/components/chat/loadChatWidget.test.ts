import { afterEach, describe, expect, it, vi } from "vitest";

import { onDemand, whenIdle } from "./loadChatWidget";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("onDemand", () => {
  it("fetches the module once however often it is asked for", async () => {
    const fetchModule = vi.fn(async () => "widget");
    const chunk = onDemand(fetchModule);
    await Promise.all([chunk.load(), chunk.load(), chunk.load()]);
    expect(fetchModule).toHaveBeenCalledTimes(1);
    expect(chunk.current()).toBe("widget");
  });

  it("tells whoever waits for the module once it arrives", async () => {
    const chunk = onDemand(async () => "widget");
    const listener = vi.fn();
    chunk.subscribe(listener);
    await chunk.load();
    expect(listener).toHaveBeenCalledOnce();
  });

  it("fetches again after a failed fetch", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const fetchModule = vi
      .fn<() => Promise<string>>()
      .mockRejectedValueOnce(new TypeError("Failed to fetch dynamically imported module"))
      .mockResolvedValueOnce("widget");
    const chunk = onDemand(fetchModule);
    expect(await chunk.load()).toBe(false);
    expect(await chunk.load()).toBe(true);
    expect(chunk.current()).toBe("widget");
  });
});

describe("whenIdle", () => {
  it("waits for the page to finish loading before asking for idle time", () => {
    const page = Object.assign(new EventTarget(), { requestIdleCallback: vi.fn() });
    vi.stubGlobal("window", page);
    vi.stubGlobal("document", { readyState: "interactive" });
    whenIdle(() => {});
    expect(page.requestIdleCallback).not.toHaveBeenCalled();
    page.dispatchEvent(new Event("load"));
    expect(page.requestIdleCallback).toHaveBeenCalledOnce();
  });
});
