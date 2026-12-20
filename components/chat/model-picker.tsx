"use client";

import { CheckIcon, ChevronDownIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { ModelRouteId } from "@/lib/chat/attachments";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

type RouteOption = {
  readonly badge: string;
  readonly desc: string;
  readonly id: ModelRouteId;
  readonly live: boolean;
  readonly name: string;
  readonly tone: "live" | "soon";
};

export function ModelRoutePicker({
  onChange,
  value = "auto",
}: {
  readonly onChange?: (next: ModelRouteId) => void;
  readonly value?: ModelRouteId;
}) {
  const { messages } = useI18n();
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<ModelRouteId>(value);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setSelected(value);
  }, [value]);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (event: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  const options: readonly RouteOption[] = [
    {
      id: "auto",
      name: messages.modelAutoName,
      desc: messages.modelAutoDesc,
      badge: messages.routeLiveCloud,
      tone: "live",
      live: true,
    },
    {
      id: "gemini-cloud",
      name: messages.modelGeminiName,
      desc: messages.modelGeminiDesc,
      badge: messages.liveBadge,
      tone: "live",
      live: true,
    },
    {
      id: "webllm-local",
      name: messages.modelWebLlmName,
      desc: messages.modelWebLlmDesc,
      badge: messages.routeLocalGpu,
      tone: "soon",
      live: false,
    },
    {
      id: "image-gen",
      name: messages.modelImageGenName,
      desc: messages.modelImageGenDesc,
      badge: messages.routeMediaGen,
      tone: "soon",
      live: false,
    },
    {
      id: "video-gen",
      name: messages.modelVideoGenName,
      desc: messages.modelVideoGenDesc,
      badge: messages.routeMediaGen,
      tone: "soon",
      live: false,
    },
  ];

  const current = options.find((opt) => opt.id === selected) ?? options[0]!;

  return (
    <div className="flex min-w-0 items-center gap-2">
      <div className="relative" ref={wrapRef}>
        <button
          aria-expanded={open}
          aria-haspopup="listbox"
          className="inline-flex h-8 max-w-[230px] items-center gap-1.5 rounded-xl border border-border/90 bg-card px-2.5 text-xs font-semibold text-foreground shadow-xs transition-colors hover:bg-muted/60"
          data-pai-model-trigger
          onClick={() => setOpen((prev) => !prev)}
          type="button"
        >
          <span className="truncate">{current.name}</span>
          <span
            className={cn(
              "inline-flex shrink-0 items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-semibold",
              current.tone === "live"
                ? "border border-emerald-500/30 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300"
                : "border border-amber-500/30 bg-amber-500/12 text-amber-700 dark:text-amber-300",
            )}
          >
            {current.live ? messages.liveBadge : messages.soonBadge}
          </span>
          <ChevronDownIcon className={cn("size-3.5 shrink-0 text-muted-foreground transition-transform", open && "rotate-180")} />
        </button>

        {open ? (
          <div
            className="fixed start-3 top-14 z-50 w-[min(336px,calc(100vw-1.5rem))] rounded-2xl border border-border bg-popover p-2 shadow-2xl sm:absolute sm:start-0 sm:top-[calc(100%+8px)]"
            role="listbox"
          >
            <div className="mb-1.5 border-b border-border px-2.5 pt-1 pb-2">
              <div className="text-xs font-bold text-foreground">{messages.modelMenuTitle}</div>
              <div className="mt-0.5 text-[11px] leading-snug text-muted-foreground">
                {messages.modelMenuSub}
              </div>
            </div>
            <div className="space-y-1">
              {options.map((opt) => {
                const isSelected = opt.id === selected;
                return (
                  <button
                    aria-selected={isSelected}
                    className={cn(
                      "flex w-full items-start justify-between gap-2 rounded-xl border px-2.5 py-2 text-start transition-colors",
                      isSelected
                        ? "border-primary/35 bg-accent"
                        : "border-transparent hover:bg-muted/60",
                      !opt.live && "opacity-75",
                    )}
                    key={opt.id}
                    onClick={() => {
                      if (opt.live) {
                        setSelected(opt.id);
                        onChange?.(opt.id);
                      }
                      setOpen(false);
                    }}
                    role="option"
                    type="button"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="truncate text-xs font-semibold text-foreground">
                          {opt.name}
                        </span>
                        {isSelected ? <CheckIcon className="size-3.5 shrink-0 text-primary" /> : null}
                      </div>
                      <p className="mt-0.5 text-[11px] leading-snug text-muted-foreground">
                        {opt.desc}
                      </p>
                    </div>
                    <span
                      className={cn(
                        "shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold",
                        opt.tone === "live"
                          ? "border-emerald-500/30 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300"
                          : "border-amber-500/30 bg-amber-500/12 text-amber-700 dark:text-amber-300",
                      )}
                    >
                      {opt.badge}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}
      </div>

      <div className="hidden items-center gap-1.5 rounded-full border border-border/80 bg-card/85 px-2.5 py-1 text-[11px] text-muted-foreground lg:inline-flex">
        <span className="size-1.5 rounded-full bg-emerald-500" />
        <span className="truncate">{messages.engineActiveLabel}</span>
      </div>
    </div>
  );
}
