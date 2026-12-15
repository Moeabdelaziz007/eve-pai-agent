"use client";

import type { ReactNode } from "react";

export function TemplateFooterLinks() {
  return (
    <footer className="flex shrink-0 flex-wrap items-center justify-center gap-x-2 gap-y-1 px-2 pt-2 text-center text-[11px] leading-4 text-muted-foreground/75 sm:text-xs">
      <span className="font-medium text-foreground/80">PAI Agent</span>
      <span>·</span>
      <FooterLink href="https://www.axiomid.app">AxiomID</FooterLink>
      <span>·</span>
      <FooterLink href="https://camera.axiomid.app">AI Camera</FooterLink>
      <span>·</span>
      <FooterLink href="https://mcp.axiomid.app">PAI MCP</FooterLink>
      <span>·</span>
      <FooterLink href="https://piverify.axiomid.app">PiVerify</FooterLink>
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
