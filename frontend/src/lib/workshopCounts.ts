import type { WorkshopLanguage } from "./workshop";

/**
 * Counting who opens a workshop piece and who reads it, for the admin only
 * (the backend's workshop app). The page reports two things, each at most
 * once per browser tab:
 *
 *   views  the piece was seen: opened in a tab in front, or brought to the
 *          front later. A piece opened in a background tab and closed unseen
 *          is not a visit;
 *   reads  the reader reached the end of the text, and the tab was in front
 *          for long enough to have read it: READ_SHARE of the piece's
 *          reading time, and never less than MIN_READ_MS. Both must hold,
 *          in either order; scrolling straight to the end is not a read.
 *
 * Nothing that names the reader is kept or sent: the tab remembers what it
 * has reported in sessionStorage, which never leaves the browser and is gone
 * with the tab, and the request carries only the piece and its language. A
 * report is remembered once the backend has taken it; one that fails on the
 * way is tried again, up to ATTEMPTS times, and costs the reader nothing.
 */

export type CountKind = "views" | "reads";

export type CountedPiece = { slug: string; language: WorkshopLanguage; minutes: number };

/** The share of a piece's reading time a read takes at the least. */
export const READ_SHARE = 0.4;
/** However short the piece, a read takes this long. */
export const MIN_READ_MS = 30_000;
/** Tries at one report, the first included. */
export const ATTEMPTS = 3;
/** The wait before the second try; each later one waits this much longer. */
export const RETRY_MS = 15_000;

export const readAfterMs = (minutes: number) =>
  Math.max(MIN_READ_MS, READ_SHARE * minutes * 60_000);

export type CountDeps = {
  /** The tab's memory of what it has reported; null where the browser refuses it. */
  storage: Pick<Storage, "getItem" | "setItem"> | null;
  /** Resolves once the backend has the report, or has refused it for good; rejects to be tried again. */
  send: (kind: CountKind, piece: CountedPiece) => Promise<void>;
  /** Whether the tab is in front. */
  isVisible: () => boolean;
};

export type PieceWatch = {
  /** The end of the text has come on screen. */
  reachedEnd: () => void;
  /** The tab went to the back, or came to the front. */
  visibilityChanged: () => void;
  stop: () => void;
};

const storageKey = (kind: CountKind, slug: string) => `workshop:${kind}:${slug}`;

/** Reports the visit once the piece is seen, and the read once it has happened. */
export function watchPiece(piece: CountedPiece, deps: CountDeps): PieceWatch {
  const started = new Set<CountKind>();
  const retries = new Set<ReturnType<typeof setTimeout>>();
  let stopped = false;

  // Storage refused (a private window, a full quota) leaves the server's
  // own hourly check as the only one.
  const remembered = (kind: CountKind) => {
    try {
      return Boolean(deps.storage?.getItem(storageKey(kind, piece.slug)));
    } catch {
      return false;
    }
  };
  const remember = (kind: CountKind) => {
    try {
      deps.storage?.setItem(storageKey(kind, piece.slug), "1");
    } catch {
      // As above.
    }
  };

  const attempt = (kind: CountKind, tries: number) => {
    deps.send(kind, piece).then(
      () => remember(kind),
      () => {
        if (stopped || tries >= ATTEMPTS) return;
        const retry = setTimeout(() => {
          retries.delete(retry);
          attempt(kind, tries + 1);
        }, RETRY_MS * tries);
        retries.add(retry);
      },
    );
  };

  const countOnce = (kind: CountKind) => {
    if (started.has(kind)) return;
    started.add(kind);
    if (!remembered(kind)) attempt(kind, 1);
  };

  const needed = readAfterMs(piece.minutes);
  let spent = 0;
  let visibleSince: number | null = null;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let endReached = false;
  let longEnough = false;

  const check = () => {
    if (!stopped && endReached && longEnough) countOnce("reads");
  };

  // Waits out the time still needed while the tab is in front; stopped
  // when it goes to the back, which keeps what was spent so far.
  const schedule = () => {
    clearTimeout(timer);
    if (visibleSince === null || longEnough || stopped) return;
    timer = setTimeout(() => {
      longEnough = true;
      check();
    }, needed - spent);
  };

  const visibilityChanged = () => {
    if (stopped) return;
    const now = Date.now();
    if (deps.isVisible()) {
      visibleSince ??= now;
      countOnce("views");
    } else if (visibleSince !== null) {
      spent += now - visibleSince;
      visibleSince = null;
    }
    schedule();
  };

  visibilityChanged();

  return {
    reachedEnd: () => {
      endReached = true;
      check();
    },
    visibilityChanged,
    stop: () => {
      stopped = true;
      clearTimeout(timer);
      retries.forEach(clearTimeout);
      retries.clear();
    },
  };
}
