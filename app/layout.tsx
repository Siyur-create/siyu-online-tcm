import type { Metadata } from "next";
import Link from "next/link";
import { CloudSun } from "lucide-react";
import { BottomNav } from "@/components/BottomNav";
import { FeedbackButton } from "@/components/FeedbackButton";
import "./globals.css";

export const metadata: Metadata = {
  title: "Siyu 的线上中医",
  description: "记录身体信号，温和选择今天的养生方式。",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    title: "线上中医",
    statusBarStyle: "default",
  },
  other: {
    "mobile-web-app-capable": "yes",
    "apple-mobile-web-app-capable": "yes",
    "apple-mobile-web-app-title": "线上中医",
  },
};

const navItems = [
  ["今日", "/"],
  ["趋势", "/trends"],
  ["穴位", "/acupoints"],
  ["说明", "/about"],
];

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN">
      <body>
        <main className="shell">
          <div className="container">
            <header className="topbar">
              <Link className="brand" href="/">
                <span className="brand-mark"><CloudSun size={21} /></span>
                <span>Siyu 的线上中医</span>
              </Link>
              <nav className="nav" aria-label="主要导航">
                {navItems.map(([label, href]) => (
                  <Link href={href} key={href}>{label}</Link>
                ))}
              </nav>
            </header>
            {children}
          </div>
          <FeedbackButton />
          <BottomNav />
        </main>
      </body>
    </html>
  );
}
