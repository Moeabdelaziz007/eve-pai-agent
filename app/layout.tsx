import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, IBM_Plex_Sans_Arabic } from "next/font/google";
import type { ReactNode } from "react";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { AuthDisplayPreHydrationHead } from "@/components/auth/auth-display";
import { ThemeProvider } from "@/components/theme-provider";
import { TooltipProvider } from "@/components/ui/tooltip";
import { LanguageProvider } from "@/lib/i18n";
import "./globals.css";

const title = "PAI Agent — PAI Universe Sovereign AI | وكيل PAI";
const description =
  "Sovereign multilingual (EN/AR/ZH/HI) AI Agent workspace for PAI Universe, AxiomID, and Pi Network on pai.axiomid.app — live DeepSeek V4.1 Flash streaming, vision upload, live voice mode, fast, free, no login required.";

function resolveMetadataBase() {
  const configuredUrl =
    process.env.NEXT_PUBLIC_SITE_URL ??
    process.env.VERCEL_PROJECT_PRODUCTION_URL ??
    process.env.VERCEL_URL;

  if (!configuredUrl) {
    return new URL("https://pai.axiomid.app");
  }

  return new URL(configuredUrl.startsWith("http") ? configuredUrl : `https://${configuredUrl}`);
}

const geistSans = Geist({
  subsets: ["latin"],
  variable: "--font-geist-sans",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
});

const ibmPlexArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-arabic",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0c1018" },
    { media: "(prefers-color-scheme: light)", color: "#f4f6fb" },
  ],
};

export const metadata: Metadata = {
  metadataBase: resolveMetadataBase(),
  title: {
    default: title,
    template: "%s | PAI Agent",
  },
  description,
  applicationName: "PAI Agent",
  category: "technology",
  keywords: [
    "PAI Agent",
    "PAI Universe",
    "AxiomID",
    "AuraOS",
    "Pi Network",
    "DeepSeek V4.1 Flash",
    "Arabic AI",
    "Sovereign AI",
    "وكيل PAI",
  ],
  authors: [{ name: "PAI Universe", url: "https://www.axiomid.app" }],
  creator: "PAI Universe",
  publisher: "PAI Universe",
  manifest: "/manifest.webmanifest",
  alternates: {
    canonical: "https://pai.axiomid.app",
  },
  appleWebApp: {
    capable: true,
    title: "PAI Agent",
    statusBarStyle: "black-translucent",
  },
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
    shortcut: ["/icon.svg"],
    apple: [{ url: "/apple-icon", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    title,
    description,
    siteName: "PAI Agent",
    type: "website",
    url: "https://pai.axiomid.app",
    locale: "en_US",
    alternateLocale: ["ar_SA", "zh_CN", "hi_IN"],
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "PAI Agent — Sovereign AI Workspace on pai.axiomid.app",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/opengraph-image"],
  },
};

const themeScript = `
(() => {
  try {
    const savedTheme = window.localStorage.getItem("pai-agent:theme");
    const theme = savedTheme === "dark" || savedTheme === "light"
      ? savedTheme
      : (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    const root = document.documentElement;
    root.classList.remove("dark", "light");
    root.classList.add(theme);
    root.dataset.theme = theme;
    root.style.colorScheme = theme;
    const savedLang = window.localStorage.getItem("pai-agent:locale");
    const navLang = (navigator.language || "").toLowerCase();
    const lang = savedLang === "ar" || savedLang === "en" || savedLang === "zh" || savedLang === "hi"
      ? savedLang
      : navLang.startsWith("ar")
        ? "ar"
        : navLang.startsWith("zh")
          ? "zh"
          : navLang.startsWith("hi")
            ? "hi"
            : "en";
    root.lang = lang;
    root.dir = lang === "ar" ? "rtl" : "ltr";
  } catch {
    const root = document.documentElement;
    root.classList.add("dark");
    root.dataset.theme = "dark";
    root.style.colorScheme = "dark";
  }
})();
`;

export default function RootLayout({ children }: { readonly children: ReactNode }) {
  return (
    <html
      className={`${geistSans.variable} ${geistMono.variable} ${ibmPlexArabic.variable}`}
      lang="en"
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} id="theme-init" />
        <AuthDisplayPreHydrationHead />
      </head>
      <body className="antialiased">
        <ThemeProvider>
          <LanguageProvider>
            <TooltipProvider>{children}</TooltipProvider>
          </LanguageProvider>
        </ThemeProvider>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
