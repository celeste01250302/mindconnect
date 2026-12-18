"use client";

import { useLanguage } from "@/lib/i18n/LanguageContext";

interface ModeToggleProps {
  mode: "template" | "remote";
  onChange: (mode: "template" | "remote") => void;
  aiConsented: boolean;
  onRequestConsent: () => void;
  hasKey?: boolean;
  onOpenSettings?: () => void;
}

export function ModeToggle({
  mode,
  onChange,
  aiConsented,
  onRequestConsent,
  hasKey = false,
  onOpenSettings,
}: ModeToggleProps) {
  const { t } = useLanguage();

  const handleAiClick = () => {
    if (!aiConsented) {
      onRequestConsent();
      return;
    }
    if (!hasKey) {
      onOpenSettings?.();
      return;
    }
    onChange("remote");
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={() => onChange("template")}
        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-colors touch-target ${
          mode === "template"
            ? "bg-bg-subtle text-text-muted border border-border-soft"
            : "bg-transparent text-text-muted hover:bg-bg-subtle"
        }`}
      >
        <span aria-hidden>📄</span>
        {t("mode.template")}
      </button>
      <button
        type="button"
        onClick={handleAiClick}
        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-colors touch-target ${
          mode === "remote"
            ? "bg-purple-light text-purple-text border border-ai-sparkle/40"
            : "bg-transparent text-text-muted hover:bg-bg-subtle"
        }`}
      >
        <span aria-hidden>✨</span>
        {t("mode.ai")}
        {mode === "remote" && !hasKey && (
          <span className="ml-1 text-[10px] opacity-70">{t("mode.notConfigured")}</span>
        )}
      </button>
      {onOpenSettings && (
        <button
          type="button"
          onClick={onOpenSettings}
          className="text-[11px] text-purple-text underline-offset-2 hover:underline touch-target px-1"
        >
          {t("aiSettings.open")}
        </button>
      )}
      {mode === "template" && (
        <span className="text-[11px] text-text-muted">{t("mode.localOnly")}</span>
      )}
    </div>
  );
}
