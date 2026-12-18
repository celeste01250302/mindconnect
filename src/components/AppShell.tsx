"use client";

import { LanguageProvider, useLanguage } from "@/lib/i18n/LanguageContext";
import { Navbar } from "@/components/Navbar";

function Footer() {
  const { t } = useLanguage();
  return (
    <footer className="w-full border-t border-border-soft bg-bg-subtle/50">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 text-center text-sm text-text-muted">
        <p className="mb-1">{t("footer.line1")}</p>
        <p>{t("footer.line2")}</p>
      </div>
    </footer>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <LanguageProvider>
      <Navbar />
      <main className="flex-1 w-full max-w-3xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {children}
      </main>
      <Footer />
    </LanguageProvider>
  );
}
