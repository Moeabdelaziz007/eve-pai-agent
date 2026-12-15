"use client";

import {
  ArrowRightIcon,
  EllipsisIcon,
  ExternalLinkIcon,
  MessageSquareIcon,
  PanelLeftIcon,
  PlusIcon,
  Trash2Icon,
  XIcon,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useRef } from "react";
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

const activeRowClass = "bg-sky-500/12 text-foreground ring-1 ring-inset ring-sky-500/25 hover:bg-sky-500/16";
const inactiveRowClass = "text-muted-foreground hover:bg-muted/60 hover:text-foreground";

export function ChatSidebar({
  activeChatId,
  className,
  chats,
  hasMoreChats = false,
  isLoadingChats = false,
  isLoadingMore = false,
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
  const authDisabled = !setupStatus.appReady;
  const newSessionActive = activeChatId === null;
  const sentinelRef = useRef<HTMLDivElement | null>(null);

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
        "flex h-full w-64 shrink-0 flex-col border-e border-border bg-card/80 backdrop-blur-xl",
        className,
      )}
    >
      <div className="flex flex-col gap-2 px-3 pt-3 pb-2">
        <div className="flex items-center justify-between gap-2">
          <button
            aria-label={messages.brandName}
            className="flex min-w-0 items-center gap-2.5 rounded-xl px-1.5 py-1 text-start transition-colors hover:bg-muted/60"
            onClick={() => {
              onNewChat();
              onNavigate?.(null);
            }}
            type="button"
          >
            <PaiAgentMark className="shrink-0 shadow-sm" size={28} />
            <div className="min-w-0">
              <div className="truncate text-sm font-semibold tracking-tight text-foreground">
                {messages.brandName}
              </div>
              <div className="truncate font-mono text-[10px] text-muted-foreground">
                pai.axiomid.app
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
        <button
          className={cn(
            "flex h-9 items-center gap-2 rounded-xl border border-border/80 px-3 text-start text-sm font-medium transition-colors",
            newSessionActive
              ? "bg-gradient-to-r from-sky-500/15 to-indigo-500/15 text-foreground border-sky-500/35"
              : "bg-background/60 text-foreground hover:bg-muted/70",
          )}
          onClick={() => {
            onNewChat();
            onNavigate?.(null);
          }}
          type="button"
        >
          <PlusIcon className="size-4 text-sky-500" />
          <span>{messages.newChat}</span>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-2.5 py-2">
        {chats.length ? (
          <div className="space-y-0.5">
            <p className="px-2 pb-1 text-[10px] font-semibold tracking-wider text-muted-foreground/70 uppercase">
              {messages.recentChats}
            </p>
            {chats.map((chat) => {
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
                    className="flex h-9 min-w-0 items-center gap-2 ps-2.5 pe-8 text-sm"
                    href={`/chat/${chat.id}`}
                    onClick={() => onNavigate?.(chat.id)}
                  >
                    <MessageSquareIcon className="size-3.5 shrink-0 opacity-60" />
                    <span className="block truncate" dir="auto">{chat.title}</span>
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
          <p className="px-2.5 py-3 text-xs text-muted-foreground/70">
            {messages.privateHistoryNote}
          </p>
        ) : null}
        {hasMoreChats ? (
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

      <div className="space-y-2 border-t border-border px-2.5 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <a
          className="flex h-8 items-center justify-between rounded-lg border border-border/60 bg-background/50 px-2.5 text-xs text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground"
          href="https://www.axiomid.app"
          rel="noreferrer"
          target="_blank"
        >
          <span>{messages.openAuraOs}</span>
          <ExternalLinkIcon className="size-3.5" />
        </a>
        {viewer ||
        setupStatus.authMode === "open" ||
        setupStatus.authMode === "local-dev" ? (
          <UserMenu
            authMode={setupStatus.authMode}
            viewer={viewer ?? OPEN_GUEST_VIEWER}
          />
        ) : isLoadingChats ? (
          <>
            <AuthDisplayLoggedIn>
              <div className="h-8 rounded-md bg-muted/25" />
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
