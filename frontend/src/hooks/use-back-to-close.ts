import { useEffect } from "react";

import { useLatest } from "@/hooks/use-latest";

// Marks the history entry that stands for the open panel.
const MARK = "panel";

const onPanelEntry = () =>
  Boolean((window.history.state as Record<string, unknown> | null)?.[MARK]);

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
    // Already there after a reload, or Forward onto a closed panel's entry.
    if (!onPanelEntry()) {
      window.history.pushState({ ...window.history.state, [MARK]: true }, "");
    }
    const onPop = () => {
      if (!onPanelEntry()) close.current();
    };
    window.addEventListener("popstate", onPop);
    return () => {
      window.removeEventListener("popstate", onPop);
      if (onPanelEntry()) window.history.back();
    };
  }, [active, close]);
}
