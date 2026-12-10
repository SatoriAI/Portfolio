import { useSyncExternalStore } from "react";

import type ChatWidget from "@/components/ChatWidget";

/**
 * A module fetched on demand, which components can wait for: `load` starts
 * the fetch (once, however often it is asked) and answers whether the
 * module arrived; a failed fetch is tried again on the next `load`, so a
 * visitor who asks again after a dropped connection is not refused for good.
 */
export const onDemand = <T>(fetchModule: () => Promise<T>) => {
  let loaded: T | null = null;
  let pending: Promise<boolean> | undefined;
  const listeners = new Set<() => void>();
  const load = () =>
    (pending ??= fetchModule().then(
      (module) => {
        loaded = module;
        listeners.forEach((listener) => listener());
        return true;
      },
      (error: unknown) => {
        pending = undefined;
        console.error("Fetching a module on demand failed:", error);
        return false;
      },
    ));
  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  };
  return { load, current: () => loaded, subscribe };
};

const chatWidget = onDemand(async () => (await import("@/components/ChatWidget")).default);

/**
 * Fetches the chat widget's chunk and answers whether it arrived. Most
 * visitors never open the chat, so it is not in the main chunk: the layout
 * asks for it once the page is idle or anything asks Vex to open, and the
 * launcher as soon as a visitor reaches for it.
 */
export const preloadChatWidget = chatWidget.load;

/**
 * The widget once its chunk has arrived, from whichever request fetched it,
 * else null. Null on the server and while the page is being hydrated, as
 * the build rendered: the widget draws nothing while the chat is closed.
 */
export const useChatWidget = (): typeof ChatWidget | null =>
  useSyncExternalStore(chatWidget.subscribe, chatWidget.current, () => null);

// The browser may hold an idle task back this long before running it anyway.
const IDLE_TIMEOUT_MS = 2000;
// Safari has no requestIdleCallback; it waits this long after the load event.
const IDLE_FALLBACK_MS = 1000;

/**
 * Runs `task` once the page has loaded and the browser is idle, so it never
 * competes with what the page itself needs; answers a function that cancels it.
 */
export const whenIdle = (task: () => void) => {
  let cancel = () => window.removeEventListener("load", schedule);
  function schedule() {
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(task, { timeout: IDLE_TIMEOUT_MS });
      cancel = () => window.cancelIdleCallback(id);
    } else {
      const id = window.setTimeout(task, IDLE_FALLBACK_MS);
      cancel = () => window.clearTimeout(id);
    }
  }
  if (document.readyState === "complete") schedule();
  else window.addEventListener("load", schedule, { once: true });
  return () => cancel();
};
