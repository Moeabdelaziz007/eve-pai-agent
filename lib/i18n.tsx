"use client";

import { GlobeIcon } from "lucide-react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";

export type PaiLocale = "en" | "ar";

const STORAGE_KEY = "pai-agent:locale";

export type PaiMessages = {
  readonly brandName: string;
  readonly badge: string;
  readonly heroSubtitle: string;
  readonly placeholder: string;
  readonly send: string;
  readonly sending: string;
  readonly stop: string;
  readonly stopping: string;
  readonly keyboardHint: string;
  readonly ready: string;
  readonly thinking: string;
  readonly newChat: string;
  readonly recentChats: string;
  readonly privateHistoryNote: string;
  readonly openAuraOs: string;
  readonly deleteChat: string;
  readonly loadMore: string;
  readonly loadingMore: string;
  readonly copy: string;
  readonly copied: string;
  readonly copyLink: string;
  readonly pioneerName: string;
  readonly noLoginStorage: string;
  readonly localDev: string;
  readonly browserStorage: string;
  readonly respondingReason: string;
  readonly requestFailed: string;
  readonly footerAxiomId: string;
  readonly footerAiCamera: string;
  readonly footerPaiMcp: string;
  readonly footerPiVerify: string;
  readonly openSidebar: string;
  readonly closeSidebar: string;
  readonly switchLanguageLabel: string;
  readonly starterPrompts: readonly {
    readonly label: string;
    readonly prompt: string;
  }[];
};

export const PAI_MESSAGES: Record<PaiLocale, PaiMessages> = {
  en: {
    brandName: "PAI Agent",
    badge: "pai.axiomid.app · Free · No login",
    heroSubtitle:
      "Your sovereign AI assistant for PAI Universe, AxiomID, and Pi Network. Ask anything in Arabic, English, Chinese, or Hindi.",
    placeholder: "Message PAI Agent...",
    send: "Send",
    sending: "Sending",
    stop: "Stop",
    stopping: "Stopping",
    keyboardHint: "Enter ↵ to send · Shift+Enter for new line",
    ready: "Ready",
    thinking: "Thinking...",
    newChat: "New chat",
    recentChats: "Recent chats",
    privateHistoryNote: "Your conversations stay private in this browser.",
    openAuraOs: "Open AuraOS",
    deleteChat: "Delete",
    loadMore: "Load more",
    loadingMore: "Loading more...",
    copy: "Copy",
    copied: "Copied",
    copyLink: "Copy link",
    pioneerName: "Pioneer",
    noLoginStorage: "No login · Browser storage",
    localDev: "Local development",
    browserStorage: "Browser storage",
    respondingReason: "PAI Agent is responding.",
    requestFailed: "Request failed",
    footerAxiomId: "AxiomID",
    footerAiCamera: "AI Camera",
    footerPaiMcp: "PAI MCP",
    footerPiVerify: "PiVerify",
    openSidebar: "Open sidebar",
    closeSidebar: "Close sidebar",
    switchLanguageLabel: "عربي",
    starterPrompts: [
      {
        label: "What can AxiomID & AuraOS do?",
        prompt: "Explain what AxiomID and AuraOS can do for Pi Pioneers and AI agents.",
      },
      {
        label: "اشرح لي منظومة PAI Universe",
        prompt: "اشرح لي منظومة PAI Universe ووكيل PAI باختصار وبالعربية.",
      },
      {
        label: "How does PiVerify KYA work?",
        prompt: "How does PiVerify KYA verification and did:axiom:pi identity work?",
      },
      {
        label: "Explore AI Camera, Trading & Agency",
        prompt: "Tell me how to use AI Camera (camera.axiomid.app), AI Trading, and AI Agency in AuraOS.",
      },
    ],
  },
  ar: {
    brandName: "وكيل PAI",
    badge: "pai.axiomid.app · مجاني · بدون تسجيل",
    heroSubtitle:
      "وكيلك الذكي السيادي لمنظومة PAI Universe وAxiomID وشبكة Pi. اسأل بالعربية أو الإنجليزية أو أي لغة أخرى.",
    placeholder: "اكتب رسالتك إلى وكيل PAI...",
    send: "إرسال",
    sending: "جارٍ الإرسال",
    stop: "إيقاف",
    stopping: "جارٍ الإيقاف",
    keyboardHint: "Enter ↵ للإرسال · Shift+Enter لسطر جديد",
    ready: "جاهز",
    thinking: "يفكّر...",
    newChat: "محادثة جديدة",
    recentChats: "المحادثات الأخيرة",
    privateHistoryNote: "تُحفظ محادثاتك بخصوصية داخل هذا المتصفح فقط.",
    openAuraOs: "فتح AuraOS",
    deleteChat: "حذف",
    loadMore: "عرض المزيد",
    loadingMore: "جارٍ التحميل...",
    copy: "نسخ",
    copied: "تم النسخ",
    copyLink: "نسخ الرابط",
    pioneerName: "رائد Pi",
    noLoginStorage: "بدون تسجيل · تخزين محلي",
    localDev: "تطوير محلي",
    browserStorage: "تخزين المتصفح",
    respondingReason: "وكيل PAI يقوم بالرد الآن.",
    requestFailed: "تعذّر إتمام الطلب",
    footerAxiomId: "AxiomID",
    footerAiCamera: "كاميرا AI",
    footerPaiMcp: "بوابة PAI MCP",
    footerPiVerify: "توثيق PiVerify",
    openSidebar: "فتح القائمة",
    closeSidebar: "إغلاق القائمة",
    switchLanguageLabel: "EN",
    starterPrompts: [
      {
        label: "اشرح لي منظومة PAI Universe ووكيل PAI",
        prompt: "اشرح لي منظومة PAI Universe ووكيل PAI باختصار وبأسلوب واضح.",
      },
      {
        label: "كيف يعمل توثيق PiVerify وهوية did:axiom:pi؟",
        prompt: "كيف يعمل توثيق PiVerify وهوية did:axiom:pi لرواد شبكة Pi والوكلاء؟",
      },
      {
        label: "كيف أستخدم كاميرا AI وAuraOS؟",
        prompt: "كيف أستخدم كاميرا الذكاء الاصطناعي camera.axiomid.app وتطبيقات التداول والوكالة في AuraOS؟",
      },
      {
        label: "كيف أربط وكيل PAI مع PAI MCP؟",
        prompt: "كيف أربط وكيل PAI مع بوابة mcp.axiomid.app وخادم Pi Developers MCP؟",
      },
    ],
  },
};

