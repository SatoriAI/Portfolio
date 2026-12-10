/**
 * Runs `start` once `ready` has settled, whether or not it succeeded, as long
 * as `needed` arrived. The page is taken over even when preparing it failed
 * (a chunk or a piece's text that would not load, a deploy between the HTML
 * and its chunks): React then renders what it cannot match afresh, which
 * beats a page that never responds. Without `needed`, the page's copy, which
 * every component reads, React could draw nothing and would throw the built
 * page away; it is left as the build drew it, readable if not interactive.
 */
export const startAfter = async (
  needed: Promise<unknown>,
  ready: Promise<unknown>,
  start: () => void,
) => {
  const prepared = ready.catch((error: unknown) =>
    console.error("Preparing the page failed:", error),
  );
  try {
    await needed;
  } catch (error) {
    console.error("The copy did not load; the page stays as the build drew it:", error);
    return;
  }
  await prepared;
  start();
};
