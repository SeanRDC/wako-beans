import type { Metadata, Viewport } from "next";
import { Onest, Unbounded } from "next/font/google";
import type { ReactNode } from "react";
import { Bar } from "@/components/Bar";
import { Drawer } from "@/components/cart/Drawer";
import { Cursor } from "@/components/Cursor";
import { Foot } from "@/components/Foot";
import { Notice } from "@/components/Notice";
import { Providers } from "@/components/Providers";
import { Scrollbar } from "@/components/Scrollbar";
import "@/styles/base.css";
import "@/styles/type.css";
import "@/styles/controls.css";
import "@/styles/plain.css";
import "@/styles/sheet.css";

const unbounded = Unbounded({ subsets: ["latin"], weight: ["800"], variable: "--font-unbounded", display: "swap" });
const onest = Onest({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-onest", display: "swap" });

// Vercel sets this to the live address; locally the sharing picture resolves against localhost.
const site = process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(site),
  openGraph: { type: "website", siteName: "Wako Beans", images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "Five Wako Beans bags in a row" }] },
  twitter: { card: "summary_large_image" },
  title: { default: "Wako Beans — five Philippine coffees, roasted every Tuesday", template: "%s — Wako Beans" },
  description:
    "Five bags from five heights of the Philippines, covering all four coffee species: arabica, robusta, excelsa and liberica. A portfolio concept by Sean Rhani Dela Cruz.",
};

export const viewport: Viewport = {
  themeColor: "#9c1220",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${unbounded.variable} ${onest.variable}`} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
        <a className="skip" href="#main">
          Skip to the content
        </a>
        <Providers>
          <Bar />
          <main id="main">{children}</main>
          <Foot />
          <Drawer />
          <Scrollbar />
          <Cursor />
          <Notice />
        </Providers>
        <div className="sheet" aria-hidden="true" />
      </body>
    </html>
  );
}
