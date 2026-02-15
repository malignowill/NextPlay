import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/Header";
import { ToastProvider } from "@/components/ToastProvider";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "NextPlay",
  description: "Seu backlog de jogos",
  manifest: "/manifest.webmanifest",
  themeColor: "#000000",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "NextPlay",
  },
  icons: {
    apple: "/apple-touch-icon.png",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className={[geistSans.variable, geistMono.variable, "antialiased", "min-h-dvh", "bg-black text-white"].join(" ")}>
        {/* background glow (PS/Xbox-ish) */}
        <div className="pointer-events-none fixed inset-0 -z-10">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(99,102,241,0.18),transparent_55%),radial-gradient(ellipse_at_bottom,rgba(16,185,129,0.12),transparent_55%)]" />
          <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(0,0,0,0.35),rgba(0,0,0,0.75),rgba(0,0,0,1))]" />
        </div>

        <ToastProvider>
          <Header />
          <main className="mx-auto max-w-5xl px-4 py-10">{children}</main>
          <footer className="pb-10">
            <div className="mx-auto max-w-5xl px-4 text-xs text-white/35">NextPlay • Backlog first</div>
          </footer>
        </ToastProvider>
      </body>
    </html>
  );
}