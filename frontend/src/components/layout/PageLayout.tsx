import { Suspense, useEffect, useRef } from "react";
import { Outlet } from "react-router-dom";

import { preloadChatWidget, useChatWidget, whenIdle } from "@/components/chat/loadChatWidget";
import ChatLauncher from "@/components/ChatLauncher";
import SiteFooter from "@/components/layout/SiteFooter";
import SiteHeader from "@/components/layout/SiteHeader";
import { useSettings } from "@/contexts/SettingsContext";
import { useVex } from "@/contexts/VexContext";
import { useInView } from "@/hooks/use-in-view";
import { LauncherAsideProvider, useLauncherAsideTarget } from "@/hooks/use-launcher-aside";
import { usePageMeta } from "@/hooks/use-page-meta";
import { translations } from "@/utils/translations";

/**
 * Header, main content offset below the fixed header, footer, and Vex. The
 * chat used to exist on the home page only; a visitor reading a role on the
 * Experience page had nobody to ask about it. It now travels with the layout.
 *
 * The layout is the route around every page, so the header, the footer and
 * the chat stay mounted from page to page (a conversation survives a
 * click), and a page that is still loading fills only the main area.
 */
const PageLayout = () => {
  const { language } = useSettings();
  const t = translations[language];
  const { isOpen, pendingQuestion, askVex, closeVex, consumeQuestion } = useVex();
  // The head follows the page shown, whichever page it is (see usePageMeta).
  usePageMeta();

  // The widget is a chunk of its own (see loadChatWidget), mounted once it
  // has arrived. Asked to open before then, the chat opens when it does, with
  // the question still pending; meanwhile the launcher shows it is busy. If the
  // chunk cannot be fetched the chat closes again, so the launcher is there to
  // try once more.
  const ChatWidget = useChatWidget();
  useEffect(() => whenIdle(() => void preloadChatWidget()), []);
  useEffect(() => {
    if (!isOpen) return;
    void preloadChatWidget().then((loaded) => {
      if (!loaded) closeVex();
    });
  }, [isOpen, closeVex]);
  const isChatShown = isOpen && ChatWidget !== null;

  // The launcher unmounts while the chat is shown, so Radix cannot return
  // focus to it; do that here once it is back.
  const launcherRef = useRef<HTMLButtonElement>(null);
  const wasChatShownRef = useRef(false);
  useEffect(() => {
    if (wasChatShownRef.current && !isChatShown) launcherRef.current?.focus();
    wasChatShownRef.current = isChatShown;
  }, [isChatShown]);

  // Over a piece of reading the launcher would cover the ends of lines; the
  // page's own closing offers Vex once the text is past.
  // Only the strip at the foot of the screen, where the launcher sits:
  // once the text's last line has risen above it, the launcher is back.
  // A page names that text through useLauncherAside.
  const launcherClearOf = useLauncherAsideTarget();
  const launcherAside = useInView(launcherClearOf.target, { rootMargin: "-88% 0px 0px 0px" });

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      {/* The first stop for the keyboard: straight past the header's links. */}
      <a
        href="#content"
        className="sr-only z-50 rounded-lg bg-primary px-4 py-3 text-sm text-primary-foreground focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        {t.nav.skipToContent}
      </a>
      <SiteHeader />
      <main id="content" tabIndex={-1} className="flex flex-1 flex-col pt-16 outline-none md:pt-20">
        <LauncherAsideProvider value={launcherClearOf.register}>
          <Suspense fallback={<div className="flex-1" />}>
            <Outlet />
          </Suspense>
        </LauncherAsideProvider>
      </main>
      {/* The footer keeps clear of the floating launcher. */}
      <SiteFooter className="pb-24 sm:pb-8" />

      {ChatWidget && (
        <ChatWidget
          isOpen={isOpen}
          onClose={closeVex}
          initialQuestion={pendingQuestion}
          onInitialQuestionSent={consumeQuestion}
        />
      )}
      {!isChatShown && (
        <ChatLauncher
          ref={launcherRef}
          label={t.common.chatWithVex}
          onClick={() => askVex()}
          busy={isOpen}
          aside={launcherAside}
        />
      )}
    </div>
  );
};

export default PageLayout;
