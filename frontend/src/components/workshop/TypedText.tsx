import { type ReactNode, useEffect, useRef, useState } from "react";

import KeepWithLastWord from "@/components/workshop/KeepWithLastWord";
import { useOnceInView, useOnScreenAtMount } from "@/hooks/use-in-view";
import { usePrefersReducedMotion } from "@/hooks/use-media-query";
import { splitLastWord } from "@/lib/text";

/** One letter's time, shortened for a long title so no title types for longer than the cap. */
const LETTER_MS = 40;
const MAX_MS = 1200;

/**
 * A run of the line with its first `typed` letters shown and the rest kept in
 * place, transparent; the cursor stands at the boundary while it falls in
 * this run.
 */
const Typed = ({ text, typed }: { text: string; typed: number }) => {
  const at = Math.max(0, Math.min(typed, text.length));
  const cursorHere = typed >= 0 && typed < text.length;
  return (
    <>
      {text.slice(0, at)}
      {cursorHere && <Cursor />}
      <span className="text-transparent">{text.slice(at)}</span>
    </>
  );
};

/**
 * The iris cursor, drawn from an empty inline: it has no width and offers no
 * break, so the line wraps exactly as it will once the cursor is gone.
 */
const Cursor = () => (
  <span className="relative">
    <span className="absolute left-0.5 top-1/2 h-[0.9em] w-0.5 -translate-y-1/2 bg-iris" />
  </span>
);

/**
 * A line that types itself out, letter by letter, the first time it is well
 * in view, with an iris cursor that goes when it is done. It plays once and
 * never loops. The line is laid out once, whole, from the start: the letters
 * not yet typed are there but transparent, so it has its final line breaks
 * from the first frame and nothing in it or below it moves as it types. The
 * cursor takes no room in the line, so it cannot move a break either. A
 * second, typed copy laid over the first would wrap on its own (in a box as
 * wide as an inline's fragments, not the heading) and could take a line more
 * than the finished title. Assistive technology reads the whole text, once.
 *
 * As Reveal does, it is written whole until it is measured: a page rendered
 * at build time is read as it is, by a crawler, before the script runs, or
 * without it. The browser blanks the line before its first paint only when
 * it is below the fold, to type when it comes into view; a line already on
 * screen, or under reduced motion, simply stays whole. Once whole it stays
 * so, whatever the motion setting does after.
 *
 * Whatever comes after the line (an arrow) is kept with its last word, so it
 * never wraps onto a line of its own, while typing or after. While the line
 * types it holds its place unseen, then fades in, so it never points at a
 * line not yet written.
 */
const TypedText = ({ text, after }: { text: string; after?: ReactNode }) => {
  const prefersReducedMotion = usePrefersReducedMotion();
  const line = useRef<HTMLSpanElement>(null);
  const onScreenAtMount = useOnScreenAtMount(line);
  const [typed, setTyped] = useState(0);
  const [started, setStarted] = useState(false);
  // Reduced motion, once met, keeps the line whole even if it is turned off.
  const [stayWhole, setStayWhole] = useState(false);
  useEffect(() => {
    if (prefersReducedMotion) setStayWhole(true);
  }, [prefersReducedMotion]);

  // Only a line first measured below the fold types; until measured it is whole.
  const types = onScreenAtMount === false && !prefersReducedMotion && !stayWhole;
  const done = !types || typed >= text.length;

  useOnceInView(line, () => setStarted(true), { threshold: 0.6, enabled: types });

  useEffect(() => {
    if (!started || done) return;
    const step = Math.min(LETTER_MS, MAX_MS / text.length);
    const tick = window.setInterval(() => setTyped((count) => count + 1), step);
    return () => window.clearInterval(tick);
  }, [started, done, text.length]);

  if (done)
    return (
      <span ref={line}>
        <KeepWithLastWord text={text}>
          {/* Faded in only after typing; a line that was never typed has its arrow from the start. */}
          {types ? <span className="duration-300 animate-in fade-in-0">{after}</span> : after}
        </KeepWithLastWord>
      </span>
    );
  const [head, last] = splitLastWord(text);
  return (
    <span ref={line}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        <Typed text={head} typed={typed} />
        <span className="whitespace-nowrap">
          <Typed text={last} typed={typed - head.length} />
          <span className="invisible">{after}</span>
        </span>
      </span>
    </span>
  );
};

export default TypedText;
