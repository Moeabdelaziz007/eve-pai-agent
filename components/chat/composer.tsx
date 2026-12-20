"use client";

import {
  ArrowUpIcon,
  CameraIcon,
  FileIcon,
  ImageIcon,
  Loader2Icon,
  MessageSquareIcon,
  MicIcon,
  PaperclipIcon,
  SquareIcon,
  VideoIcon,
  XIcon,
} from "lucide-react";
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ClipboardEvent,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { CameraCaptureModal } from "@/components/chat/camera-modal";
import {
  getSpeechRecognitionCtor,
  VoiceModeModal,
} from "@/components/chat/voice-modal";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import {
  DEFAULT_TASK_OPTIONS,
  MAX_ATTACHMENTS,
  MAX_INLINE_IMAGE_BYTES,
  formatFileSize,
  readFileAsAttachment,
  type ChatAttachment,
  type TaskMode,
  type TaskOptions,
} from "@/lib/chat/attachments";
import { getChatMessageLength, MAX_CHAT_MESSAGE_CHARS } from "@/lib/chat/limits";
import { getSpeechLocale, useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export type ComposerSubmitMeta = {
  readonly attachments: readonly ChatAttachment[];
  readonly taskMode: TaskMode;
  readonly taskOptions: TaskOptions;
};

type DictationRecognitionLike = {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onend: (() => void) | null;
  onerror: ((event: { readonly error: string }) => void) | null;
  onresult: ((event: { readonly resultIndex: number; readonly results: ArrayLike<ArrayLike<{ readonly transcript: string }>> }) => void) | null;
  start: () => void;
  stop: () => void;
};

export function ChatComposer({
  attachments = [],
  autoFocus = true,
  className,
  disabled = false,
  disabledReason,
  footerStart,
  isBusy = false,
  isPreparing = false,
  isStopping = false,
  maxLength = MAX_CHAT_MESSAGE_CHARS,
  onAttachmentsChange,
  onChange,
  onStop,
  onSubmit,
  placeholder,
  value,
}: {
  readonly attachments?: readonly ChatAttachment[];
  readonly autoFocus?: boolean;
  readonly className?: string;
  readonly disabled?: boolean;
  readonly disabledReason?: string;
  readonly footerStart?: ReactNode;
  readonly isBusy?: boolean;
  readonly isPreparing?: boolean;
  readonly isStopping?: boolean;
  readonly maxLength?: number;
  readonly onAttachmentsChange?: (next: readonly ChatAttachment[]) => void;
  readonly onChange: (value: string) => void;
  readonly onStop: () => void;
  readonly onSubmit: (value: string, meta?: ComposerSubmitMeta) => void | Promise<void>;
  readonly placeholder?: string;
  readonly value: string;
}) {
  const { locale, messages } = useI18n();
  const [taskMode, setTaskMode] = useState<TaskMode>("text");
  const [taskOptions, setTaskOptions] = useState<TaskOptions>(DEFAULT_TASK_OPTIONS);
  const [localAttachments, setLocalAttachments] = useState<readonly ChatAttachment[]>(attachments);
  const [dragActive, setDragActive] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [voiceModalOpen, setVoiceModalOpen] = useState(false);
  const [isDictating, setIsDictating] = useState(false);
  const [liveTranscript, setLiveTranscript] = useState("");
  const [dictateSeconds, setDictateSeconds] = useState(0);
  const [inlineNotice, setInlineNotice] = useState<string | null>(null);

  const composerId = useId();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const waveCanvasRef = useRef<HTMLCanvasElement>(null);
  const recognitionRef = useRef<DictationRecognitionLike | null>(null);
  const dictateTimerRef = useRef<number | null>(null);
  const dragCounterRef = useRef(0);
  const baseValueRef = useRef("");

  const activeAttachments = onAttachmentsChange ? attachments : localAttachments;
  const setAttachments = useCallback(
    (next: readonly ChatAttachment[]) => {
      if (onAttachmentsChange) {
        onAttachmentsChange(next);
      } else {
        setLocalAttachments(next);
      }
    },
    [onAttachmentsChange],
  );

  const resolvedPlaceholder =
    placeholder ??
    (taskMode === "image"
      ? messages.placeholderImage
      : taskMode === "audio"
        ? messages.placeholderAudio
        : taskMode === "video"
          ? messages.placeholderVideo
          : messages.placeholder);

  const textareaDisabled = disabled || isPreparing;
  const trimmedValue = value.trim();
  const messageLength = getChatMessageLength(trimmedValue);
  const isOverMaxLength = messageLength > maxLength;
  const canSend =
    !disabled &&
    !isBusy &&
    !isPreparing &&
    trimmedValue.length > 0 &&
    !isOverMaxLength;

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(Math.max(el.scrollHeight, 44), 160)}px`;
  }, [value]);

  useEffect(() => {
    if (!autoFocus || textareaDisabled) {
      return;
    }

    if (typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)").matches) {
      return;
    }

    const frame = window.requestAnimationFrame(() => {
      textareaRef.current?.focus({ preventScroll: true });
    });

    return () => window.cancelAnimationFrame(frame);
  }, [autoFocus, textareaDisabled]);

  const addFiles = useCallback(
    async (files: FileList | File[]) => {
      const list = Array.from(files);
      if (list.length === 0) return;
      setInlineNotice(null);

      const remaining = MAX_ATTACHMENTS - activeAttachments.length;
      if (remaining <= 0) {
        setInlineNotice(messages.attachmentLimitHint);
        return;
      }

      const slice = list.slice(0, remaining);
      const parsed = await Promise.all(slice.map(readFileAsAttachment));
      const oversizedImage = parsed.find(
        (item) => item.mediaType.startsWith("image/") && item.size > MAX_INLINE_IMAGE_BYTES,
      );
      if (oversizedImage) {
        setInlineNotice(messages.attachmentLimitHint);
      }

      setAttachments([...activeAttachments, ...parsed]);
    },
    [activeAttachments, messages.attachmentLimitHint, setAttachments],
  );

  // Global drag & drop listener
  useEffect(() => {
    const onDragEnter = (event: DragEvent) => {
      if (!event.dataTransfer?.types?.includes("Files")) return;
      event.preventDefault();
      dragCounterRef.current += 1;
      setDragActive(true);
    };
    const onDragOver = (event: DragEvent) => {
      if (!event.dataTransfer?.types?.includes("Files")) return;
      event.preventDefault();
    };
    const onDragLeave = (event: DragEvent) => {
      if (!event.dataTransfer?.types?.includes("Files")) return;
      dragCounterRef.current = Math.max(0, dragCounterRef.current - 1);
      if (dragCounterRef.current === 0) setDragActive(false);
    };
    const onDrop = (event: DragEvent) => {
      if (!event.dataTransfer?.files?.length) return;
      event.preventDefault();
      dragCounterRef.current = 0;
      setDragActive(false);
      void addFiles(event.dataTransfer.files);
    };

    window.addEventListener("dragenter", onDragEnter);
    window.addEventListener("dragover", onDragOver);
    window.addEventListener("dragleave", onDragLeave);
    window.addEventListener("drop", onDrop);
    return () => {
      window.removeEventListener("dragenter", onDragEnter);
      window.removeEventListener("dragover", onDragOver);
      window.removeEventListener("dragleave", onDragLeave);
      window.removeEventListener("drop", onDrop);
    };
  }, [addFiles]);

  // Inline dictation waveform animation
  useEffect(() => {
    if (!isDictating) return;
    const canvas = waveCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let phase = 0;
    const draw = () => {
      rafId = window.requestAnimationFrame(draw);
      phase += 0.14;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      const bars = 14;
      const gap = 4;
      const barW = (w - gap * (bars - 1)) / bars;
      for (let i = 0; i < bars; i += 1) {
        const amp = 0.25 + 0.72 * Math.abs(Math.sin(phase + i * 0.55));
        const bh = Math.max(6, amp * (h - 6));
        const x = i * (barW + gap);
        const y = (h - bh) / 2;
        ctx.fillStyle = i % 2 === 0 ? "#dc2626" : "#2563eb";
        ctx.fillRect(x, y, barW, bh);
      }
    };
    rafId = window.requestAnimationFrame(draw);
    return () => window.cancelAnimationFrame(rafId);
  }, [isDictating]);

  const stopDictation = useCallback(() => {
    try {
      recognitionRef.current?.stop();
    } catch {
      // Ignore already stopped
    }
    recognitionRef.current = null;
    if (dictateTimerRef.current !== null) {
      window.clearInterval(dictateTimerRef.current);
      dictateTimerRef.current = null;
    }
    setIsDictating(false);
  }, []);

  useEffect(() => stopDictation, [stopDictation]);

  const startDictation = useCallback(() => {
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setInlineNotice(messages.voiceNotSupported);
      return;
    }
    setInlineNotice(null);
    baseValueRef.current = value.trim();
    setLiveTranscript("");
    setDictateSeconds(0);

    const recognition = new Ctor() as DictationRecognitionLike;
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = getSpeechLocale(locale);

    recognition.onresult = (event) => {
      let combined = "";
      for (let i = 0; i < event.results.length; i += 1) {
        const item = event.results[i];
        if (item?.[0]?.transcript) {
          combined += `${item[0].transcript} `;
        }
      }
      setLiveTranscript(combined.trim());
    };

    recognition.onerror = (event) => {
      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        setInlineNotice(messages.voiceDenied);
        stopDictation();
      }
    };

    recognition.onend = () => {
      setIsDictating(false);
      if (dictateTimerRef.current !== null) {
        window.clearInterval(dictateTimerRef.current);
        dictateTimerRef.current = null;
      }
    };

    try {
      recognition.start();
      recognitionRef.current = recognition;
      setIsDictating(true);
      dictateTimerRef.current = window.setInterval(() => {
        setDictateSeconds((s) => s + 1);
      }, 1000);
    } catch {
      setInlineNotice(messages.voiceNotSupported);
    }
  }, [locale, messages.voiceDenied, messages.voiceNotSupported, stopDictation, value]);

  const insertDictation = useCallback(() => {
    const text = liveTranscript.trim();
    if (text) {
      onChange([baseValueRef.current, text].filter(Boolean).join(" "));
    }
    setLiveTranscript("");
    stopDictation();
    textareaRef.current?.focus();
  }, [liveTranscript, onChange, stopDictation]);

  const handlePaste = useCallback(
    (event: ClipboardEvent<HTMLTextAreaElement>) => {
      const files = Array.from(event.clipboardData?.files ?? []);
      if (files.length > 0) {
        event.preventDefault();
        void addFiles(files);
      }
    },
    [addFiles],
  );

  const submitValue = useCallback(() => {
    const text = value.trim();
    if (!text || disabled || isBusy || isPreparing || getChatMessageLength(text) > maxLength) {
      return;
    }

    stopDictation();
    const meta: ComposerSubmitMeta = {
      attachments: activeAttachments,
      taskMode,
      taskOptions,
    };
    void onSubmit(text, meta);
  }, [
    activeAttachments,
    disabled,
    isBusy,
    isPreparing,
    maxLength,
    onSubmit,
    stopDictation,
    taskMode,
    taskOptions,
    value,
  ]);

  const handleSubmit = useCallback(
    (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      submitValue();
    },
    [submitValue],
  );

  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLTextAreaElement>) => {
      if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
        event.preventDefault();
        submitValue();
      }
    },
    [submitValue],
  );

  const formatTimer = (sec: number) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;

  const form = (
    <>
      {dragActive ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-primary/15 p-5 backdrop-blur-sm">
          <div className="rounded-3xl border-2 border-dashed border-primary bg-card px-8 py-7 text-center text-sm font-semibold text-primary shadow-2xl">
            {messages.dropHere}
          </div>
        </div>
      ) : null}

      <form
        className={cn(
          "min-w-0 overflow-hidden rounded-[22px] border border-border bg-card shadow-[0_10px_30px_rgba(15,23,42,0.08)] transition-all focus-within:border-primary focus-within:ring-3 focus-within:ring-primary/15 dark:shadow-[0_14px_38px_rgba(0,0,0,0.48)]",
          className,
        )}
        data-chat-composer
        onSubmit={handleSubmit}
      >
        {/* Adaptive Task Tabs + Contextual Option Chips */}
        <div className="no-scrollbar flex items-center justify-between gap-2 overflow-x-auto border-b border-border bg-[var(--surface-soft)] px-2.5 py-2">
          <div className="inline-flex shrink-0 items-center gap-0.5 rounded-xl bg-muted p-0.5" role="tablist">
            {(
              [
                { id: "text", label: messages.taskText, icon: MessageSquareIcon },
                { id: "image", label: messages.taskImage, icon: ImageIcon },
                { id: "audio", label: messages.taskAudio, icon: MicIcon },
                { id: "video", label: messages.taskVideo, icon: VideoIcon },
              ] as const
            ).map(({ icon: Icon, id, label }) => {
              const active = taskMode === id;
              return (
                <button
                  aria-selected={active}
                  className={cn(
                    "inline-flex h-7 items-center gap-1.5 rounded-lg px-2.5 text-[11.5px] font-semibold whitespace-nowrap transition-all",
                    active
                      ? "bg-card text-primary shadow-xs"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                  key={id}
                  onClick={() => setTaskMode(id)}
                  role="tab"
                  type="button"
                >
                  <Icon className="size-3.5" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            {taskMode === "text" ? (
              <>
                {(
                  [
                    { id: "fast", label: messages.depthFast },
                    { id: "balanced", label: messages.depthBalanced },
                    { id: "deep", label: messages.depthDeep },
                  ] as const
                ).map((opt) => (
                  <button
                    className={cn(
                      "h-7 rounded-lg border px-2 text-[11px] font-medium whitespace-nowrap transition-colors",
                      taskOptions.textDepth === opt.id
                        ? "border-primary/35 bg-accent text-primary"
                        : "border-border bg-card text-muted-foreground hover:text-foreground",
                    )}
                    key={opt.id}
                    onClick={() => setTaskOptions((prev) => ({ ...prev, textDepth: opt.id }))}
                    type="button"
                  >
                    {opt.label}
                  </button>
                ))}
                <button
                  className="inline-flex h-7 items-center gap-1 rounded-lg border border-primary/35 bg-gradient-to-r from-primary/12 to-emerald-500/12 px-2.5 text-[11px] font-semibold whitespace-nowrap text-primary hover:brightness-105"
                  onClick={() => setVoiceModalOpen(true)}
                  type="button"
                >
                  <MicIcon className="size-3" />
                  <span>{messages.btnLiveVoice}</span>
                </button>
              </>
            ) : null}

            {taskMode === "image" ? (
              <>
                {(["1:1", "16:9", "9:16"] as const).map((ratio) => (
                  <button
                    className={cn(
                      "h-7 rounded-lg border px-2 font-mono text-[11px] font-medium whitespace-nowrap transition-colors",
                      taskOptions.imageRatio === ratio
                        ? "border-primary/35 bg-accent text-primary"
                        : "border-border bg-card text-muted-foreground hover:text-foreground",
                    )}
                    key={ratio}
                    onClick={() => setTaskOptions((prev) => ({ ...prev, imageRatio: ratio }))}
                    type="button"
                  >
                    {ratio}
                  </button>
                ))}
                {(
                  [
                    { id: "realistic", label: messages.styleRealistic },
                    { id: "cartoon", label: messages.styleCartoon },
                    { id: "design", label: messages.styleDesign },
                  ] as const
                ).map((opt) => (
                  <button
                    className={cn(
                      "h-7 rounded-lg border px-2 text-[11px] font-medium whitespace-nowrap transition-colors",
                      taskOptions.imageStyle === opt.id
                        ? "border-primary/35 bg-accent text-primary"
                        : "border-border bg-card text-muted-foreground hover:text-foreground",
                    )}
                    key={opt.id}
                    onClick={() => setTaskOptions((prev) => ({ ...prev, imageStyle: opt.id }))}
                    type="button"
                  >
                    {opt.label}
                  </button>
                ))}
              </>
            ) : null}

            {taskMode === "audio" ? (
              <>
                {(
                  [
                    { id: "professional", label: messages.toneProfessional },
                    { id: "friendly", label: messages.toneFriendly },
                    { id: "calm", label: messages.toneCalm },
                  ] as const
                ).map((opt) => (
                  <button
                    className={cn(
                      "h-7 rounded-lg border px-2 text-[11px] font-medium whitespace-nowrap transition-colors",
                      taskOptions.audioTone === opt.id
                        ? "border-primary/35 bg-accent text-primary"
                        : "border-border bg-card text-muted-foreground hover:text-foreground",
                    )}
                    key={opt.id}
                    onClick={() => setTaskOptions((prev) => ({ ...prev, audioTone: opt.id }))}
                    type="button"
                  >
                    {opt.label}
                  </button>
                ))}
                <button
                  className="inline-flex h-7 items-center gap-1 rounded-lg border border-primary/35 bg-accent px-2.5 text-[11px] font-semibold whitespace-nowrap text-primary"
                  onClick={() => setVoiceModalOpen(true)}
                  type="button"
                >
                  <MicIcon className="size-3" />
                  <span>{messages.btnLiveVoice}</span>
                </button>
              </>
            ) : null}

            {taskMode === "video" ? (
              <>
                {(["5s", "10s", "15s"] as const).map((dur) => (
                  <button
                    className={cn(
                      "h-7 rounded-lg border px-2 font-mono text-[11px] font-medium whitespace-nowrap transition-colors",
                      taskOptions.videoDuration === dur
                        ? "border-primary/35 bg-accent text-primary"
                        : "border-border bg-card text-muted-foreground hover:text-foreground",
                    )}
                    key={dur}
                    onClick={() => setTaskOptions((prev) => ({ ...prev, videoDuration: dur }))}
                    type="button"
                  >
                    {dur}
                  </button>
                ))}
                {(
                  [
                    { id: "static", label: messages.motionStatic },
                    { id: "medium", label: messages.motionMedium },
                    { id: "dynamic", label: messages.motionDynamic },
                  ] as const
                ).map((opt) => (
                  <button
                    className={cn(
                      "h-7 rounded-lg border px-2 text-[11px] font-medium whitespace-nowrap transition-colors",
                      taskOptions.videoMotion === opt.id
                        ? "border-primary/35 bg-accent text-primary"
                        : "border-border bg-card text-muted-foreground hover:text-foreground",
                    )}
                    key={opt.id}
                    onClick={() => setTaskOptions((prev) => ({ ...prev, videoMotion: opt.id }))}
                    type="button"
                  >
                    {opt.label}
                  </button>
                ))}
              </>
            ) : null}
          </div>
        </div>

        {/* Honest Task Micro-hint for Image / Video */}
        {taskMode === "image" || taskMode === "video" ? (
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 bg-amber-500/8 px-3.5 py-1.5 text-[11px] text-amber-800 dark:text-amber-300">
            <span>{taskMode === "image" ? messages.imageModeHint : messages.videoModeHint}</span>
            {taskMode === "image" ? (
              <a
                className="font-semibold underline underline-offset-2 hover:opacity-80"
                href="https://camera.axiomid.app"
                rel="noreferrer"
                target="_blank"
              >
                {messages.openCameraStudio} ↗
              </a>
            ) : null}
          </div>
        ) : null}

        {/* Inline Live Dictation Bar */}
        {isDictating ? (
          <div
            aria-live="polite"
            className="flex flex-wrap items-center gap-2 border-b border-border bg-gradient-to-r from-red-500/8 to-primary/8 px-3 py-2 text-xs"
          >
            <span className="pai-rec-dot size-2 shrink-0 rounded-full bg-destructive" />
            <canvas className="h-5 w-20 shrink-0" height={40} ref={waveCanvasRef} width={160} />
            <span className="min-w-0 flex-1 truncate font-medium text-foreground">
              {liveTranscript || messages.voiceListening}
            </span>
            <span className="shrink-0 font-mono text-[11px] font-semibold text-destructive">
              {formatTimer(dictateSeconds)}
            </span>
            <button
              className="h-7 rounded-lg border border-border bg-card px-2 text-[11px] font-semibold text-foreground hover:border-primary"
              onClick={() => {
                const draft = [baseValueRef.current, liveTranscript.trim()].filter(Boolean).join(" ");
                stopDictation();
                onChange(draft);
                setVoiceModalOpen(true);
              }}
              type="button"
            >
              {messages.voiceLiveMode}
            </button>
            <button
              className="h-7 rounded-lg border border-border bg-card px-2 text-[11px] font-semibold text-muted-foreground hover:text-foreground"
              onClick={() => {
                setLiveTranscript("");
                stopDictation();
              }}
              type="button"
            >
              {messages.voiceCancel}
            </button>
            <button
              className="h-7 rounded-lg bg-primary px-2.5 text-[11px] font-semibold text-primary-foreground hover:opacity-90"
              onClick={insertDictation}
              type="button"
            >
              {messages.voiceInsert}
            </button>
          </div>
        ) : null}

        {/* Attachment Preview Strip */}
        {activeAttachments.length > 0 ? (
          <div className="flex flex-wrap gap-2 px-3.5 pt-2.5">
            {activeAttachments.map((att) => {
              const isImg = att.mediaType.startsWith("image/") && Boolean(att.dataUrl);
              return (
                <div
                  className="flex max-w-[220px] items-center gap-2 rounded-xl border border-border bg-[var(--surface-soft)] px-2 py-1.5 text-xs"
                  key={att.id}
                >
                  {isImg && att.dataUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img alt={att.name} className="size-8 shrink-0 rounded-lg object-cover" src={att.dataUrl} />
                  ) : (
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                      <FileIcon className="size-3.5" />
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-foreground">{att.name}</p>
                    <p className="text-[10px] text-muted-foreground">{formatFileSize(att.size)}</p>
                  </div>
                  <button
                    aria-label={messages.removeAttachment}
                    className="inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground hover:bg-destructive hover:text-white"
                    onClick={() => setAttachments(activeAttachments.filter((item) => item.id !== att.id))}
                    type="button"
                  >
                    <XIcon className="size-3" />
                  </button>
                </div>
              );
            })}
          </div>
        ) : null}

        {/* Inline Notice (mic denied, attachment limit, etc.) */}
        {inlineNotice ? (
          <div className="flex items-center justify-between gap-2 px-3.5 pt-2 text-[11px] text-amber-700 dark:text-amber-300">
            <span>{inlineNotice}</span>
            <button
              aria-label="Dismiss"
              className="text-muted-foreground hover:text-foreground"
              onClick={() => setInlineNotice(null)}
              type="button"
            >
              <XIcon className="size-3" />
            </button>
          </div>
        ) : null}

        <label className="sr-only" htmlFor={composerId}>
          {resolvedPlaceholder}
        </label>
        <textarea
          autoFocus={autoFocus}
          className="max-h-40 min-h-[46px] w-full resize-none bg-transparent px-3.5 pt-3 pb-1 text-[16px] leading-6 outline-none placeholder:text-muted-foreground/65 disabled:cursor-not-allowed disabled:opacity-60 sm:px-4 sm:text-[15px]"
          data-chat-composer-input
          dir="auto"
          disabled={textareaDisabled}
          enterKeyHint="send"
          id={composerId}
          maxLength={maxLength}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={handleKeyDown}
          onPaste={handlePaste}
          placeholder={resolvedPlaceholder}
          ref={textareaRef}
          rows={1}
          value={value}
        />

        {/* Independent Bottom Media Buttons + Send/Stop */}
        <div className="flex min-h-11 items-center justify-between gap-2 px-2.5 pt-1 pb-2.5 sm:px-3">
          <div className="flex min-w-0 flex-1 items-center gap-0.5 overflow-x-auto no-scrollbar">
            <input
              accept="image/*,video/*,audio/*,.pdf,.txt,.md,.json"
              className="hidden"
              multiple
              onChange={(event) => {
                if (event.target.files?.length) {
                  void addFiles(event.target.files);
                }
                event.target.value = "";
              }}
              ref={fileInputRef}
              type="file"
            />
            <button
              className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-xl px-2.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              onClick={() => fileInputRef.current?.click()}
              title={messages.btnUpload}
              type="button"
            >
              <PaperclipIcon className="size-4" />
              <span className="hidden sm:inline">{messages.btnUpload}</span>
            </button>
            <button
              className={cn(
                "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-xl px-2.5 text-xs font-medium transition-colors",
                isDictating
                  ? "bg-destructive/12 text-destructive"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
              onClick={isDictating ? stopDictation : startDictation}
              title={messages.btnVoice}
              type="button"
            >
              <MicIcon className="size-4" />
              <span className="hidden sm:inline">{messages.btnVoice}</span>
            </button>
            <button
              className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-xl px-2.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              onClick={() => setCameraOpen(true)}
              title={messages.btnCamera}
              type="button"
            >
              <CameraIcon className="size-4" />
              <span className="hidden sm:inline">{messages.btnCamera}</span>
            </button>
            <button
              className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-xl px-2.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              onClick={() => setTaskMode((prev) => (prev === "video" ? "text" : "video"))}
              title={messages.btnVideo}
              type="button"
            >
              <VideoIcon className="size-4" />
              <span className="hidden sm:inline">{messages.btnVideo}</span>
            </button>
            {footerStart}
            {isOverMaxLength ? (
              <span className="shrink-0 px-1 text-[11px] font-medium text-destructive">
                {messageLength}/{maxLength}
              </span>
            ) : null}
          </div>

          <div className="flex shrink-0 items-center">
            {isBusy ? (
              <Button
                aria-label={isStopping ? messages.stopping : messages.stop}
                className="h-9 cursor-pointer gap-1.5 rounded-xl border border-rose-500/35 bg-rose-500/15 px-3.5 text-xs font-semibold text-rose-600 shadow-none transition-colors hover:bg-rose-500/25 dark:text-rose-300"
                data-chat-stop-button
                disabled={isStopping}
                onClick={onStop}
                size="sm"
                type="button"
              >
                {isStopping ? (
                  <Loader2Icon className="size-3.5 animate-spin" />
                ) : (
                  <SquareIcon className="size-3 fill-current" />
                )}
                <span>{isStopping ? messages.stopping : messages.stop}</span>
              </Button>
            ) : isPreparing ? (
              <Button
                aria-label={messages.sending}
                className="h-9 gap-1.5 rounded-xl bg-primary px-3.5 text-xs font-semibold text-primary-foreground opacity-85"
                data-chat-preparing-button
                disabled
                size="sm"
                type="button"
              >
                <Loader2Icon className="size-3.5 animate-spin" />
                <span>{messages.sending}</span>
              </Button>
            ) : (
              <Button
                aria-label={messages.send}
                className={cn(
                  "h-9 cursor-pointer gap-1.5 rounded-xl px-4 text-xs font-semibold transition-all active:scale-[0.97] disabled:cursor-not-allowed disabled:pointer-events-auto",
                  canSend
                    ? "bg-primary text-primary-foreground shadow-sm hover:opacity-92"
                    : "border border-border bg-muted text-muted-foreground opacity-65",
                )}
                data-chat-send-button
                disabled={!canSend}
                size="sm"
                type="submit"
              >
                <span>{messages.send}</span>
                <ArrowUpIcon className="size-3.5" />
              </Button>
            )}
          </div>
        </div>
      </form>

      <CameraCaptureModal
        onCapture={(att) => {
          setInlineNotice(null);
          if (activeAttachments.length >= MAX_ATTACHMENTS) {
            setInlineNotice(messages.attachmentLimitHint);
            return;
          }
          setAttachments([...activeAttachments, att]);
        }}
        onClose={() => setCameraOpen(false)}
        onUploadFallback={() => fileInputRef.current?.click()}
        open={cameraOpen}
      />

      <VoiceModeModal
        initialTranscript={value}
        onClose={() => setVoiceModalOpen(false)}
        onSendTranscript={(spoken) => {
          onChange(spoken);
          void onSubmit(spoken, {
            attachments: activeAttachments,
            taskMode,
            taskOptions,
          });
        }}
        open={voiceModalOpen}
      />
    </>
  );

  if (!disabledReason || (!disabled && !isPreparing)) {
    return form;
  }

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <div aria-label={disabledReason} className="min-w-0" tabIndex={0}>
          {form}
        </div>
      </TooltipTrigger>
      <TooltipContent side="top">{disabledReason}</TooltipContent>
    </Tooltip>
  );
}
