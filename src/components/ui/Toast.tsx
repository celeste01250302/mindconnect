"use client";

import { useEffect } from "react";

interface ToastProps {
  message: string;
  type?: "success" | "error" | "info";
  open: boolean;
  onClose: () => void;
  duration?: number;
}

export function Toast({
  message,
  type = "info",
  open,
  onClose,
  duration = 3000,
}: ToastProps) {
  useEffect(() => {
    if (!open) return;
    const t = setTimeout(onClose, duration);
    return () => clearTimeout(t);
  }, [open, duration, onClose]);

  if (!open) return null;

  const bg =
    type === "success"
      ? "bg-fact-bg text-fact-text border-fact-text/20"
      : type === "error"
        ? "bg-danger-bg text-danger-soft border-danger-soft/30"
        : "bg-purple-light text-purple-text border-purple-primary/20";

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-50 max-w-sm w-[calc(100%-2rem)] px-4 py-3 rounded-full border shadow-soft text-sm text-center ${bg}`}
    >
      {message}
    </div>
  );
}
