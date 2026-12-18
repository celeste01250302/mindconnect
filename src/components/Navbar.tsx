"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import type { Locale } from "@/lib/i18n/messages";

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { t, locale, setLocale, localeLabels } = useLanguage();

  const navItems = [
    { href: "/", label: t("nav.home") },
    { href: "/decode", label: t("nav.decode") },
    { href: "/emotion", label: t("nav.emotion") },
    { href: "/reply", label: t("nav.reply") },
    { href: "/growth", label: t("nav.growth") },
    { href: "/records", label: t("nav.records") },
  ];

  const locales = Object.keys(localeLabels) as Locale[];

  return (
    <header className="sticky top-0 z-40 bg-bg-page/90 backdrop-blur-sm border-b border-border-soft">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-14 gap-2">
          <Link
            href="/"
            className="flex items-center gap-2 font-semibold text-purple-text touch-target shrink-0"
          >
            <span className="text-lg" aria-hidden>
              🌿
            </span>
            <span className="tracking-wide">MindConnect</span>
          </Link>

          <nav className="hidden md:flex items-center gap-1" aria-label="main">
            {navItems.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-3 py-2 rounded-full text-sm transition-colors touch-target ${
                    active
                      ? "bg-purple-light text-purple-text font-medium"
                      : "text-text-muted hover:text-text-main hover:bg-bg-subtle"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-1 shrink-0">
            <div
              className="flex items-center rounded-full border border-border-soft bg-bg-subtle/80 p-0.5"
              role="group"
              aria-label={t("lang.label")}
            >
              {locales.map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => setLocale(l)}
                  className={`px-2 py-1 rounded-full text-[11px] touch-target transition-colors ${
                    locale === l
                      ? "bg-purple-primary text-white"
                      : "text-text-muted hover:text-text-main"
                  }`}
                >
                  {localeLabels[l]}
                </button>
              ))}
            </div>

            <button
              type="button"
              className="md:hidden touch-target flex items-center justify-center rounded-full p-2 text-text-muted hover:bg-bg-subtle"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-label={open ? t("nav.close") : t("nav.menu")}
            >
              {open ? (
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M18 6L6 18M6 6l12 12" />
                </svg>
              ) : (
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              )}
            </button>
          </div>
        </div>

        <nav
          className={`md:hidden overflow-x-auto pb-3 -mx-1 ${open ? "block" : "hidden"}`}
          aria-label="mobile"
        >
          <div className="flex gap-1 min-w-max px-1">
            {navItems.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={`px-3 py-2 rounded-full text-sm whitespace-nowrap transition-colors touch-target ${
                    active
                      ? "bg-purple-light text-purple-text font-medium"
                      : "text-text-muted hover:text-text-main hover:bg-bg-subtle"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        </nav>
      </div>
    </header>
  );
}
