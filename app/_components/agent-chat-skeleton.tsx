import {
  ArrowUpIcon,
  MenuIcon,
  PanelLeftIcon,
  PlusIcon,
} from "lucide-react";
import { PaiAgentMark } from "@/app/_components/pai-agent-mark";
import { TemplateFooterLinks } from "@/components/chat/template-footer-links";
import { cn } from "@/lib/utils";

const activeRowClass = "bg-muted/50 text-foreground";
const inactiveRowClass = "text-muted-foreground";

export function AgentChatSkeleton({ mode }: { readonly mode: "chat" | "new" }) {
  const isNew = mode === "new";

  return (
    <div
      aria-busy="true"
      aria-label="Loading PAI Agent"
      className="flex h-full min-h-0 w-full overflow-hidden bg-background text-foreground"
      role="status"
    >
      <aside className="hidden h-full w-64 shrink-0 flex-col border-r border-border bg-card/80 md:flex">
        <div className="flex flex-col gap-2 px-3 pt-3 pb-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <PaiAgentMark size={26} />
              <span className="text-sm font-semibold">PAI Agent</span>
            </div>
            <div className="flex size-8 items-center justify-center rounded-md text-muted-foreground/55">
              <PanelLeftIcon className="size-4" />
            </div>
          </div>
          <div
            className={cn(
              "flex h-9 items-center gap-2 rounded-xl border border-border/70 px-3 text-sm",
              isNew ? activeRowClass : inactiveRowClass,
            )}
          >
            <PlusIcon className="size-4 text-sky-500" />
            New chat
          </div>
        </div>

        <div className="flex-1 space-y-2 overflow-y-hidden px-3 py-2">
          {isNew ? null : (
            <>
              <div className="h-9 rounded-xl bg-muted/50" />
              <div className="h-9 rounded-xl bg-muted/25" />
              <div className="h-9 rounded-xl bg-muted/20" />
            </>
          )}
        </div>

        <div className="border-t border-border px-3 py-3">
          <div className="h-8 rounded-lg bg-muted/25" />
        </div>
      </aside>

      <main className="relative flex min-w-0 flex-1 flex-col overflow-hidden">
        <div className="pointer-events-none absolute inset-x-0 top-0 z-30 flex items-start justify-between px-2 py-2 md:px-3">
          <div className="pointer-events-auto flex items-center gap-1">
            <div className="flex size-8 items-center justify-center rounded-md text-muted-foreground md:hidden">
              <MenuIcon className="size-4" />
            </div>
          </div>
        </div>

        <AgentChatContentSkeleton mode={mode} />
        {isNew ? (
          <div className="shrink-0 pb-4 sm:pb-6">
            <TemplateFooterLinks />
          </div>
        ) : null}
      </main>
    </div>
  );
}

export function AgentChatContentSkeleton({ mode }: { readonly mode: "chat" | "new" }) {
  return mode === "new" ? <EmptyChatSkeleton /> : <ConversationSkeleton />;
}

function EmptyChatSkeleton() {
  return (
    <div className="flex min-h-0 flex-1 flex-col pt-12 md:pt-8">
      <div className="flex min-h-0 flex-1 items-center justify-center pb-12 sm:pb-[8vh]">
        <div className="w-full max-w-2xl space-y-6 px-3 sm:space-y-8 sm:px-6">
          <div className="flex flex-col items-center gap-3">
            <PaiAgentMark size={64} />
            <div className="text-2xl font-bold tracking-tight">PAI Agent</div>
          </div>
          <StaticComposerFallback />
        </div>
      </div>
    </div>
  );
}

function ConversationSkeleton() {
  return (
    <>
      <div className="flex h-12 shrink-0 items-center border-b border-border/70 px-12 md:px-4">
        <div className="h-5 w-32 rounded-md bg-muted/35" />
      </div>
      <div className="flex-1 px-4 py-8 sm:px-6">
        <div className="mx-auto flex w-full max-w-2xl animate-pulse flex-col gap-6">
          <div className="ml-auto h-9 w-44 rounded-2xl bg-sky-500/15" />
          <div className="space-y-2.5">
            <div className="h-4 w-32 rounded-md bg-muted/30" />
            <div className="h-5 w-80 max-w-[78vw] rounded-md bg-muted/45" />
            <div className="h-5 w-64 max-w-[64vw] rounded-md bg-muted/35" />
          </div>
        </div>
      </div>
      <div className="mx-auto w-full max-w-2xl shrink-0 px-3 pb-4 sm:px-6 sm:pb-5">
        <StaticComposerFallback />
      </div>
    </>
  );
}

function StaticComposerFallback() {
  return (
    <div
      className="min-w-0 rounded-2xl border border-border/80 bg-card/95 shadow-sm"
      data-chat-composer-skeleton
    >
      <div className="min-h-11 px-3.5 pt-3 pb-1 text-[15px] leading-6 text-muted-foreground/55 sm:px-4">
        Message PAI Agent...
      </div>
      <div className="flex min-h-11 items-center justify-between gap-2 px-3 pt-1 pb-2.5 sm:px-3.5">
        <span className="h-5" />
        <span className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-border/80 bg-muted/80 px-3.5 text-xs font-semibold text-muted-foreground">
          <span>Send</span>
          <ArrowUpIcon className="size-3.5" />
        </span>
      </div>
    </div>
  );
}
