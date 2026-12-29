/** A scroller's position, as the DOM names it. */
export interface ScrollPosition {
  scrollTop: number;
  scrollHeight: number;
  clientHeight: number;
}

/** How close to the end, in pixels, a scroll down counts as reaching it. */
const NEAR_END_PX = 32;

/** The end itself, give or take a fraction of a pixel. */
const AT_END_PX = 1;

const end = ({ scrollHeight, clientHeight }: ScrollPosition) => scrollHeight - clientHeight;

/**
 * Whether a chat goes on following its newest text after a scroll, as a pure
 * rule (ChatWidget runs it). Only the reader moving up lets go, however
 * little: the chat's own scrolls go down, and may be far from the end while a
 * reply grows under them. A scroller that was resized, or whose content got
 * shorter, is moved by the browser, so that says nothing of the reader.
 * Reaching the end takes it up again.
 */
export const followsAfterScroll = (
  following: boolean,
  previous: ScrollPosition,
  current: ScrollPosition,
): boolean => {
  const left = end(current) - current.scrollTop;
  if (left <= AT_END_PX) return true;
  if (current.clientHeight !== previous.clientHeight || end(current) < end(previous))
    return following;
  if (current.scrollTop < previous.scrollTop) return false;
  return following || (current.scrollTop > previous.scrollTop && left <= NEAR_END_PX);
};
