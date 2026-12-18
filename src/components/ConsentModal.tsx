"use client";

import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { useLanguage } from "@/lib/i18n/LanguageContext";

interface ConsentModalProps {
  open: boolean;
  onAccept: () => void;
  onDecline: () => void;
}

export function ConsentModal({ open, onAccept, onDecline }: ConsentModalProps) {
  const { t } = useLanguage();

  return (
    <Modal
      open={open}
      onClose={onDecline}
      title={t("consent.title")}
      footer={
        <>
          <Button variant="ghost" onClick={onDecline}>
            {t("consent.decline")}
          </Button>
          <Button onClick={onAccept}>{t("consent.accept")}</Button>
        </>
      }
    >
      <div className="space-y-4">
        <ul className="space-y-2 text-sm text-text-main list-disc pl-4">
          <li>{t("consent.p1")}</li>
          <li>{t("consent.p2")}</li>
          <li>{t("consent.p3")}</li>
          <li>{t("consent.p4")}</li>
          <li>{t("consent.p5")}</li>
        </ul>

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
        </div>
      </div>
    </Modal>
  );
}
