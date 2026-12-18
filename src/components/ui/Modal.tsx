"use client";

import { useEffect, useRef, ReactNode } from "react";
import { Button } from "./Button";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  danger?: boolean;
}

export function Modal({ open, onClose, title, children, footer, danger }: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      if (!dialog.open) dialog.showModal();
    } else {
      if (dialog.open) dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const handleCancel = (e: Event) => {
      e.preventDefault();
      onClose();
    };
    dialog.addEventListener("cancel", handleCancel);
    return () => dialog.removeEventListener("cancel", handleCancel);
  }, [onClose]);

  if (!open) return null;

  return (
    <dialog
      ref={dialogRef}
      className="fixed inset-0 z-50 m-auto max-w-md w-[calc(100%-2rem)] rounded-[18px] bg-bg-card p-0 shadow-soft border border-border-soft backdrop:bg-text-main/20"
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
    >
      <div className="p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3 mb-4">
          <h2
            className={`text-lg font-semibold ${danger ? "text-danger-soft" : "text-text-main"}`}
          >
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="touch-target rounded-full p-1 text-text-muted hover:bg-bg-subtle"
            aria-label="關閉"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="text-text-main text-sm leading-relaxed">{children}</div>
        {footer && <div className="mt-6 flex flex-wrap gap-2 justify-end">{footer}</div>}
      </div>
    </dialog>
  );
}
