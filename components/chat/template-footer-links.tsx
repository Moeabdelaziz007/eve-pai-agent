"use client";

import type { ReactNode } from "react";
import { useI18n } from "@/lib/i18n";

export function TemplateFooterLinks() {
  const { messages } = useI18n();

  return (
    <footer className="flex shrink-0 flex-wrap items-center justify-center gap-x-2 gap-y-1 px-2 pt-2 text-center text-[11px] leading-4 text-muted-foreground/75 sm:text-xs">
      <span className="font-medium text-foreground/80">{messages.brandName}</span>
      <span>·</span>
      <FooterLink href="https://www.axiomid.app">{messages.footerAxiomId}</FooterLink>
      <span>·</span>
      <FooterLink href="https://camera.axiomid.app">{messages.footerAiCamera}</FooterLink>
      <span>·</span>
      <FooterLink href="https://mcp.axiomid.app">{messages.footerPaiMcp}</FooterLink>
      <span>·</span>
      <FooterLink href="https://piverify.axiomid.app">{messages.footerPiVerify}</FooterLink>
    </footer>
  );
}

function FooterLink({
  children,
  href,
}: {
  readonly children: ReactNode;
  readonly href: string;
}) {
  return (
    <a
      className="underline decoration-border underline-offset-4 transition-colors hover:text-foreground"
      href={href}
      rel="noreferrer"
      target="_blank"
    >
      {children}
    </a>
  );
}
