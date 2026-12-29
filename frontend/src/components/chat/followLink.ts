import { createContext } from "react";

/**
 * What the chat does when a link in a reply moves the page and the chat
 * covers it. The chat provides it; the links are in the Markdown renderer,
 * whose element overrides take no props of the chat's.
 */
export const FollowLinkContext = createContext<() => void>(() => undefined);
