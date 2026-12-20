"use client";

import {
  ArrowRightIcon,
  EllipsisIcon,
  MessageSquareIcon,
  PanelLeftIcon,
  PlusIcon,
  SearchIcon,
  Trash2Icon,
  XIcon,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { PaiAgentMark } from "@/app/_components/pai-agent-mark";
import {
  AuthDisplayLoggedIn,
  AuthDisplayLoggedOut,
} from "@/components/auth/auth-display";
import { UserMenu } from "@/components/auth/user-menu";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  OPEN_GUEST_VIEWER,
  type ChatListItem,
  type SetupStatus,
  type Viewer,
} from "@/lib/chat/types";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const activeRowClass = "bg-accent text-foreground ring-1 ring-inset ring-primary/25";
const inactiveRowClass = "text-muted-foreground hover:bg-muted/70 hover:text-foreground";

export function ChatSidebar({
  activeChatId,
  className,
  chats,
  hasMoreChats = false,
  isLoadingChats = false,
  isLoadingMore = false,
  onClearAllChats,
  onCloseMobile,
  onDeleteChat,
  onLoadMoreChats,
  onNavigate,
  onNewChat,
  onSignIn,
  onToggleSidebar,
  setupStatus,
  viewer,
}: {
  readonly activeChatId: string | null;
  readonly className?: string;
  readonly chats: readonly ChatListItem[];
  readonly hasMoreChats?: boolean;
  readonly isLoadingChats?: boolean;
  readonly isLoadingMore?: boolean;
  readonly onClearAllChats?: () => void;
  readonly onCloseMobile?: () => void;
  readonly onDeleteChat: (chatId: string) => void | Promise<void>;
  readonly onLoadMoreChats?: () => void | Promise<void>;
  readonly onNavigate?: (chatId?: string | null) => void;
  readonly onNewChat: () => void;
  readonly onSignIn?: () => void;
  readonly onToggleSidebar?: () => void;
  readonly setupStatus: SetupStatus;
  readonly viewer: Viewer | null;
}) {
  const { messages } = useI18n();
  const [query, setQuery] = useState("");
  const authDisabled = !setupStatus.appReady;
  const newSessionActive = activeChatId === null;
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const filteredChats = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return chats;
    return chats.filter((chat) => chat.title.toLowerCase().includes(q));
  }, [chats, query]);

  useEffect(() => {
    const sentinel = sentinelRef.current;

    if (!sentinel || !hasMoreChats || !onLoadMoreChats) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !isLoadingMore) {
          void onLoadMoreChats();
        }
      },
      { threshold: 0.1 },
    );

    observer.observe(sentinel);

    return () => observer.disconnect();
  }, [hasMoreChats, isLoadingMore, onLoadMoreChats]);

  return (
    <aside
      className={cn(
        "flex h-full w-72 shrink-0 flex-col border-e border-border bg-card",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-2 border-b border-border px-3.5 py-3">
        <button
          aria-label={messages.brandName}
          className="flex min-w-0 items-center gap-2.5 rounded-xl px-1 py-0.5 text-start transition-colors hover:bg-muted/60"
          onClick={() => {
            onNewChat();
            onNavigate?.(null);
          }}
          type="button"
        >
          <PaiAgentMark className="shrink-0 shadow-sm" size={30} />
          <div className="min-w-0 leading-tight">
            <div className="truncate text-sm font-bold tracking-tight text-foreground">
              {messages.brandName}
            </div>
            <div className="truncate text-[11px] text-muted-foreground">
              {messages.workspaceSub}
            </div>
          </div>
        </button>
        {onToggleSidebar ? (
          <Button
            aria-label={messages.closeSidebar}
            className="text-muted-foreground hover:text-foreground"
            onClick={onToggleSidebar}
            size="icon-sm"
            type="button"
            variant="ghost"
          >
            <PanelLeftIcon className="size-4" />
          </Button>
        ) : onCloseMobile ? (
          <Button
            aria-label={messages.closeSidebar}
            className="text-muted-foreground hover:text-foreground"
            onClick={onCloseMobile}
            size="icon-sm"
            type="button"
            variant="ghost"
          >
            <XIcon className="size-4" />
          </Button>
        ) : null}
      </div>

      <div className="space-y-2 px-3 pt-3 pb-2">
        <button
          className={cn(
            "flex h-10 w-full items-center justify-center gap-2 rounded-xl border text-xs font-semibold transition-all",
            newSessionActive
              ? "border-primary/35 bg-gradient-to-r from-primary/14 to-emerald-500/10 text-primary"
              : "border-primary/25 bg-primary/8 text-primary hover:bg-primary/14",
          )}
          onClick={() => {
            onNewChat();
            onNavigate?.(null);
          }}
          type="button"
        >
          <PlusIcon className="size-4" />
          <span>{messages.newChat}</span>
        </button>

        <div className="relative flex items-center">
          <SearchIcon className="pointer-events-none absolute start-2.5 size-3.5 text-muted-foreground" />
          <input
            aria-label={messages.searchChats}
            className="h-9 w-full rounded-xl border border-border bg-[var(--surface-soft)] ps-8 pe-3 text-xs text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-primary"
            onChange={(event) => setQuery(event.target.value)}
            placeholder={messages.searchChats}
            type="search"
            value={query}
          />
        </div>
      </div>

      <div className="flex items-center justify-between px-4 pt-1 pb-1.5 text-[11px] font-semibold text-muted-foreground">
        <span>{messages.recentChats}</span>
        <span className="font-mono">{chats.length}</span>
      </div>

      <div className="flex-1 overflow-y-auto px-2.5 pb-3">
        {filteredChats.length ? (
          <div className="space-y-1">
            {filteredChats.map((chat) => {
              const active = activeChatId === chat.id;

              return (
                <div
                  className={cn(
                    "group/session relative rounded-xl transition-colors",
                    active ? activeRowClass : inactiveRowClass,
                  )}
                  key={chat.id}
                >
                  <Link
                    className="flex h-10 min-w-0 items-center gap-2 ps-2.5 pe-8 text-xs font-medium"
                    href={`/chat/${chat.id}`}
                    onClick={() => onNavigate?.(chat.id)}
                  >
                    <MessageSquareIcon className="size-3.5 shrink-0 opacity-60" />
                    <span className="block truncate" dir="auto">
                      {chat.title}
                    </span>
                    <span className="sr-only">Updated {formatHistoryTime(chat.updatedAt)}</span>
                  </Link>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        aria-label="Chat actions"
                        className="absolute top-1/2 end-1 -translate-y-1/2 opacity-75 transition-opacity hover:bg-muted sm:opacity-0 sm:group-hover/session:opacity-100 focus-visible:opacity-100 data-[state=open]:opacity-100"
                        size="icon-xs"
                        type="button"
                        variant="ghost"
                      >
                        <EllipsisIcon className="size-3.5" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" sideOffset={6}>
                      <DropdownMenuItem
                        onSelect={(event) => {
                          event.preventDefault();
                          void onDeleteChat(chat.id);
                        }}
                        variant="destructive"
                      >
                        <Trash2Icon className="size-4" />
                        {messages.deleteChat}
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              );
            })}
          </div>
        ) : !isLoadingChats ? (
          <p className="px-2.5 py-4 text-center text-xs text-muted-foreground">
            {query.trim() ? messages.noSearchResults : messages.privateHistoryNote}
          </p>
        ) : null}

        {hasMoreChats && !query.trim() ? (
          <div ref={sentinelRef} className="px-2 py-2">
            {isLoadingMore ? (
              <p className="text-xs text-muted-foreground">{messages.loadingMore}</p>
            ) : (
              <button
                className="text-xs text-muted-foreground transition-colors hover:text-foreground"
                onClick={() => void onLoadMoreChats?.()}
                type="button"
              >
                {messages.loadMore}
              </button>
            )}
          </div>
        ) : null}
      </div>

      <div className="space-y-2 border-t border-border bg-[var(--surface-soft)] px-3 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        {viewer ||
        setupStatus.authMode === "open" ||
        setupStatus.authMode === "local-dev" ? (
          <div className="flex items-center justify-between gap-2 rounded-xl border border-border bg-card px-2.5 py-2">
            <div className="flex min-w-0 items-center gap-2">
              <span className="size-2 shrink-0 rounded-full bg-emerald-500 ring-3 ring-emerald-500/20" />
              <div className="min-w-0">
                <span className="block truncate text-[11.5px] font-semibold text-foreground">
                  {setupStatus.authMode === "open"
                    ? messages.pioneerName
                    : viewer?.name ?? messages.localDev}
                </span>
                <span className="block truncate text-[10px] text-muted-foreground">
                  {setupStatus.authMode === "open"
                    ? messages.noLoginStorage
                    : messages.browserStorage}
                </span>
              </div>
            </div>
            {setupStatus.storageMode === "browser" && onClearAllChats && chats.length > 0 ? (
              <button
                aria-label={messages.clearAllChats}
                className="inline-flex size-7 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-destructive/12 hover:text-destructive"
                onClick={() => {
                  if (window.confirm(messages.clearAllConfirm)) {
                    onClearAllChats();
                  }
                }}
                title={messages.clearAllChats}
                type="button"
              >
                <Trash2Icon className="size-3.5" />
              </button>
            ) : (
              <UserMenu
                authMode={setupStatus.authMode}
                viewer={viewer ?? OPEN_GUEST_VIEWER}
              />
            )}
          </div>
        ) : isLoadingChats ? (
          <>
            <AuthDisplayLoggedIn>
              <div className="h-9 rounded-xl bg-muted/40" />
            </AuthDisplayLoggedIn>
            <AuthDisplayLoggedOut>
              <SidebarSignInButton
                authDisabled={false}
                onNavigate={onNavigate}
                onSignIn={onSignIn}
              />
            </AuthDisplayLoggedOut>
          </>
        ) : (
          <SidebarSignInButton
            authDisabled={authDisabled}
            onNavigate={onNavigate}
            onSignIn={onSignIn}
          />
        )}

        <div className="flex flex-wrap gap-x-2.5 gap-y-1 px-0.5 text-[11px] text-muted-foreground">
          <a className="transition-colors hover:text-primary" href="https://www.axiomid.app" rel="noreferrer" target="_blank">
            {messages.footerAxiomId}
          </a>
          <a className="transition-colors hover:text-primary" href="https://camera.axiomid.app" rel="noreferrer" target="_blank">
            {messages.footerAiCamera}
          </a>
          <a className="transition-colors hover:text-primary" href="https://mcp.axiomid.app" rel="noreferrer" target="_blank">
            {messages.footerPaiMcp}
          </a>
          <a className="transition-colors hover:text-primary" href="https://piverify.axiomid.app" rel="noreferrer" target="_blank">
            {messages.footerPiVerify}
          </a>
        </div>
      </div>
    </aside>
  );
}

function SidebarSignInButton({
  authDisabled,
  onNavigate,
  onSignIn,
}: {
  readonly authDisabled: boolean;
  readonly onNavigate?: (chatId?: string | null) => void;
  readonly onSignIn?: () => void;
}) {
  return (
    <button
      className="flex h-8 w-full items-center justify-between rounded-md px-2 text-sm text-muted-foreground transition-colors hover:bg-muted/50 hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50"
      disabled={authDisabled}
      onClick={() => {
        onSignIn?.();
        onNavigate?.();
      }}
      type="button"
    >
      <span className="min-w-0">Sign in</span>
      <ArrowRightIcon className="size-3.5" />
    </button>
  );
}

function formatHistoryTime(value: string) {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}
