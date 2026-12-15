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
import { ChatComposer } from "@/components/chat/composer";
import { TemplateFooterLinks } from "@/components/chat/template-footer-links";
import { getChatMessageLengthError } from "@/lib/chat/limits";
import {
  createProvisionalChatId,
  writePendingChatMessage,
} from "@/lib/chat/provisional-chat";
import type { SetupStatus } from "@/lib/chat/types";

const STARTER_PROMPTS = [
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
    label: "كيف أستخدم AI Camera وMCP؟",
    prompt: "كيف أستخدم كاميرا الذكاء الاصطناعي camera.axiomid.app وبوابة PAI MCP؟",
  },
] as const;

export function HomeChatPage() {
  const {
    requestSignIn,
    setActiveChatId,
    setupStatus,
    viewer,
  } = useChatShell();
  const [draft, setDraft] = useState("");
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

    const restoredDraft = window.sessionStorage.getItem("eve-chat-draft");

    if (restoredDraft) {
      setDraft(restoredDraft);
      window.sessionStorage.removeItem("eve-chat-draft");
    }
  }, [viewer]);

  useEffect(() => {
    setDismissedError(null);
  }, [clientError]);

  const handleSubmit = useCallback(
    (text: string) => {
      const message = text.trim();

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

      const provisionalChatId = createProvisionalChatId();
      const didStoreMessage = writePendingChatMessage(provisionalChatId, message);

      if (!didStoreMessage) {
        submittingRef.current = false;
        setSubmitting(false);
        setDraft(message);
        setClientError("Failed to start chat.");
        return;
      }

      setActiveChatId(provisionalChatId);
      router.push(`/chat/${provisionalChatId}`, { scroll: false });
    },
    [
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
    <div className="relative flex min-h-0 flex-1 flex-col overflow-y-auto pt-12 md:pt-8">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,rgba(56,189,248,0.12),transparent_55%),radial-gradient(ellipse_at_bottom_right,rgba(99,102,241,0.1),transparent_55%)]"
      />
      {toastError ? (
        <ErrorToast
          message={toastError}
          onDismiss={() => setDismissedError(toastError)}
        />
      ) : null}

      <div className="flex min-h-0 flex-1 flex-col justify-between px-3 pt-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-6 sm:pt-8 sm:pb-6">
        <div className="flex min-h-0 flex-1 items-center justify-center py-4 sm:py-8">
          <div className="w-full max-w-2xl space-y-5 sm:space-y-7">
            <div className="flex flex-col items-center gap-3 text-center">
              <div className="relative">
                <div
                  aria-hidden="true"
                  className="absolute -inset-2 rounded-3xl bg-gradient-to-tr from-sky-500/30 via-indigo-500/25 to-emerald-400/25 blur-xl"
                />
                <PaiAgentMark className="relative shadow-lg" size={64} />
              </div>
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-1.5 rounded-full border border-sky-500/25 bg-sky-500/10 px-3 py-0.5 font-mono text-[11px] font-medium text-sky-600 dark:text-sky-300">
                  <SparklesIcon className="size-3" />
                  <span>pai.axiomid.app · Free · No login</span>
                </div>
                <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                  PAI Agent
                </h1>
                <p className="mx-auto max-w-md text-xs leading-relaxed text-muted-foreground sm:text-sm">
                  Your sovereign AI assistant for PAI Universe, AxiomID, and Pi Network. Ask anything in Arabic, English, Chinese, or Hindi.
                </p>
              </div>
            </div>

            <ChatComposer
              autoFocus
              disabled={composerDisabled}
              disabledReason={composerDisabledReason}
              footerStart={<ComposerFooterControls setupStatus={setupStatus} />}
              isPreparing={submitting}
              onChange={setDraft}
              onStop={() => {}}
              onSubmit={handleSubmit}
              placeholder="Message PAI Agent..."
              value={draft}
            />

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {STARTER_PROMPTS.map((item) => (
                <button
                  key={item.label}
                  className="group flex min-h-10 items-center justify-between gap-2 rounded-xl border border-border/75 bg-card/70 px-3.5 py-2.5 text-left text-xs font-medium text-foreground/85 transition-all hover:border-sky-500/40 hover:bg-card hover:text-foreground active:scale-[0.99] disabled:opacity-50"
                  dir="auto"
                  disabled={composerDisabled || submitting}
                  onClick={() => handleSubmit(item.prompt)}
                  type="button"
                >
                  <span className="line-clamp-1">{item.label}</span>
                  <SparklesIcon className="size-3.5 shrink-0 text-sky-500/70 transition-transform group-hover:scale-110" />
                </button>
              ))}
            </div>
          </div>
        </div>
        <TemplateFooterLinks />
      </div>
    </div>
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
