import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AppShell } from "@/components/AppShell";

export const metadata: Metadata = {
  title: "MindConnect｜別急著多想，先理解再回應",
  description:
    "幫助人分辨事實與猜測、減少人際內耗的心理整理工具。Understand the message. Find your peace.",
  applicationName: "MindConnect",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#FAF8F5",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-Hant">
      <body className="min-h-dvh flex flex-col bg-bg-page text-text-main antialiased">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
