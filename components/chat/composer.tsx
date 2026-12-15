"use client";

import { ArrowUpIcon, Loader2Icon, SquareIcon } from "lucide-react";
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { getChatMessageLength, MAX_CHAT_MESSAGE_CHARS } from "@/lib/chat/limits";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function ChatComposer({
  autoFocus = true,
  className,
  disabled = false,
  disabledReason,
  footerStart,
  isBusy = false,
  isPreparing = false,
  isStopping = false,
  maxLength = MAX_CHAT_MESSAGE_CHARS,
  onChange,
  onStop,
  onSubmit,
  placeholder,
  value,
}: {
  readonly autoFocus?: boolean;
  readonly className?: string;
  readonly disabled?: boolean;
  readonly disabledReason?: string;
  readonly footerStart?: ReactNode;
  readonly isBusy?: boolean;
  readonly isPreparing?: boolean;
  readonly isStopping?: boolean;
  readonly maxLength?: number;
  readonly onChange: (value: string) => void;
  readonly onStop: () => void;
  readonly onSubmit: (value: string) => void | Promise<void>;
  readonly placeholder?: string;
  readonly value: string;
}) {
  const { messages } = useI18n();
  const resolvedPlaceholder = placeholder ?? messages.placeholder;
  const composerId = useId();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const textareaDisabled = disabled || isPreparing;
  const trimmedValue = value.trim();
  const messageLength = getChatMessageLength(trimmedValue);
  const isOverMaxLength = messageLength > maxLength;
  const canSend = !disabled && !isBusy && !isPreparing && trimmedValue.length > 0 && !isOverMaxLength;

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(Math.max(el.scrollHeight, 44), 144)}px`;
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

  const submitValue = useCallback(() => {
    const text = value.trim();
    if (!text || disabled || isBusy || isPreparing || getChatMessageLength(text) > maxLength) {
      return;
    }

    void onSubmit(text);
  }, [disabled, isBusy, isPreparing, maxLength, onSubmit, value]);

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

  const form = (
    <form
      className={cn(
        "min-w-0 rounded-2xl border border-border/90 bg-card/95 shadow-[0_8px_30px_rgba(0,0,0,0.12)] backdrop-blur-xl transition-all focus-within:border-sky-400/60 focus-within:ring-2 focus-within:ring-sky-500/20 dark:bg-card/90 dark:shadow-[0_12px_36px_rgba(0,0,0,0.45)]",
        className,
      )}
      data-chat-composer
      onSubmit={handleSubmit}
    >
      <label className="sr-only" htmlFor={composerId}>
        {resolvedPlaceholder}
      </label>
      <textarea
        autoFocus={autoFocus}
        className="max-h-36 min-h-[44px] w-full resize-none bg-transparent px-3.5 pt-3 pb-1 text-[16px] leading-6 outline-none placeholder:text-muted-foreground/65 disabled:cursor-not-allowed disabled:opacity-60 sm:px-4 sm:text-[15px]"
        data-chat-composer-input
        dir="auto"
        disabled={textareaDisabled}
        enterKeyHint="send"
        id={composerId}
        maxLength={maxLength}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={resolvedPlaceholder}
        ref={textareaRef}
        rows={1}
        value={value}
      />
      <div className="flex min-h-11 items-center justify-between gap-2 px-3 pt-1 pb-2.5 sm:gap-3 sm:px-3.5">
        <div className="flex min-w-0 flex-1 items-center gap-2 overflow-hidden">
          {footerStart ?? (
            <span className="hidden truncate text-[11px] text-muted-foreground/70 sm:inline">
              {messages.keyboardHint}
            </span>
          )}
          {isOverMaxLength ? (
            <span className="shrink-0 text-[11px] font-medium text-destructive">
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
              className="h-9 gap-1.5 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-500 px-3.5 text-xs font-semibold text-white opacity-85"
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
                "h-9 cursor-pointer gap-1.5 rounded-xl px-3.5 text-xs font-semibold transition-all active:scale-[0.97] disabled:cursor-not-allowed disabled:pointer-events-auto",
                canSend
                  ? "bg-gradient-to-r from-sky-500 via-indigo-500 to-emerald-500 text-white shadow-[0_4px_16px_rgba(56,189,248,0.3)] hover:brightness-110"
                  : "border border-border/80 bg-muted/80 text-muted-foreground opacity-80 hover:bg-muted",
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
