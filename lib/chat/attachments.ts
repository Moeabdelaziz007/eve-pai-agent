import type { UserContent } from "ai";

export type TaskMode = "text" | "image" | "audio" | "video";

export type ModelRouteId = "auto" | "gemini-cloud" | "webllm-local" | "image-gen" | "video-gen";

export type TaskOptions = {
  readonly textDepth: "fast" | "balanced" | "deep";
  readonly imageRatio: "1:1" | "16:9" | "9:16";
  readonly imageStyle: "realistic" | "cartoon" | "design";
  readonly audioTone: "professional" | "friendly" | "calm";
  readonly videoDuration: "5s" | "10s" | "15s";
  readonly videoMotion: "static" | "medium" | "dynamic";
};

export const DEFAULT_TASK_OPTIONS: TaskOptions = {
  textDepth: "balanced",
  imageRatio: "1:1",
  imageStyle: "realistic",
  audioTone: "professional",
  videoDuration: "5s",
  videoMotion: "medium",
};

export type ChatAttachment = {
  readonly dataUrl?: string;
  readonly id: string;
  readonly mediaType: string;
  readonly name: string;
  readonly size: number;
};

export const MAX_INLINE_IMAGE_BYTES = 3 * 1024 * 1024;
export const MAX_ATTACHMENTS = 4;

const pendingAttachmentsByChatId = new Map<string, readonly ChatAttachment[]>();

export function stashPendingAttachments(
  chatId: string,
  attachments: readonly ChatAttachment[],
) {
  if (attachments.length === 0) {
    return;
  }
  pendingAttachmentsByChatId.set(chatId, attachments);
}

export function consumePendingAttachments(
  chatId: string,
): readonly ChatAttachment[] {
  const found = pendingAttachmentsByChatId.get(chatId);
  if (found) {
    pendingAttachmentsByChatId.delete(chatId);
    return found;
  }
  return [];
}

export function transferPendingAttachments(fromChatId: string, toChatId: string) {
  const found = pendingAttachmentsByChatId.get(fromChatId);
  if (found) {
    pendingAttachmentsByChatId.set(toChatId, found);
    pendingAttachmentsByChatId.delete(fromChatId);
  }
}

