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

export type PaiLocale = "en" | "ar" | "zh" | "hi";

export const PAI_LOCALES: readonly { readonly code: PaiLocale; readonly short: string; readonly label: string }[] = [
  { code: "en", short: "EN", label: "English" },
  { code: "ar", short: "عربي", label: "العربية" },
  { code: "zh", short: "中文", label: "中文" },
  { code: "hi", short: "हिन्दी", label: "हिन्दी" },
];

export function getSpeechLocale(locale: PaiLocale): string {
  switch (locale) {
    case "ar":
      return "ar-SA";
    case "zh":
      return "zh-CN";
    case "hi":
      return "hi-IN";
    default:
      return "en-US";
  }
}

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
  zh: {
    brandName: "PAI Agent",
    workspaceSub: "你的主权 AI 工作区",
    badge: "pai.axiomid.app · 免费 · 免登录",
    heroTitle: "PAI — 你的主权 AI 智能体工作区",
    heroSubtitle:
      "一个简洁统一的界面，支持实时 AI 对话、图像视觉分析、多语言语音听写、相机拍摄与 PAI Universe 工具。",
    statusStripBadge: "实时状态",
    statusStripNote:
      "现已上线：Gemini 2.5 Flash 实时对话、图像视觉附件、浏览器语音听写、语音朗读与相机拍摄。本地 WebLLM 与服务端图像/视频生成规划中。",
    summaryCloudLabel: "当前引擎",
    summaryCloudValue: "Gemini 2.5 Flash",
    summaryVoiceLabel: "语音与视觉",
    summaryVoiceValue: "浏览器实时可用",
    summaryStorageLabel: "隐私保护",
    summaryStorageValue: "免登录 · 本地存储",
    placeholder: "给 PAI Agent 发消息… 或直接粘贴图片 (Ctrl+V)",
    placeholderImage: "附加图片进行实时视觉分析，或描述你想优化的画面提示词…",
    placeholderAudio: "点击下方麦克风说话，或输入语音脚本内容…",
    placeholderVideo: "描述你想要的视频分镜/脚本，或附加参考片段…",
    send: "发送",
    sending: "发送中",
    stop: "停止",
    stopping: "正在停止",
    keyboardHint: "Enter ↵ 发送 · Shift+Enter 换行",
    ready: "就绪",
    thinking: "思考中...",
    newChat: "新对话",
    searchChats: "搜索对话...",
    noSearchResults: "未找到匹配的对话。",
    recentChats: "已保存对话",
    privateHistoryNote: "你的对话仅私密保存在当前浏览器本地。",
    clearAllChats: "清空本地记录",
    clearAllConfirm: "确定要清空当前浏览器中保存的所有本地对话吗？",
    openAuraOs: "打开 AuraOS",
    deleteChat: "删除",
    loadMore: "加载更多",
    loadingMore: "加载中...",
    copy: "复制",
    copied: "已复制",
    copyLink: "复制链接",
    readAloud: "朗读",
    stopReading: "停止",
    pioneerName: "匿名 · 先锋用户",
    noLoginStorage: "免登录 · 浏览器本地存储",
    localDev: "本地开发",
    browserStorage: "浏览器存储",
    respondingReason: "PAI Agent 正在回复。",
    requestFailed: "请求失败",
    footerAxiomId: "AxiomID",
    footerAiCamera: "AI 相机",
    footerPaiMcp: "PAI MCP",
    footerPiVerify: "PiVerify",
    openSidebar: "展开侧边栏",
    closeSidebar: "收起侧边栏",
    switchLanguageLabel: "中文",
    toggleThemeLight: "切换浅色模式",
    toggleThemeDark: "切换深色模式",
    modelMenuTitle: "AI 模型与执行路由",
    modelMenuSub: "清晰展示实时云端模型与规划中的本地/媒体引擎。",
    liveBadge: "实时",
    soonBadge: "即将推出",
    routeLiveCloud: "实时云端",
    routeLocalGpu: "本地 GPU · 规划中",
    routeMediaGen: "规划中",
    modelAutoName: "Auto",
    modelAutoDesc: "实时对话与视觉自动路由至 Gemini 2.5 Flash；本地 WebLLM 回退规划中。",
    modelGeminiName: "Gemini 2.5 Flash",
    modelGeminiDesc: "支持中/英/阿/印地语实时流式对话、代码与图像分析。",
    modelWebLlmName: "WebLLM (本地 GPU)",
    modelWebLlmDesc: "基于 WebGPU 的端侧私密推理 — 规划中，尚未启用。",
    modelImageGenName: "Nano Banana 图像生成",
    modelImageGenDesc: "服务端图像生成管线 — 规划中。现可直接使用 AI 相机工作室。",
    modelVideoGenName: "视频生成",
    modelVideoGenDesc: "服务端视频生成管线 — 规划中。分镜脚本模式已可用。",
    engineActiveLabel: "Gemini 2.5 Flash · 实时云端",
    taskText: "文本",
    taskImage: "图像",
    taskAudio: "语音",
    taskVideo: "视频",
    depthFast: "快速",
    depthBalanced: "均衡",
    depthDeep: "深度",
    styleRealistic: "写实",
    styleCartoon: "插画",
    styleDesign: "设计",
    toneProfessional: "专业",
    toneFriendly: "友好",
    toneCalm: "沉稳",
    motionStatic: "静态",
    motionMedium: "流畅",
    motionDynamic: "动感",
    imageModeHint: "附加照片即可调用 Gemini 实时视觉，或输入提示词进行优化。",
    videoModeHint: "服务端视频生成规划中 — Gemini 可实时撰写分镜与脚本。",
    openCameraStudio: "AI 相机",
    btnUpload: "附件",
    btnVoice: "语音",
    btnCamera: "相机",
    btnVideo: "视频",
    btnLiveVoice: "实时语音",
    dropHere: "将图片或媒体文件拖放到此处即可直接附加到对话",
    removeAttachment: "移除附件",
    attachmentLimitHint: "最多 4 个文件（3 MB 以内图片将直接发送给 Gemini Vision）。",
    voiceListening: "正在聆听...",
    voiceLiveMode: "实时模式",
    voiceCancel: "取消",
    voiceInsert: "插入",
    voiceNotSupported: "当前浏览器不支持语音听写，请尝试 Chrome、Edge 或 Safari。",
    voiceDenied: "麦克风权限被拒绝，请在浏览器设置中允许麦克风访问。",
    voiceModalTitle: "实时语音模式",
    voiceStateReady: "准备就绪",
    voiceStateListening: "正在聆听...",
    voiceStateSpeaking: "正在播报...",
    voiceTranscriptPlaceholder: "你的语音转写文本将显示在此处 — 发送前可自由编辑。",
    voiceAutoSpeak: "自动朗读",
    voiceStartListening: "开始聆听",
    voiceStopListening: "暂停",
    voiceSendToChat: "发送到对话",
    voiceClose: "关闭",
    cameraTitle: "快速相机拍摄",
    cameraStarting: "正在打开相机...",
    cameraDeniedTitle: "无法访问相机",
    cameraDeniedDesc:
      "请在 Safari、Chrome 或 Pi Browser 设置中允许相机权限，或直接从设备上传照片。",
    cameraCapture: "拍摄并附加",
    cameraFlip: "切换镜头",
    cameraUploadFallback: "上传照片",
    cameraClose: "关闭",
    starterPrompts: [
      {
        category: "PAI 宇宙",
        label: "AxiomID 与 AuraOS 能做什么？",
        prompt: "请用中文简要介绍 AxiomID、AuraOS 和 PAI Agent 能为 Pi 先锋和 AI 智能体做什么。",
      },
      {
        category: "身份验证",
        label: "PiVerify KYA 和 did:axiom:pi 如何运作？",
        prompt: "请解释 PiVerify KYA 身份验证以及 did:axiom:pi 去中心化身份的工作原理。",
      },
      {
        category: "AuraOS",
        label: "如何使用 AI 相机、实时交易和代理机构？",
        prompt: "如何在 AuraOS 中使用 24 滤镜 AI 相机、Bybit V5 实时交易和 AI Agency？",
      },
      {
        category: "MCP",
        label: "如何将 PAI Agent 连接到 PAI MCP？",
        prompt: "如何将 PAI Agent 连接到 mcp.axiomid.app 网关与官方 Pi Developers MCP？",
      },
    ],
  },
  hi: {
    brandName: "PAI Agent",
    workspaceSub: "आपका संप्रभु AI वर्कस्पेस",
    badge: "pai.axiomid.app · निःशुल्क · बिना लॉगिन",
    heroTitle: "PAI — आपका संप्रभु AI एजेंट वर्कस्पेस",
    heroSubtitle:
      "लाइव AI चैट, इमेज विज़न, बहुभाषी वॉइस डिक्टेशन, कैमरा कैप्चर और PAI Universe टूल्स के लिए एक स्वच्छ इंटरफ़ेस।",
    statusStripBadge: "लाइव स्थिति",
    statusStripNote:
      "अभी लाइव: Gemini 2.5 Flash चैट, इमेज विज़न अटैचमेंट, ब्राउज़र वॉइस डिक्टेशन, TTS और कैमरा कैप्चर। लोकल WebLLM और सर्वर इमेज/वीडियो जनरेशन योजना में हैं।",
    summaryCloudLabel: "सक्रिय इंजन",
    summaryCloudValue: "Gemini 2.5 Flash",
    summaryVoiceLabel: "वॉइस और विज़न",
    summaryVoiceValue: "ब्राउज़र में लाइव",
    summaryStorageLabel: "गोपनीयता",
    summaryStorageValue: "बिना लॉगिन · लोकल",
    placeholder: "PAI Agent को संदेश लिखें… या इमेज पेस्ट करें (Ctrl+V)",
    placeholderImage: "लाइव विज़न विश्लेषण के लिए इमेज जोड़ें, या प्रॉम्प्ट लिखें…",
    placeholderAudio: "नीचे माइक से बोलें, या ऑडियो/वॉइस स्क्रिप्ट लिखें…",
    placeholderVideo: "वीडियो दृश्य या स्टोरीबोर्ड लिखें, या रेफरेंस क्लिप जोड़ें…",
    send: "भेजें",
    sending: "भेजा जा रहा है",
    stop: "रोकें",
    stopping: "रुक रहा है",
    keyboardHint: "भेजने के लिए Enter ↵ · नई लाइन के लिए Shift+Enter",
    ready: "तैयार",
    thinking: "सोच रहा है...",
    newChat: "नई चैट",
    searchChats: "चैट खोजें...",
    noSearchResults: "कोई मेल खाती चैट नहीं मिली।",
    recentChats: "सहेजी गई चैट",
    privateHistoryNote: "आपकी बातचीत इसी ब्राउज़र में निजी रूप से सुरक्षित रहती है।",
    clearAllChats: "लोकल इतिहास साफ़ करें",
    clearAllConfirm: "क्या आप इस ब्राउज़र में सहेजी गई सभी लोकल चैट हटाना चाहते हैं?",
    openAuraOs: "AuraOS खोलें",
    deleteChat: "हटाएँ",
    loadMore: "और लोड करें",
    loadingMore: "लोड हो रहा है...",
    copy: "कॉपी",
    copied: "कॉपी किया गया",
    copyLink: "लिंक कॉपी करें",
    readAloud: "सुनें",
    stopReading: "रोकें",
    pioneerName: "अनाम · पायनियर",
    noLoginStorage: "बिना लॉगिन · ब्राउज़र स्टोरेज",
    localDev: "लोकल डेवलपमेंट",
    browserStorage: "ब्राउज़र स्टोरेज",
    respondingReason: "PAI Agent उत्तर दे रहा है।",
    requestFailed: "अनुरोध विफल रहा",
    footerAxiomId: "AxiomID",
    footerAiCamera: "AI कैमरा",
    footerPaiMcp: "PAI MCP",
    footerPiVerify: "PiVerify",
    openSidebar: "साइडबार खोलें",
    closeSidebar: "साइडबार बंद करें",
    switchLanguageLabel: "हिन्दी",
    toggleThemeLight: "लाइट मोड में बदलें",
    toggleThemeDark: "डार्क मोड में बदलें",
    modelMenuTitle: "AI मॉडल और निष्पादन मार्ग",
    modelMenuSub: "स्पष्ट रूप से दिखाता है कि कौन-सा इंजन क्लाउड में लाइव है और कौन योजना में।",
    liveBadge: "लाइव",
    soonBadge: "जल्द",
    routeLiveCloud: "लाइव क्लाउड",
    routeLocalGpu: "लोकल GPU · जल्द",
    routeMediaGen: "योजनाबद्ध",
    modelAutoName: "Auto",
    modelAutoDesc: "लाइव चैट और विज़न को Gemini 2.5 Flash पर रूट करता है; लोकल WebLLM योजना में है।",
    modelGeminiName: "Gemini 2.5 Flash",
    modelGeminiDesc: "हिंदी/अंग्रेज़ी/अरबी/चीनी चैट, कोड और इमेज विश्लेषण के लिए सक्रिय स्ट्रीमिंग मॉडल।",
    modelWebLlmName: "WebLLM (लोकल GPU)",
    modelWebLlmDesc: "WebGPU ब्राउज़र में ऑन-डिवाइस निजी अनुमान — योजनाबद्ध, अभी सक्रिय नहीं।",
    modelImageGenName: "Nano Banana इमेज जनरेशन",
    modelImageGenDesc: "सर्वर-साइड इमेज जनरेशन — योजनाबद्ध। आज AI कैमरा स्टूडियो का उपयोग करें।",
    modelVideoGenName: "वीडियो जनरेशन",
    modelVideoGenDesc: "सर्वर-साइड वीडियो जनरेशन — योजनाबद्ध। स्टोरीबोर्ड मोड लाइव है।",
    engineActiveLabel: "Gemini 2.5 Flash · लाइव क्लाउड",
    taskText: "टेक्स्ट",
    taskImage: "इमेज",
    taskAudio: "ऑडियो",
    taskVideo: "वीडियो",
    depthFast: "तेज़",
    depthBalanced: "संतुलित",
    depthDeep: "गहन",
    styleRealistic: "यथार्थवादी",
    styleCartoon: "चित्रण",
    styleDesign: "डिज़ाइन",
    toneProfessional: "पेशेवर",
    toneFriendly: "मित्रवत",
    toneCalm: "शांत",
    motionStatic: "स्थिर",
    motionMedium: "स्मूद",
    motionDynamic: "डायनामिक",
    imageModeHint: "लाइव Gemini विज़न के लिए फ़ोटो जोड़ें या प्रॉम्प्ट सुधारें।",
    videoModeHint: "सर्वर वीडियो जनरेशन योजना में है — Gemini लाइव स्क्रिप्ट और स्टोरीबोर्ड बनाता है।",
    openCameraStudio: "AI कैमरा",
    btnUpload: "संलग्न",
    btnVoice: "आवाज़",
    btnCamera: "कैमरा",
    btnVideo: "वीडियो",
    btnLiveVoice: "लाइव वॉइस",
    dropHere: "चैट में सीधे जोड़ने के लिए इमेज या मीडिया फ़ाइल यहाँ छोड़ें",
    removeAttachment: "अटैचमेंट हटाएँ",
    attachmentLimitHint: "अधिकतम 4 फ़ाइलें (3 MB तक की इमेज सीधे Gemini Vision को भेजी जाती हैं)।",
    voiceListening: "सुन रहा है...",
    voiceLiveMode: "लाइव मोड",
    voiceCancel: "रद्द करें",
    voiceInsert: "जोड़ें",
    voiceNotSupported: "इस ब्राउज़र में वॉइस डिक्टेशन समर्थित नहीं है। Chrome, Edge या Safari आज़माएँ।",
    voiceDenied: "माइक्रोफ़ोन अनुमति अस्वीकृत हुई। कृपया ब्राउज़र सेटिंग्स में अनुमति दें।",
    voiceModalTitle: "लाइव वॉइस मोड",
    voiceStateReady: "सुनने के लिए तैयार",
    voiceStateListening: "सुन रहा है...",
    voiceStateSpeaking: "बोल रहा है...",
    voiceTranscriptPlaceholder: "आपका बोला गया पाठ यहाँ दिखाई देगा — भेजने से पहले संपादित करें।",
    voiceAutoSpeak: "ऑटो-स्पीक",
    voiceStartListening: "सुनना शुरू करें",
    voiceStopListening: "रोकें",
    voiceSendToChat: "चैट में भेजें",
    voiceClose: "बंद करें",
    cameraTitle: "त्वरित कैमरा कैप्चर",
    cameraStarting: "कैमरा खुल रहा है...",
    cameraDeniedTitle: "कैमरा एक्सेस उपलब्ध नहीं",
    cameraDeniedDesc:
      "Safari, Chrome या Pi Browser सेटिंग्स में कैमरा अनुमति दें, या अपने डिवाइस से फ़ोटो अपलोड करें।",
    cameraCapture: "कैप्चर व संलग्न करें",
    cameraFlip: "लेंस बदलें",
    cameraUploadFallback: "फ़ोटो अपलोड करें",
    cameraClose: "बंद करें",
    starterPrompts: [
      {
        category: "PAI यूनिवर्स",
        label: "AxiomID और AuraOS क्या कर सकते हैं?",
        prompt: "हिंदी में संक्षेप में बताएं कि AxiomID, AuraOS और PAI Agent पायनियर्स के लिए क्या कर सकते हैं।",
      },
      {
        category: "पहचान",
        label: "PiVerify KYA और did:axiom:pi कैसे काम करते हैं?",
        prompt: "PiVerify KYA सत्यापन और did:axiom:pi पहचान कैसे काम करती है?",
      },
      {
        category: "AuraOS",
        label: "AI कैमरा, लाइव ट्रेडिंग और एजेंसी का उपयोग कैसे करें?",
        prompt: "AuraOS में 24-फ़िल्टर AI कैमरा, Bybit V5 लाइव ट्रेडिंग और AI Agency कैसे चलाएं?",
      },
      {
        category: "MCP",
        label: "PAI Agent को PAI MCP से कैसे जोड़ें?",
        prompt: "PAI Agent को mcp.axiomid.app गेटवे और आधिकारिक Pi Developers MCP से कैसे जोड़ें?",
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

function isPaiLocale(value: string | null): value is PaiLocale {
  return value === "en" || value === "ar" || value === "zh" || value === "hi";
}

function detectInitialLocale(): PaiLocale {
  if (typeof window === "undefined") {
    return "en";
  }

  try {
    const queryLang = new URLSearchParams(window.location.search).get("lang");
    if (isPaiLocale(queryLang)) {
      return queryLang;
    }
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (isPaiLocale(saved)) {
      return saved;
    }
    const nav = navigator.language?.toLowerCase() ?? "";
    if (nav.startsWith("ar")) return "ar";
    if (nav.startsWith("zh")) return "zh";
    if (nav.startsWith("hi")) return "hi";
  } catch {
    // Ignore storage access restrictions
  }

  return "en";
}

const LOCALE_ORDER: readonly PaiLocale[] = ["en", "ar", "zh", "hi"];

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

  useEffect(() => {
    const handleAuraLang = (event: MessageEvent) => {
      const data = event.data as { type?: string; lang?: string } | null;
      if (data?.type === "AURA_LANG_CHANGE" && isPaiLocale(data.lang ?? null)) {
        const next = data.lang as PaiLocale;
        setLocaleState(next);
        try {
          window.localStorage.setItem(STORAGE_KEY, next);
        } catch {
          // Ignore storage write errors
        }
      }
    };
    window.addEventListener("message", handleAuraLang);
    return () => window.removeEventListener("message", handleAuraLang);
  }, []);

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
      const next = LOCALE_ORDER[(LOCALE_ORDER.indexOf(current) + 1) % LOCALE_ORDER.length];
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
  const { locale, setLocale } = useI18n();

  return (
    <div
      aria-label="Language selector"
      className={cn(
        "inline-flex h-8 items-center gap-0.5 rounded-lg border border-border/80 bg-card/85 p-0.5 text-[11px] font-semibold text-foreground shadow-xs backdrop-blur",
        className,
      )}
      data-pai-lang-toggle
      role="group"
    >
      <GlobeIcon className="mx-1 hidden size-3.5 text-sky-500 sm:inline" />
      {PAI_LOCALES.map((item) => {
        const active = locale === item.code;
        return (
          <button
            aria-label={`Switch language to ${item.label}`}
            aria-pressed={active}
            className={cn(
              "rounded-md px-1.5 py-1 transition-colors",
              active
                ? "bg-sky-500/18 text-sky-600 dark:text-sky-300"
                : "text-muted-foreground hover:bg-muted/70 hover:text-foreground",
            )}
            data-pai-lang-btn={item.code}
            key={item.code}
            onClick={() => setLocale(item.code)}
            type="button"
          >
            {item.short}
          </button>
        );
      })}
    </div>
  );
}
