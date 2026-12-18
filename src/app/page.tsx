"use client";

import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { useMemo } from "react";
import { useLanguage } from "@/lib/i18n/LanguageContext";

export default function HomePage() {
  const { t, reminders } = useLanguage();

  const reminder = useMemo(() => {
    const day = new Date().getDate();
    return reminders[day % reminders.length];
  }, [reminders]);

  const cards = [
    { title: t("home.card1.title"), desc: t("home.card1.desc"), href: "/decode", emoji: "💬" },
    { title: t("home.card2.title"), desc: t("home.card2.desc"), href: "/emotion", emoji: "🫧" },
    { title: t("home.card3.title"), desc: t("home.card3.desc"), href: "/reply", emoji: "✉️" },
    { title: t("home.card4.title"), desc: t("home.card4.desc"), href: "/growth", emoji: "🌱" },
  ];

  return (
    <div className="space-y-10">
      <section className="text-center pt-4 sm:pt-8">
        <h1 className="font-handwriting text-2xl sm:text-3xl md:text-[2rem] text-text-main leading-relaxed mb-4">
          {t("home.hero1")}
          <br />
          {t("home.hero2")}
        </h1>
        <p className="text-text-muted text-base sm:text-lg max-w-xl mx-auto leading-relaxed">
          {t("home.sub1")}
          <br className="hidden sm:block" />
          {t("home.sub2")}
        </p>
      </section>

      <section>
        <div className="bg-bg-subtle rounded-[18px] px-5 py-4 border border-border-soft/50">
          <p className="text-xs text-text-muted mb-1.5 tracking-wide">
            {t("home.reminderLabel")}
          </p>
          <p className="font-handwriting text-base sm:text-lg text-purple-text">
            {reminder}
          </p>
        </div>
      </section>

      <section>
        <h2 className="text-sm font-medium text-text-muted mb-4 tracking-wide">
          {t("home.fromWhere")}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {cards.map((card) => (
            <Link key={card.href} href={card.href} className="group">
              <Card className="h-full transition-shadow group-hover:shadow-[0_8px_28px_rgba(56,51,62,0.08)] group-hover:border-purple-primary/20">
                <div className="flex items-start gap-3">
                  <span className="text-2xl" aria-hidden>
                    {card.emoji}
                  </span>
                  <div>
                    <h3 className="font-medium text-text-main mb-1 group-hover:text-purple-text transition-colors">
                      {card.title}
                    </h3>
                    <p className="text-sm text-text-muted leading-relaxed">{card.desc}</p>
                  </div>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      <section className="text-center pt-2 pb-4">
        <p className="font-handwriting text-purple-text/80 text-base">{t("home.tagline")}</p>
        <p className="text-xs text-text-muted mt-2 tracking-wide">{t("home.taglineEn")}</p>
      </section>
    </div>
  );
}