export function makeAttachmentId() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `att-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function readFileAsAttachment(file: File): Promise<ChatAttachment> {
  const base: ChatAttachment = {
    id: makeAttachmentId(),
    mediaType: file.type || "application/octet-stream",
    name: file.name || "attachment",
    size: file.size,
  };

  if (!file.type.startsWith("image/") || file.size > MAX_INLINE_IMAGE_BYTES) {
    return Promise.resolve(base);
  }

  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      resolve({
        ...base,
        dataUrl: typeof reader.result === "string" ? reader.result : undefined,
      });
    };
    reader.onerror = () => resolve(base);
    reader.readAsDataURL(file);
  });
}

export function buildUserContent(
  text: string,
  attachments: readonly ChatAttachment[],
): string | UserContent {
  const inlineImages = attachments.filter(
    (item) => item.mediaType.startsWith("image/") && Boolean(item.dataUrl),
  );

  if (inlineImages.length === 0) {
    return text;
  }

  const parts: UserContent = [];

  for (const img of inlineImages) {
    if (img.dataUrl) {
      parts.push({
        type: "file",
        data: img.dataUrl,
        mediaType: img.mediaType,
        filename: img.name,
      });
    }
  }

  const nonInlineNames = attachments
    .filter((item) => !(item.mediaType.startsWith("image/") && item.dataUrl))
    .map((item) => item.name);

  const enrichedText = nonInlineNames.length
    ? `${text}\n\n[Attached files (metadata only): ${nonInlineNames.join(", ")}]`
    : text;

  parts.push({
    type: "text",
    text: enrichedText,
  });

  return parts;
}

import type { PaiLocale } from "@/lib/i18n";

export function decoratePromptWithTaskContext(
  rawText: string,
  taskMode: TaskMode,
  options: TaskOptions,
  attachments: readonly ChatAttachment[],
  locale: PaiLocale,
): string {
  const trimmed = rawText.trim();
  const extraFiles = attachments
    .filter((item) => !(item.mediaType.startsWith("image/") && item.dataUrl))
    .map((item) => `${item.name} (${formatFileSize(item.size)})`);

  const tags: string[] = [];

  if (taskMode === "text" && options.textDepth === "deep") {
    tags.push(
      locale === "ar"
        ? "[عمق الإجابة: تحليل عميق ومفصّل]"
        : locale === "zh"
          ? "[回答深度：深度详细分析]"
          : locale === "hi"
            ? "[उत्तर गहराई: विस्तृत विश्लेषण]"
            : "[Response depth: deep analysis]",
    );
  } else if (taskMode === "text" && options.textDepth === "fast") {
    tags.push(
      locale === "ar"
        ? "[عمق الإجابة: موجز وسريع]"
        : locale === "zh"
          ? "[回答深度：简洁快速]"
          : locale === "hi"
            ? "[उत्तर गहराई: संक्षिप्त और तेज़]"
            : "[Response depth: concise & fast]",
    );
  } else if (taskMode === "image") {
    tags.push(
      locale === "ar"
        ? `[وضع الصور · الأبعاد: ${options.imageRatio} · الأسلوب: ${options.imageStyle} — ملاحظة: التوليد السحابي للصور قيد الربط، ساعد المستخدم بوصف بصري احترافي/Prompt أو تحليل الصورة المرفقة]`
        : locale === "zh"
          ? `[图像模式 · 比例: ${options.imageRatio} · 风格: ${options.imageStyle} — 提示：服务端生图规划中，请提供专业提示词或分析附加图片]`
          : locale === "hi"
            ? `[इमेज मोड · अनुपात: ${options.imageRatio} · शैली: ${options.imageStyle} — नोट: सर्वर इमेज जनरेशन योजना में है; रिच प्रॉम्प्ट दें या संलग्न इमेज का विश्लेषण करें]`
            : `[Image mode · Ratio: ${options.imageRatio} · Style: ${options.imageStyle} — note: server-side image generation is planned; provide a rich prompt/art direction or analyze attached images]`,
    );
  } else if (taskMode === "audio") {
    tags.push(
      locale === "ar"
        ? `[وضع الصوت · النبرة: ${options.audioTone}]`
        : locale === "zh"
          ? `[语音模式 · 语气: ${options.audioTone}]`
          : locale === "hi"
            ? `[ऑडियो मोड · टोन: ${options.audioTone}]`
            : `[Audio mode · Tone: ${options.audioTone}]`,
    );
  } else if (taskMode === "video") {
    tags.push(
      locale === "ar"
        ? `[وضع الفيديو · المدة: ${options.videoDuration} · الحركة: ${options.videoMotion} — ملاحظة: توليد الفيديو السحابي قيد الربط، قدّم للمستخدم سيناريو/Storyboard أو تحليل واضح]`
        : locale === "zh"
          ? `[视频模式 · 时长: ${options.videoDuration} · 运镜: ${options.videoMotion} — 提示：服务端视频生成规划中，请提供分镜脚本或清晰指导]`
          : locale === "hi"
            ? `[वीडियो मोड · अवधि: ${options.videoDuration} · गति: ${options.videoMotion} — नोट: सर्वर वीडियो जनरेशन योजना में है; स्टोरीबोर्ड या स्क्रिप्ट दें]`
            : `[Video mode · Duration: ${options.videoDuration} · Motion: ${options.videoMotion} — note: server-side video generation is planned; provide a concise storyboard/script or guidance]`,
    );
  }

  if (extraFiles.length > 0 && !attachments.some((item) => item.mediaType.startsWith("image/") && item.dataUrl)) {
    tags.push(
      locale === "ar"
        ? `[مرفقات: ${extraFiles.join("، ")}]`
        : locale === "zh"
          ? `[附件: ${extraFiles.join("、")}]`
          : locale === "hi"
            ? `[संलग्नक: ${extraFiles.join(", ")}]`
            : `[Attachments: ${extraFiles.join(", ")}]`,
    );
  }

  return tags.length > 0 ? `${trimmed}\n\n${tags.join(" ")}` : trimmed;
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
