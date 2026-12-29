import { createContext, type MouseEvent } from "react";

/**
 * What the chat does when a link in a reply moves the page and the chat
 * covers it; it may prevent the click. The chat provides it; the links are in
 * the Markdown renderer, whose element overrides take no props of the chat's.
 */
export const FollowLinkContext = createContext<(event: MouseEvent) => void>(() => undefined);
