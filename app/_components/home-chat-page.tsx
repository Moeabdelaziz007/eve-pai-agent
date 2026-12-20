"use client";

import { SparklesIcon } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ComposerFooterControls,
  ErrorToast,
} from "@/app/_components/agent-chat";
import { useChatShell } from "@/app/_components/chat-shell-context";
import { PaiAgentMark } from "@/app/_components/pai-agent-mark";
import {
  ChatComposer,
  type ComposerSubmitMeta,
} from "@/components/chat/composer";
import {
  decoratePromptWithTaskContext,
  stashPendingAttachments,
  type ChatAttachment,
} from "@/lib/chat/attachments";
import { getChatMessageLengthError } from "@/lib/chat/limits";
import {
  createProvisionalChatId,
  writePendingChatMessage,
} from "@/lib/chat/provisional-chat";
import type { SetupStatus } from "@/lib/chat/types";
import { useI18n } from "@/lib/i18n";

export function HomeChatPage() {
  const { locale, messages } = useI18n();
  const {
    requestSignIn,
    setActiveChatId,
    setupStatus,
    viewer,
  } = useChatShell();
  const [draft, setDraft] = useState("");
  const [attachments, setAttachments] = useState<readonly ChatAttachment[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [clientError, setClientError] = useState<string | null>(null);
  const [dismissedError, setDismissedError] = useState<string | null>(null);
  const submittingRef = useRef(false);
  const setupReady = setupStatus.appReady;
  const pathname = usePathname();
  const router = useRouter();
  const toastError = clientError && dismissedError !== clientError ? clientError : null;

  useEffect(() => {
    setActiveChatId(null);
  }, [setActiveChatId]);

  useEffect(() => {
    if (pathname === "/") {
      submittingRef.current = false;
      setSubmitting(false);
    }
  }, [pathname]);

  useEffect(() => {
    if (!viewer) {
      return;
    }

    const restoredDraft =
      window.sessionStorage.getItem("pai-chat-draft") ??
      window.sessionStorage.getItem("eve-chat-draft");

    if (restoredDraft) {
      setDraft(restoredDraft);
      window.sessionStorage.removeItem("pai-chat-draft");
      window.sessionStorage.removeItem("eve-chat-draft");
    }
  }, [viewer]);

  useEffect(() => {
    setDismissedError(null);
  }, [clientError]);

  const handleSubmit = useCallback(
    (text: string, meta?: ComposerSubmitMeta) => {
      const submittedAttachments = meta?.attachments ?? attachments;
      const message = meta
        ? decoratePromptWithTaskContext(
            text,
            meta.taskMode,
            meta.taskOptions,
            submittedAttachments,
            locale,
          )
        : text.trim();

      if (!message || submittingRef.current) {
        return;
      }

      setClientError(null);

      const lengthError = getChatMessageLengthError(message);

      if (lengthError) {
        setClientError(lengthError);
        return;
      }

      if (!setupReady) {
        setClientError(
          getHomeComposerDisabledReason({ setupStatus, submitting }) ??
            "Finish setup before chatting.",
        );
        return;
      }

      if (!viewer) {
        requestSignIn(message);
        return;
      }

      submittingRef.current = true;
      setSubmitting(true);
      setDraft("");
      setAttachments([]);

      const provisionalChatId = createProvisionalChatId();
      const didStoreMessage = writePendingChatMessage(provisionalChatId, message);

      if (!didStoreMessage) {
        submittingRef.current = false;
        setSubmitting(false);
        setDraft(text.trim());
        setAttachments(submittedAttachments);
        setClientError("Failed to start chat.");
        return;
      }

      if (submittedAttachments.length > 0) {
        stashPendingAttachments(provisionalChatId, submittedAttachments);
      }

      setActiveChatId(provisionalChatId);
      router.push(`/chat/${provisionalChatId}`, { scroll: false });
    },
    [
      attachments,
      locale,
      requestSignIn,
      router,
      setActiveChatId,
      setupReady,
      setupStatus,
      submitting,
      viewer,
    ],
  );

  const composerDisabled = !setupReady;
  const composerDisabledReason = getHomeComposerDisabledReason({
    setupStatus,
    submitting,
  });

  if (pathname !== "/") {
    return null;
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden bg-background">
      {toastError ? (
        <ErrorToast
          message={toastError}
          onDismiss={() => setDismissedError(toastError)}
        />
      ) : null}

      {/* Honest Live Status Strip */}
      <div className="flex shrink-0 items-center justify-center gap-2 border-b border-emerald-500/25 bg-emerald-500/8 px-3 py-1.5 text-center text-[11px] text-emerald-800 dark:text-emerald-200">
        <span className="shrink-0 rounded-full bg-emerald-500/18 px-2 py-0.5 font-semibold">
          {messages.statusStripBadge}
        </span>
        <span className="line-clamp-2 sm:line-clamp-1">{messages.statusStripNote}</span>
      </div>

      {/* Scrollable Centered Welcome Area */}
      <section className="flex min-h-0 flex-1 overflow-y-auto px-3 pt-5 pb-4 sm:px-6 sm:pt-8">
        <div className="mx-auto flex w-full max-w-[820px] flex-col items-center justify-center gap-5 py-2 text-center">
          <div className="relative flex size-16 items-center justify-center rounded-2xl shadow-[0_12px_32px_rgba(37,99,235,0.22)]">
            <div
              aria-hidden="true"
              className="absolute -inset-2 rounded-3xl bg-gradient-to-tr from-blue-500/25 via-indigo-500/20 to-emerald-400/20 blur-xl"
            />
            <PaiAgentMark className="relative" size={64} />
          </div>

          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 text-[11.5px] font-semibold text-muted-foreground shadow-xs">
              <SparklesIcon className="size-3.5 text-primary" />
              <span>{messages.badge}</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-[32px] sm:leading-tight">
              {messages.heroTitle}
            </h1>
            <p className="mx-auto max-w-xl text-xs leading-relaxed text-muted-foreground sm:text-sm">
              {messages.heroSubtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2">
            <SummaryChip label={messages.summaryCloudLabel} value={messages.summaryCloudValue} />
            <SummaryChip label={messages.summaryVoiceLabel} value={messages.summaryVoiceValue} />
            <SummaryChip label={messages.summaryStorageLabel} value={messages.summaryStorageValue} />
          </div>

          <div className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-2">
            {messages.starterPrompts.map((item) => (
              <button
                className="group flex flex-col gap-1.5 rounded-2xl border border-border bg-card p-3.5 text-start shadow-xs transition-all hover:-translate-y-0.5 hover:border-primary hover:shadow-md disabled:opacity-50"
                dir="auto"
                disabled={composerDisabled || submitting}
                key={item.label}
                onClick={() => handleSubmit(item.prompt)}
                type="button"
              >
                <span className="flex items-center justify-between text-[11px] font-semibold text-primary">
                  <span>{item.category}</span>
                  <SparklesIcon className="size-3.5 opacity-70 transition-transform group-hover:scale-110" />
                </span>
                <span className="text-[13px] font-medium leading-snug text-foreground">
                  {item.label}
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Sticky Bottom Unified Composer */}
      <div className="shrink-0 bg-gradient-to-t from-background via-background/95 to-transparent px-3 pt-2 pb-[max(0.85rem,env(safe-area-inset-bottom))] sm:px-6">
        <div className="mx-auto w-full max-w-[820px]">
          <ChatComposer
            attachments={attachments}
            autoFocus
            disabled={composerDisabled}
            disabledReason={composerDisabledReason}
            footerStart={<ComposerFooterControls setupStatus={setupStatus} />}
            isPreparing={submitting}
            onAttachmentsChange={setAttachments}
            onChange={setDraft}
            onStop={() => {}}
            onSubmit={handleSubmit}
            value={draft}
          />
        </div>
      </div>
    </div>
  );
}

function SummaryChip({
  label,
  value,
}: {
  readonly label: string;
  readonly value: string;
}) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-3 py-1.5 text-xs text-muted-foreground">
      <span>{label}:</span>
      <strong className="font-semibold text-foreground">{value}</strong>
    </span>
  );
}

function getHomeComposerDisabledReason({
  setupStatus,
  submitting,
}: {
  readonly setupStatus: SetupStatus;
  readonly submitting: boolean;
}) {
  if (!setupStatus.appReady) {
    const missing = setupStatus.missing.length
      ? ` Missing: ${setupStatus.missing.join(", ")}.`
      : "";

    return `Finish setup before chatting.${missing}`;
  }

  if (submitting) {
    return "Preparing chat.";
  }

  return undefined;
}
