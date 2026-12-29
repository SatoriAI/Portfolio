/** A scroller's position, as the DOM names it. */
export interface ScrollPosition {
  scrollTop: number;
  scrollHeight: number;
  clientHeight: number;
}

/** How close to the end, in pixels, still counts as being at it. */
const AT_END_PX = 32;

/**
 * Whether a chat goes on following its newest text after a scroll, as a pure
 * rule (ChatWidget runs it). Only moving up lets go: the chat's own scrolls
 * go down, and may be far from the end while a reply grows under them.
 * Reaching the end takes it up again.
 */
export const followsAfterScroll = (
  following: boolean,
  previousTop: number,
  { scrollTop, scrollHeight, clientHeight }: ScrollPosition,
): boolean => {
  if (scrollHeight - clientHeight - scrollTop <= AT_END_PX) return true;
  return scrollTop < previousTop ? false : following;
};
