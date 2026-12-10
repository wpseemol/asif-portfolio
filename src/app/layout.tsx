import type { Metadata } from "next";
import { Suspense } from "react";
import { Syne, Manrope } from "next/font/google";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { ThemeProvider } from "@/components/ThemeProvider";
import StoreProvider from "@/store/StoreProvider";
import "./globals.css";

const syne = Syne({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
});

const manrope = Manrope({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: {
    default: "Asif Iqbol Suzon — Graphic Design, Video & Content",
    template: "%s · Asif Iqbol Suzon",
  },
  description:
    "Portfolio of Asif Iqbol Suzon — graphic designer, video editor, and content creator for companies.",
};

const themeInitScript = `
(function(){
  try {
    var stored = localStorage.getItem('asif-theme');
    var theme = stored === 'light' || stored === 'dark'
      ? stored
      : (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    var root = document.documentElement;
    root.dataset.theme = theme;
    root.classList.remove('light','dark');
    root.classList.add(theme);
    root.style.colorScheme = theme;
  } catch (e) {
    document.documentElement.dataset.theme = 'dark';
    document.documentElement.classList.add('dark');
  }
})();
`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${syne.variable} ${manrope.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="flex min-h-full flex-col font-[family-name:var(--font-body)]">
        <Suspense fallback={null}>
          <StoreProvider>
            <ThemeProvider>
              <SiteHeader />
              <main className="flex-1">{children}</main>
              <SiteFooter />
            </ThemeProvider>
          </StoreProvider>
        </Suspense>
      </body>
    </html>
  );
}
