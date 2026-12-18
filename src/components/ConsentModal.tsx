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
      <ul className="space-y-2 text-sm text-text-main list-disc pl-4">
        <li>{t("consent.p1")}</li>
        <li>{t("consent.p2")}</li>
        <li>{t("consent.p3")}</li>
        <li>{t("consent.p4")}</li>
        <li>{t("consent.p5")}</li>
      </ul>
    </Modal>
  );
}
