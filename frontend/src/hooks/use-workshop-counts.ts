import { useEffect, useRef, useState } from "react";

import { endpoints } from "@/config/endpoints";
import { ApiError, apiFetch } from "@/lib/apiClient";
import type { WorkshopArticle } from "@/lib/workshop";
import { type CountDeps, type PieceWatch, watchPiece } from "@/lib/workshopCounts";

const send: CountDeps["send"] = async (kind, { slug, language }) => {
  try {
    await apiFetch(endpoints.workshop[kind], { method: "POST", body: { slug, language } });
  } catch (error) {
    // A refusal (an unknown piece) would only be refused again: only a
    // failure on the way or on the server is worth another try.
    if (error instanceof ApiError && error.status < 500) return;
    throw error;
  }
};

const sessionStore = () => {
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
};

/**
 * Reports a workshop piece's visit and read to the backend (see
 * lib/workshopCounts.ts). Give the returned ref to an element at the end of
 * the text, mounted only once the text is there. Never on the local dev
 * server or for a draft, so writing a piece does not count as reading it.
 */
export function useWorkshopCounts(
  article: Pick<WorkshopArticle, "slug" | "language" | "minutes" | "draft"> | undefined,
) {
  const [end, setEnd] = useState<HTMLElement | null>(null);
  const watch = useRef<PieceWatch | null>(null);
  const counted = article && !import.meta.env.DEV && !article.draft ? article : undefined;
  const slug = counted?.slug;
  const language = counted?.language;
  const minutes = counted?.minutes;

  useEffect(() => {
    if (slug === undefined || language === undefined || minutes === undefined) return;
    const isVisible = () => document.visibilityState === "visible";
    const current = watchPiece(
      { slug, language, minutes },
      { storage: sessionStore(), send, isVisible },
    );
    watch.current = current;
    const onVisibility = () => current.visibilityChanged();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      current.stop();
      watch.current = null;
    };
  }, [slug, language, minutes]);

  useEffect(() => {
    if (!end || slug === undefined) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) watch.current?.reachedEnd();
    });
    observer.observe(end);
    return () => observer.disconnect();
  }, [end, slug, language]);

  return setEnd;
}