type LanguageContextValue = {
  readonly dir: "ltr" | "rtl";
  readonly locale: PaiLocale;
  readonly messages: PaiMessages;
  readonly setLocale: (next: PaiLocale) => void;
  readonly toggleLocale: () => void;
};

const LanguageContext = createContext<LanguageContextValue>({
  dir: "ltr",
  locale: "en",
  messages: PAI_MESSAGES.en,
  setLocale: () => {},
  toggleLocale: () => {},
});

function detectInitialLocale(): PaiLocale {
  if (typeof window === "undefined") {
    return "en";
  }

  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === "ar" || saved === "en") {
      return saved;
    }
    const queryLang = new URLSearchParams(window.location.search).get("lang");
    if (queryLang === "ar" || queryLang === "en") {
      return queryLang;
    }
    if (navigator.language?.toLowerCase().startsWith("ar")) {
      return "ar";
    }
  } catch {
    // Ignore storage access restrictions
  }

  return "en";
}

export function LanguageProvider({ children }: { readonly children: ReactNode }) {
  const [locale, setLocaleState] = useState<PaiLocale>("en");

  useEffect(() => {
    const detected = detectInitialLocale();
    setLocaleState(detected);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.lang = locale;
    root.dir = locale === "ar" ? "rtl" : "ltr";
  }, [locale]);

  const setLocale = useCallback((next: PaiLocale) => {
    setLocaleState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage write errors
    }
  }, []);

  const toggleLocale = useCallback(() => {
    setLocaleState((current) => {
      const next: PaiLocale = current === "ar" ? "en" : "ar";
      try {
        window.localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // Ignore storage write errors
      }
      return next;
    });
  }, []);

  const value = useMemo<LanguageContextValue>(
    () => ({
      dir: locale === "ar" ? "rtl" : "ltr",
      locale,
      messages: PAI_MESSAGES[locale],
      setLocale,
      toggleLocale,
    }),
    [locale, setLocale, toggleLocale],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useI18n() {
  return useContext(LanguageContext);
}

export function LanguageToggle({ className }: { readonly className?: string }) {
  const { locale, messages, toggleLocale } = useI18n();

  return (
    <button
      aria-label={locale === "ar" ? "Switch language to English" : "التبديل إلى اللغة العربية"}
      className={cn(
        "inline-flex h-8 items-center gap-1.5 rounded-lg border border-border/80 bg-card/85 px-2.5 text-xs font-semibold text-foreground shadow-xs backdrop-blur transition-colors hover:border-sky-500/45 hover:bg-muted/70",
        className,
      )}
      data-pai-lang-toggle
      onClick={toggleLocale}
      type="button"
    >
      <GlobeIcon className="size-3.5 text-sky-500" />
      <span>{messages.switchLanguageLabel}</span>
    </button>
  );
}
