import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  ATTEMPTS,
  type CountKind,
  MIN_READ_MS,
  readAfterMs,
  RETRY_MS,
  watchPiece,
} from "./workshopCounts";

const PIECE = { slug: "intelligence-from-heat", language: "pl" as const, minutes: 10 };
// 40% of ten minutes.
const READ_MS = 240_000;

const memoryStorage = () => {
  const items = new Map<string, string>();
  return {
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => void items.set(key, value),
  };
};

type Storage = ReturnType<typeof memoryStorage>;

const setUp = ({
  storage = memoryStorage() as Storage | null,
  visible = true,
  fails = 0,
}: { storage?: Storage | null; visible?: boolean; fails?: number } = {}) => {
  const sent: CountKind[] = [];
  const tried: CountKind[] = [];
  let failsLeft = fails;
  let inFront = visible;
  const watch = watchPiece(PIECE, {
    storage,
    send: (kind) => {
      tried.push(kind);
      if (failsLeft > 0) {
        failsLeft -= 1;
        return Promise.reject(new Error("offline"));
      }
      sent.push(kind);
      return Promise.resolve();
    },
    isVisible: () => inFront,
  });
  const setVisible = (value: boolean) => {
    inFront = value;
    watch.visibilityChanged();
  };
  return { sent, tried, watch, setVisible, storage };
};

describe("readAfterMs", () => {
  it("is a share of the reading time, and never under the floor", () => {
    expect(readAfterMs(10)).toBe(READ_MS);
    expect(readAfterMs(1)).toBe(MIN_READ_MS);
  });
});

describe("watchPiece", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("reports the visit at once", () => {
    expect(setUp().sent).toEqual(["views"]);
  });

  it("reports the visit of a piece opened in a background tab only once it is seen", () => {
    const { sent, setVisible } = setUp({ visible: false });
    expect(sent).toEqual([]);
    setVisible(true);
    expect(sent).toEqual(["views"]);
  });

  it("reports nothing for a background tab closed unseen", async () => {
    const { sent, watch } = setUp({ visible: false });
    watch.reachedEnd();
    await vi.advanceTimersByTimeAsync(READ_MS * 10);
    watch.stop();
    expect(sent).toEqual([]);
  });

  it("reports a read once the end is reached after long enough", () => {
    const { sent, watch } = setUp();
    vi.advanceTimersByTime(READ_MS);
    expect(sent).toEqual(["views"]);
    watch.reachedEnd();
    expect(sent).toEqual(["views", "reads"]);
  });

  it("reports a read once long enough has passed after the end was reached", () => {
    const { sent, watch } = setUp();
    watch.reachedEnd();
    vi.advanceTimersByTime(READ_MS - 1);
    expect(sent).toEqual(["views"]);
    vi.advanceTimersByTime(1);
    expect(sent).toEqual(["views", "reads"]);
  });

  it("does not count a jump to the end as a read", () => {
    const { sent, watch } = setUp();
    vi.advanceTimersByTime(5_000);
    watch.reachedEnd();
    expect(sent).toEqual(["views"]);
  });

  it("counts only the time the tab is in front", () => {
    const { sent, watch, setVisible } = setUp();
    watch.reachedEnd();
    vi.advanceTimersByTime(READ_MS / 2);
    setVisible(false);
    vi.advanceTimersByTime(READ_MS * 10);
    expect(sent).toEqual(["views"]);
    setVisible(true);
    vi.advanceTimersByTime(READ_MS / 2 - 1);
    expect(sent).toEqual(["views"]);
    vi.advanceTimersByTime(1);
    expect(sent).toEqual(["views", "reads"]);
  });

  it("reports each at most once per tab", async () => {
    const first = setUp();
    first.watch.reachedEnd();
    await vi.advanceTimersByTimeAsync(READ_MS);
    first.watch.reachedEnd();
    first.setVisible(false);
    first.setVisible(true);
    first.watch.stop();
    expect(first.sent).toEqual(["views", "reads"]);

    // The same tab opens the piece again: its storage remembers both reports.
    const again = setUp({ storage: first.storage });
    again.watch.reachedEnd();
    await vi.advanceTimersByTimeAsync(READ_MS);
    expect(again.tried).toEqual([]);
  });

  it("tries a failed report again, and remembers it only once it lands", async () => {
    const storage = memoryStorage();
    const { sent, tried } = setUp({ storage, fails: 1 });
    await vi.advanceTimersByTimeAsync(0);
    expect(storage.getItem("workshop:views:intelligence-from-heat")).toBeNull();
    await vi.advanceTimersByTimeAsync(RETRY_MS);
    expect(tried).toEqual(["views", "views"]);
    expect(sent).toEqual(["views"]);
    expect(storage.getItem("workshop:views:intelligence-from-heat")).toBe("1");
  });

  it("gives a report up after its last try, and the tab may report it again", async () => {
    const storage = memoryStorage();
    const { tried, watch } = setUp({ storage, fails: ATTEMPTS });
    await vi.advanceTimersByTimeAsync(RETRY_MS * ATTEMPTS * ATTEMPTS);
    expect(tried).toEqual(Array(ATTEMPTS).fill("views"));
    watch.stop();
    expect(setUp({ storage }).tried).toEqual(["views"]);
  });

  it("tries nothing more once stopped", async () => {
    const { tried, watch } = setUp({ fails: 1 });
    await vi.advanceTimersByTimeAsync(0);
    watch.stop();
    watch.reachedEnd();
    await vi.advanceTimersByTimeAsync(READ_MS + RETRY_MS);
    expect(tried).toEqual(["views"]);
  });

  it("still reports where the browser refuses storage", async () => {
    const refusing = {
      getItem: () => {
        throw new Error("SecurityError");
      },
      setItem: () => {
        throw new Error("SecurityError");
      },
    };
    const { sent, watch } = setUp({ storage: refusing });
    watch.reachedEnd();
    await vi.advanceTimersByTimeAsync(READ_MS);
    expect(sent).toEqual(["views", "reads"]);
  });
});
