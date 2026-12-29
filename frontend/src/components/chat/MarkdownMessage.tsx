import { type ComponentPropsWithoutRef, type MouseEvent, useContext } from "react";
import ReactMarkdown from "react-markdown";
import { Link } from "react-router-dom";
import remarkGfm from "remark-gfm";

import { ReplyLinksContext } from "@/components/chat/replyLinks";
import { useMediaQuery } from "@/hooks/use-media-query";
import { internalPath } from "@/lib/internalLink";
import { MEDIA } from "@/lib/media";
import { holdBackUnderline, normalizeMarkdown } from "@/lib/streamMarkdown";

type MarkdownMessageProps = {
  text: string;
  /** The reply is still arriving: a trailing line that could be unfinished is held back. */
  streaming?: boolean;
};

/**
 * The footnote (or its reference) an anchor names in its own reply, as every
 * reply numbers from one. The renderer writes the id as it writes the anchor,
 * any "ź" in the label percent-encoded in both, so it is not decoded.
 */
const noteIn = (reply: Element | null, anchor: string) =>
  Array.from(reply?.querySelectorAll("[id]") ?? []).find(({ id }) => id === anchor.slice(1));

/**
 * A link to the site itself moves the page behind the chat. Beside the page
 * the chat stays open; on a phone it covers the page, so it closes to show
 * where the link led, and the page takes over the chat's history entry (see
 * useBackToClose).
 */
const SiteLink = ({ to, ...props }: ComponentPropsWithoutRef<"a"> & { to: string }) => {
  const { leave, goTo } = useContext(ReplyLinksContext);
  const coversPage = !useMediaQuery(MEDIA.sm);
  const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
    // A bare "#" leads nowhere.
    if (to === "#") return event.preventDefault();
    // A footnote's number, or its way back: within the reply, at any width.
    const note = to.startsWith("#") ? noteIn(event.currentTarget.closest(".prose"), to) : null;
    if (note) {
      event.preventDefault();
      goTo(note);
      return;
    }
    // A click that opens a new tab leaves this page as it is.
    if (coversPage && !event.metaKey && !event.ctrlKey && !event.shiftKey) leave(event);
  };
  return <Link {...props} to={to} replace={coversPage || undefined} onClick={onClick} />;
};

// Made once: react-markdown uses each override as an element type, so a new
// function every render would remount every link on every streamed chunk.
// A link that leaves the site opens in a new tab.
const components = {
  a: ({ node: _node, href, ...props }: ComponentPropsWithoutRef<"a"> & { node?: unknown }) => {
    const path = internalPath(href, window.location.origin);
    return path ? (
      <SiteLink {...props} to={path} />
    ) : (
      <a {...props} href={href} target="_blank" rel="noopener noreferrer" />
    );
  },
  // A table too wide for the bubble scrolls within it, its words kept whole.
  table: ({ node: _node, ...props }: ComponentPropsWithoutRef<"table"> & { node?: unknown }) => (
    <div className="overflow-x-auto [overflow-wrap:normal]">
      <table {...props} />
    </div>
  ),
};

/**
 * The Markdown renderer for assistant messages. Loaded lazily by the chat:
 * react-markdown and its remark pipeline are the heaviest part of the widget
 * and are only needed once an answer arrives.
 */
const MarkdownMessage = ({ text, streaming = false }: MarkdownMessageProps) => (
  <ReactMarkdown
    remarkPlugins={[remarkGfm]}
    className="text-sm leading-relaxed [&>*:first-child]:mt-0 [&>*:last-child]:mb-0"
    components={components}
  >
    {normalizeMarkdown(streaming ? holdBackUnderline(text) : text)}
  </ReactMarkdown>
);

export default MarkdownMessage;
