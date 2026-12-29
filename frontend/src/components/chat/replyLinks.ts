import { createContext, type MouseEvent } from "react";

/**
 * What the chat does for the links in a reply. The chat provides it; the
 * links are in the Markdown renderer, whose element overrides take no props
 * of the chat's.
 */
export interface ReplyLinks {
  /** A link moves the page, which the chat covers; it may prevent the click. */
  leave: (event: MouseEvent) => void;
  /** A link leads to a place in the conversation itself, such as a footnote. */
  goTo: (element: Element) => void;
}

export const ReplyLinksContext = createContext<ReplyLinks>({
  leave: () => undefined,
  goTo: () => undefined,
});
