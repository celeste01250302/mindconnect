"use client";

import { useEffect, useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { getAISettings, saveAISettings } from "@/lib/ai/settings";
import { useLanguage } from "@/lib/i18n/LanguageContext";

interface Props {
  open: boolean;
  onClose: () => void;
  onSaved?: () => void;
}

export function AISettingsModal({ open, onClose, onSaved }: Props) {
  const { t } = useLanguage();
  const [key, setKey] = useState("");
  const [hasKey, setHasKey] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    if (!open) return;
    getAISettings().then((s) => {
      setHasKey(Boolean(s.apiKey));
      setKey("");
      setMsg("");
    });
  }, [open]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const patch: { apiKey?: string } = {};
      if (key.trim()) patch.apiKey = key.trim();
      await saveAISettings(patch);
      setHasKey(Boolean((await getAISettings()).apiKey));
      setKey("");
      setMsg(t("aiSettings.saved"));
      onSaved?.();
    } finally {
      setSaving(false);
    }
  };

  const handleClear = async () => {
    setSaving(true);
    try {
      await saveAISettings({ apiKey: "" });
      setHasKey(false);
      setKey("");
      setMsg(t("aiSettings.cleared"));
      onSaved?.();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={t("aiSettings.title")}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            {t("common.cancel")}
          </Button>
          {hasKey && (
            <Button variant="danger" onClick={handleClear} loading={saving}>
              {t("aiSettings.clear")}
            </Button>
          )}
          <Button onClick={handleSave} loading={saving} disabled={!key.trim() && !hasKey}>
            {t("aiSettings.save")}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        {/* How to get free key */}
        <div className="rounded-[16px] border border-border-soft bg-bg-subtle px-4 py-3">
          <p className="text-sm font-medium text-purple-text mb-2">
            {t("aiSettings.guideTitle")}
          </p>
          <ol className="list-decimal pl-5 space-y-1.5 text-sm text-text-main">
            <li>
              {t("aiSettings.guide1")}{" "}
              <a
                href="https://aistudio.google.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-purple-primary underline underline-offset-2"
              >
                aistudio.google.com
              </a>
            </li>
            <li>{t("aiSettings.guide2")}</li>
            <li>{t("aiSettings.guide3")}</li>
          </ol>
          <a
            href="https://aistudio.google.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex mt-3 text-sm font-medium text-purple-primary underline underline-offset-2 touch-target"
          >
            {t("aiSettings.guideLink")} →
          </a>
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-text-main">
            {t("aiSettings.keyLabel")}
            {hasKey && (
              <span className="ml-2 text-xs font-normal text-fact-text">● saved</span>
            )}
          </label>
          <input
            type="password"
            autoComplete="off"
            value={key}
            onChange={(e) => setKey(e.target.value)}
            placeholder={hasKey ? "••••••••••••" : t("aiSettings.keyPlaceholder")}
            className="w-full rounded-[16px] border border-border-soft bg-bg-card px-4 py-3 text-sm text-text-main focus:outline-none focus:ring-2 focus:ring-purple-primary/40"
          />
          <p className="text-xs text-text-muted">{t("aiSettings.keyHint")}</p>
          {msg && <p className="text-xs text-fact-text">{msg}</p>}
        </div>
      </div>
    </Modal>
  );
}
