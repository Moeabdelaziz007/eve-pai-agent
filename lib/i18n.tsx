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
  readonly workspaceSub: string;
  readonly badge: string;
  readonly heroTitle: string;
  readonly heroSubtitle: string;
  readonly statusStripBadge: string;
  readonly statusStripNote: string;
  readonly summaryCloudLabel: string;
  readonly summaryCloudValue: string;
  readonly summaryVoiceLabel: string;
  readonly summaryVoiceValue: string;
  readonly summaryStorageLabel: string;
  readonly summaryStorageValue: string;
  readonly placeholder: string;
  readonly placeholderImage: string;
  readonly placeholderAudio: string;
  readonly placeholderVideo: string;
  readonly send: string;
  readonly sending: string;
  readonly stop: string;
  readonly stopping: string;
  readonly keyboardHint: string;
  readonly ready: string;
  readonly thinking: string;
  readonly newChat: string;
  readonly searchChats: string;
  readonly noSearchResults: string;
  readonly recentChats: string;
  readonly privateHistoryNote: string;
  readonly clearAllChats: string;
  readonly clearAllConfirm: string;
  readonly openAuraOs: string;
  readonly deleteChat: string;
  readonly loadMore: string;
  readonly loadingMore: string;
  readonly copy: string;
  readonly copied: string;
  readonly copyLink: string;
  readonly readAloud: string;
  readonly stopReading: string;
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
  readonly toggleThemeLight: string;
  readonly toggleThemeDark: string;
  // Model Picker
  readonly modelMenuTitle: string;
  readonly modelMenuSub: string;
  readonly liveBadge: string;
  readonly soonBadge: string;
  readonly routeLiveCloud: string;
  readonly routeLocalGpu: string;
  readonly routeMediaGen: string;
  readonly modelAutoName: string;
  readonly modelAutoDesc: string;
  readonly modelGeminiName: string;
  readonly modelGeminiDesc: string;
  readonly modelWebLlmName: string;
  readonly modelWebLlmDesc: string;
  readonly modelImageGenName: string;
  readonly modelImageGenDesc: string;
  readonly modelVideoGenName: string;
  readonly modelVideoGenDesc: string;
  readonly engineActiveLabel: string;
  // Task switcher & contextual chips
  readonly taskText: string;
  readonly taskImage: string;
  readonly taskAudio: string;
  readonly taskVideo: string;
  readonly depthFast: string;
  readonly depthBalanced: string;
  readonly depthDeep: string;
  readonly styleRealistic: string;
  readonly styleCartoon: string;
  readonly styleDesign: string;
  readonly toneProfessional: string;
  readonly toneFriendly: string;
  readonly toneCalm: string;
  readonly motionStatic: string;
  readonly motionMedium: string;
  readonly motionDynamic: string;
  readonly imageModeHint: string;
  readonly videoModeHint: string;
  readonly openCameraStudio: string;
  // Media tools
  readonly btnUpload: string;
  readonly btnVoice: string;
  readonly btnCamera: string;
  readonly btnVideo: string;
  readonly btnLiveVoice: string;
  readonly dropHere: string;
  readonly removeAttachment: string;
  readonly attachmentLimitHint: string;
  // Inline dictation bar
  readonly voiceListening: string;
  readonly voiceLiveMode: string;
  readonly voiceCancel: string;
  readonly voiceInsert: string;
  readonly voiceNotSupported: string;
  readonly voiceDenied: string;
  // Live Voice modal
  readonly voiceModalTitle: string;
  readonly voiceStateReady: string;
  readonly voiceStateListening: string;
  readonly voiceStateSpeaking: string;
  readonly voiceTranscriptPlaceholder: string;
  readonly voiceAutoSpeak: string;
  readonly voiceStartListening: string;
  readonly voiceStopListening: string;
  readonly voiceSendToChat: string;
  readonly voiceClose: string;
  // Camera modal
  readonly cameraTitle: string;
  readonly cameraStarting: string;
  readonly cameraDeniedTitle: string;
  readonly cameraDeniedDesc: string;
  readonly cameraCapture: string;
  readonly cameraFlip: string;
  readonly cameraUploadFallback: string;
  readonly cameraClose: string;
  readonly starterPrompts: readonly {
    readonly category: string;
    readonly label: string;
    readonly prompt: string;
  }[];
};

