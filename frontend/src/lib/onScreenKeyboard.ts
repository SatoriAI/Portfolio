/** Shorter than any on-screen keyboard, taller than the bar an iPad shows with a hardware one. */
const KEYBOARD_MIN_PX = 150;

/**
 * Whether an on-screen keyboard covers part of the page: it shortens the
 * visual viewport and not the window. A zoomed page shortens it too, which
 * the scale takes back out.
 */
export const isOnScreenKeyboardUp = () => {
  const visual = window.visualViewport;
  return !!visual && window.innerHeight - visual.height * visual.scale > KEYBOARD_MIN_PX;
};
