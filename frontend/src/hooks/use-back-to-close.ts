import { useEffect } from "react";

import { useLatest } from "@/hooks/use-latest";

// Marks the history entry that stands for the open panel.
const MARK = "panel";

const onPanelEntry = () =>
  Boolean((window.history.state as Record<string, unknown> | null)?.[MARK]);

// The router's key for the entry, new with every push and replace: the panel's
// is a copy of its page's, so only the two share it. The page the site was
// opened on has none.
const entryKey = () => (window.history.state as { key?: string } | null)?.key;

// Set from taking a panel's entry out until the browser has gone back, which
// it does later: a panel opened in between waits, or that late step back would
// close it.
let leaving: Promise<void> | null = null;

const leaveEntry = () => {
  leaving = new Promise((resolve) => {
    const left = () => {
      leaving = null;
      resolve();
    };
    window.addEventListener("popstate", left, { once: true });
  });
  window.history.back();
};

/**
 * Going back from the panel's entry, the browser puts the page where it was
 * when the panel opened, which is another place once the page has been laid
 * out anew (a turned phone, data arriving). It does so just after popstate,
 * so for the next frames the page is put back where it is now.
 */
const keepPagePlace = () => {
  const { scrollX: left, scrollY: top } = window;
  const put = () => window.scrollTo({ left, top, behavior: "instant" });
  requestAnimationFrame(() => {
    put();
    requestAnimationFrame(put);
  });
};

/**
 * Before the app starts: steps back out of a panel's entry that a reload left
 * current. The panel comes back closed, and Back would otherwise go from the
 * page to the same page.
 */
export const leaveStalePanelEntry = () => {
  if (onPanelEntry()) leaveEntry();
};

/**
 * While `active`, the browser's Back closes the panel rather than leaving the
 * page: for a panel that covers the whole screen, where Back reads as "close".
 *
 * The panel gets a history entry of its own at the same address, pushed past
 * the router (its state is kept, so the router sees the same location).
 * Closed any other way, the panel takes its entry back out. A link followed
 * from the panel must replace the entry (`<Link replace>`), which drops the
 * mark, so nothing is taken back and Back returns to the page beneath.
 */
export function useBackToClose(active: boolean, onClose: () => void) {
  const close = useLatest(onClose);
  useEffect(() => {
    if (!active) return;
    const onPop = () => {
      if (onPanelEntry()) return;
      // Several steps back is another page, whose place the browser restores.
      if (entryKey() === key) keepPagePlace();
      close.current();
    };
    let closed = false;
    let entered = false;
    let key: string | undefined;
    const enter = () => {
      if (closed) return;
      entered = true;
      // Already there after Forward onto a closed panel's entry.
      if (!onPanelEntry()) {
        window.history.pushState({ ...window.history.state, [MARK]: true }, "");
      }
      key = entryKey();
      window.addEventListener("popstate", onPop);
    };
    if (leaving) void leaving.then(enter);
    else enter();
    return () => {
      closed = true;
      window.removeEventListener("popstate", onPop);
      if (entered && onPanelEntry()) {
        window.addEventListener("popstate", keepPagePlace, { once: true });
        leaveEntry();
      }
    };
  }, [active, close]);
}