export const PAI_MESSAGES: Record<PaiLocale, PaiMessages> = {
  en: {
    brandName: "PAI Agent",
    workspaceSub: "Your AI workspace",
    badge: "pai.axiomid.app · Free · No login",
    heroTitle: "PAI — Your Sovereign AI Workspace",
    heroSubtitle:
      "One clean interface for live AI chat, image vision, Arabic/English voice dictation, camera capture, and PAI Universe tools.",
    statusStripBadge: "Live Status",
    statusStripNote:
      "Live now: Gemini 2.5 Flash chat, image vision attachments, browser voice dictation, TTS & camera capture. Local WebLLM and server-side image/video generation are planned.",
    summaryCloudLabel: "Active Engine",
    summaryCloudValue: "Gemini 2.5 Flash",
    summaryVoiceLabel: "Voice & Vision",
    summaryVoiceValue: "Live in Browser",
    summaryStorageLabel: "Privacy",
    summaryStorageValue: "No Login · Local",
    placeholder: "Message PAI Agent... or paste an image (Ctrl+V)",
    placeholderImage: "Attach an image to analyze, or describe the prompt/style you want...",
    placeholderAudio: "Speak with the mic below, or type text for audio/voice scripts...",
    placeholderVideo: "Describe the scene/storyboard you want, or attach a reference clip...",
    send: "Send",
    sending: "Sending",
    stop: "Stop",
    stopping: "Stopping",
    keyboardHint: "Enter ↵ to send · Shift+Enter for new line",
    ready: "Ready",
    thinking: "Thinking...",
    newChat: "New chat",
    searchChats: "Search chats...",
    noSearchResults: "No matching chats found.",
    recentChats: "Saved chats",
    privateHistoryNote: "Your conversations stay private in this browser.",
    clearAllChats: "Clear local history",
    clearAllConfirm: "Clear all locally saved conversations in this browser?",
    openAuraOs: "Open AuraOS",
    deleteChat: "Delete",
    loadMore: "Load more",
    loadingMore: "Loading more...",
    copy: "Copy",
    copied: "Copied",
    copyLink: "Copy link",
    readAloud: "Read aloud",
    stopReading: "Stop",
    pioneerName: "Anonymous · Pioneer",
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
    toggleThemeLight: "Switch to light mode",
    toggleThemeDark: "Switch to dark mode",
    modelMenuTitle: "AI Model & Execution Route",
    modelMenuSub: "Clearly shows what executes live on the cloud vs planned engines.",
    liveBadge: "Live",
    soonBadge: "Soon",
    routeLiveCloud: "Live Cloud",
    routeLocalGpu: "Local GPU · Soon",
    routeMediaGen: "Planned",
    modelAutoName: "Auto",
    modelAutoDesc: "Routes live chat & vision to Gemini 2.5 Flash; local WebLLM fallback is planned.",
    modelGeminiName: "Gemini 2.5 Flash",
    modelGeminiDesc: "Active streaming model for Arabic/English chat, code, and image analysis.",
    modelWebLlmName: "WebLLM (Local GPU)",
    modelWebLlmDesc: "On-device private inference in WebGPU browsers — planned, not active yet.",
    modelImageGenName: "Nano Banana Image Gen",
    modelImageGenDesc: "Server-side image generation pipeline — planned. Use AI Camera studio today.",
    modelVideoGenName: "Video Generation",
    modelVideoGenDesc: "Server-side video generation pipeline — planned. Storyboard mode is live.",
    engineActiveLabel: "Gemini 2.5 Flash · Live Cloud",
    taskText: "Text",
    taskImage: "Image",
    taskAudio: "Audio",
    taskVideo: "Video",
    depthFast: "Fast",
    depthBalanced: "Balanced",
    depthDeep: "Deep",
    styleRealistic: "Realistic",
    styleCartoon: "Illustration",
    styleDesign: "Design",
    toneProfessional: "Professional",
    toneFriendly: "Friendly",
    toneCalm: "Calm",
    motionStatic: "Static",
    motionMedium: "Smooth",
    motionDynamic: "Dynamic",
    imageModeHint: "Attach a photo for live Gemini vision, or write a prompt to refine.",
    videoModeHint: "Server video gen is planned — Gemini crafts live scripts & storyboards.",
    openCameraStudio: "AI Camera",
    btnUpload: "Attach",
    btnVoice: "Voice",
    btnCamera: "Camera",
    btnVideo: "Video",
    btnLiveVoice: "Live Voice",
    dropHere: "Drop images or media files here to attach directly to your chat",
    removeAttachment: "Remove attachment",
    attachmentLimitHint: "Up to 4 files (images up to 3 MB are sent directly to Gemini Vision).",
    voiceListening: "Listening...",
    voiceLiveMode: "Live Mode",
    voiceCancel: "Cancel",
    voiceInsert: "Insert",
    voiceNotSupported: "Voice dictation is not supported in this browser. Try Chrome, Edge, or Safari.",
    voiceDenied: "Microphone permission was denied. Please allow mic access in browser settings.",
    voiceModalTitle: "Live Voice Mode",
    voiceStateReady: "Ready to listen",
    voiceStateListening: "Listening...",
    voiceStateSpeaking: "Speaking...",
    voiceTranscriptPlaceholder: "Your spoken Arabic or English text appears here — edit before sending.",
    voiceAutoSpeak: "Auto-speak",
    voiceStartListening: "Start listening",
    voiceStopListening: "Pause",
    voiceSendToChat: "Send to chat",
    voiceClose: "Close",
    cameraTitle: "Quick Camera Capture",
    cameraStarting: "Opening camera...",
    cameraDeniedTitle: "Camera access unavailable",
    cameraDeniedDesc:
      "Allow camera permission in Safari, Chrome, or Pi Browser settings, or upload a photo from your device.",
    cameraCapture: "Capture & attach",
    cameraFlip: "Flip",
    cameraUploadFallback: "Upload photo",
    cameraClose: "Close",
    starterPrompts: [
      {
        category: "PAI Universe",
        label: "What can AxiomID & AuraOS do?",
        prompt: "Explain what AxiomID and AuraOS can do for Pi Pioneers and AI agents.",
      },
      {
        category: "العربية",
        label: "اشرح لي منظومة PAI Universe",
        prompt: "اشرح لي منظومة PAI Universe ووكيل PAI باختصار وبالعربية.",
      },
      {
        category: "Identity",
        label: "How does PiVerify KYA work?",
        prompt: "How does PiVerify KYA verification and did:axiom:pi identity work?",
      },
      {
        category: "Ecosystem",
        label: "Explore AI Camera, Trading & Agency",
        prompt:
          "Tell me how to use AI Camera (camera.axiomid.app), AI Trading (trade.axiomid.app), and AI Agency in AuraOS.",
      },
    ],
  },
  ar: {
    brandName: "وكيل PAI",
    workspaceSub: "مساحة عملك الذكية",
    badge: "pai.axiomid.app · مجاني · بدون تسجيل",
    heroTitle: "PAI — مساحة عملك الذكية السيادية",
    heroSubtitle:
      "واجهة واحدة موحّدة للدردشة الفورية وتحليل الصور والإملاء الصوتي بالعربية والإنجليزية والتقاط الكاميرا وأدوات منظومة PAI.",
    statusStripBadge: "الحالة الحية",
    statusStripNote:
      "يعمل الآن فعليًا: دردشة Gemini 2.5 Flash وتحليل الصور المرفقة والإملاء الصوتي والنطق الصوتي (TTS) والكاميرا. محرك WebLLM المحلي وتوليد الصور/الفيديو الخادمي قيد الربط لاحقًا.",
    summaryCloudLabel: "المحرك النشط",
    summaryCloudValue: "Gemini 2.5 Flash",
    summaryVoiceLabel: "الصوت والكاميرا",
    summaryVoiceValue: "يعمل في المتصفح",
    summaryStorageLabel: "الخصوصية",
    summaryStorageValue: "بدون تسجيل · محلي",
    placeholder: "اكتب رسالتك إلى وكيل PAI... أو الصق صورة مباشرة (Ctrl+V)",
    placeholderImage: "أرفق صورة لتحليلها مباشرة، أو اكتب الوصف المطلوب لصياغة Prompt احترافي...",
    placeholderAudio: "تحدث عبر الميكروفون بالأسفل، أو اكتب نصًا لتحريره صوتيًا...",
    placeholderVideo: "صف المشهد أو السيناريو (Storyboard) الذي تريده، أو أرفق ملفًا مرجعيًا...",
    send: "إرسال",
    sending: "جارٍ الإرسال",
    stop: "إيقاف",
    stopping: "جارٍ الإيقاف",
    keyboardHint: "Enter ↵ للإرسال · Shift+Enter لسطر جديد",
    ready: "جاهز",
    thinking: "يفكّر...",
    newChat: "محادثة جديدة",
    searchChats: "ابحث في المحادثات...",
    noSearchResults: "لا توجد محادثات مطابقة للبحث.",
    recentChats: "المحادثات المحفوظة",
    privateHistoryNote: "تُحفظ محادثاتك بخصوصية داخل هذا المتصفح فقط.",
    clearAllChats: "مسح السجل المحلي",
    clearAllConfirm: "هل تريد مسح جميع المحادثات المحفوظة محليًا في هذا المتصفح؟",
    openAuraOs: "فتح AuraOS",
    deleteChat: "حذف",
    loadMore: "عرض المزيد",
    loadingMore: "جارٍ التحميل...",
    copy: "نسخ",
    copied: "تم النسخ",
    copyLink: "نسخ الرابط",
    readAloud: "قراءة صوتية",
    stopReading: "إيقاف",
    pioneerName: "جلسة مجهولة · رائد Pi",
    noLoginStorage: "بدون تسجيل · حفظ محلي في المتصفح",
    localDev: "تطوير محلي",
    browserStorage: "تخزين المتصفح",
    respondingReason: "وكيل PAI يقوم بالرد الآن.",
    requestFailed: "تعذّر إتمام الطلب",
    footerAxiomId: "AxiomID",
    footerAiCamera: "كاميرا AI",
    footerPaiMcp: "بوابة PAI MCP",
    footerPiVerify: "توثيق PiVerify",
    openSidebar: "فتح الشريط الجانبي",
    closeSidebar: "إغلاق الشريط الجانبي",
    switchLanguageLabel: "English",
    toggleThemeLight: "التبديل إلى الوضع الفاتح",
    toggleThemeDark: "التبديل إلى الوضع الداكن",
    modelMenuTitle: "نموذج الذكاء ومسار التنفيذ",
    modelMenuSub: "يُظهر بوضوح ما يعمل فعليًا على السحابة مقارنة بالمحركات القادمة.",
    liveBadge: "مباشر",
    soonBadge: "قريبًا",
    routeLiveCloud: "سحابي مباشر",
    routeLocalGpu: "محلي · قريبًا",
    routeMediaGen: "مخطّط له",
    modelAutoName: "Auto",
    modelAutoDesc: "يوجه المحادثة وتحليل الصور مباشرة إلى Gemini 2.5 Flash؛ التوجيه المحلي قيد الإضافة.",
    modelGeminiName: "Gemini 2.5 Flash",
    modelGeminiDesc: "النموذج السحابي المباشر للمحادثة العربية والإنجليزية والبرمجة وتحليل الصور.",
    modelWebLlmName: "WebLLM (محلي على الجهاز)",
    modelWebLlmDesc: "تشغيل خاص عبر WebGPU داخل المتصفح — مخطّط له وغير مفعّل بعد.",
    modelImageGenName: "توليد الصور Nano Banana",
    modelImageGenDesc: "توليد الصور الخادمي — قيد الربط. يمكنك استخدام استوديو كاميرا AI الآن.",
    modelVideoGenName: "توليد الفيديو",
    modelVideoGenDesc: "توليد الفيديو الخادمي — قيد الربط. وضع السيناريو والـ Storyboard يعمل الآن.",
    engineActiveLabel: "Gemini 2.5 Flash · سحابي مباشر",
    taskText: "نص",
    taskImage: "صور",
    taskAudio: "صوت",
    taskVideo: "فيديو",
    depthFast: "سريع",
    depthBalanced: "متوازن",
    depthDeep: "عميق",
    styleRealistic: "واقعي",
    styleCartoon: "رسومي",
    styleDesign: "تصميم",
    toneProfessional: "احترافي",
    toneFriendly: "ودي",
    toneCalm: "هادئ",
    motionStatic: "ثابت",
    motionMedium: "متوازن",
    motionDynamic: "ديناميكي",
    imageModeHint: "أرفق صورة لتحليلها مباشرة بـ Gemini، أو اكتب وصفًا لتحسينه.",
    videoModeHint: "توليد الفيديو الخادمي قيد الربط — Gemini يبني لك السيناريو فورًا.",
    openCameraStudio: "كاميرا AI",
    btnUpload: "إرفاق",
    btnVoice: "صوت",
    btnCamera: "كاميرا",
    btnVideo: "فيديو",
    btnLiveVoice: "وضع مباشر",
    dropHere: "أفلت الصور أو الوسائط هنا لإرفاقها مباشرة في المحادثة",
    removeAttachment: "إزالة المرفق",
    attachmentLimitHint: "حتى 4 ملفات (الصور حتى 3 ميجابايت تُرسل مباشرة لتحليل Gemini).",
    voiceListening: "جارٍ الاستماع...",
    voiceLiveMode: "وضع مباشر",
    voiceCancel: "إلغاء",
    voiceInsert: "إدراج",
    voiceNotSupported: "الإملاء الصوتي غير مدعوم في هذا المتصفح. جرّب Chrome أو Edge أو Safari.",
    voiceDenied: "تم رفض إذن الميكروفون. اسمح بالوصول من إعدادات المتصفح.",
    voiceModalTitle: "وضع المحادثة الصوتية المباشر",
    voiceStateReady: "جاهز للاستماع",
    voiceStateListening: "جارٍ الاستماع...",
    voiceStateSpeaking: "جارٍ القراءة...",
    voiceTranscriptPlaceholder: "يظهر كلامك بالعربية أو الإنجليزية هنا — يمكنك تعديله قبل الإرسال.",
    voiceAutoSpeak: "نطق تلقائي",
    voiceStartListening: "ابدأ الاستماع",
    voiceStopListening: "إيقاف مؤقت",
    voiceSendToChat: "إرسال للمحادثة",
    voiceClose: "إغلاق",
    cameraTitle: "التقاط سريع بالكاميرا",
    cameraStarting: "جارٍ فتح الكاميرا...",
    cameraDeniedTitle: "تعذّر الوصول للكاميرا",
    cameraDeniedDesc:
      "اسمح بإذن الكاميرا من إعدادات Safari أو Chrome أو Pi Browser، أو ارفع صورة من جهازك مباشرة.",
    cameraCapture: "التقاط وإرفاق",
    cameraFlip: "تبديل العدسة",
    cameraUploadFallback: "رفع صورة",
    cameraClose: "إغلاق",
    starterPrompts: [
      {
        category: "منظومة PAI",
        label: "اشرح لي منظومة PAI Universe ووكيل PAI",
        prompt: "اشرح لي منظومة PAI Universe ووكيل PAI باختصار وبأسلوب واضح.",
      },
      {
        category: "الهوية",
        label: "كيف يعمل توثيق PiVerify وهوية did:axiom:pi؟",
        prompt: "كيف يعمل توثيق PiVerify وهوية did:axiom:pi لرواد شبكة Pi والوكلاء؟",
      },
      {
        category: "AuraOS",
        label: "كيف أستخدم كاميرا AI والتداول والوكالة؟",
        prompt:
          "كيف أستخدم كاميرا الذكاء الاصطناعي camera.axiomid.app وتطبيقات التداول والوكالة في AuraOS؟",
      },
      {
        category: "MCP",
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
