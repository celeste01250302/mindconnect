"use client";

import { ButtonHTMLAttributes } from "react";

interface ChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  selected?: boolean;
  size?: "sm" | "md";
}

export function Chip({
  className = "",
  selected = false,
  size = "md",
  children,
  ...props
}: ChipProps) {
  const sizeCls = size === "sm" ? "px-3 py-1.5 text-xs min-h-[36px]" : "px-4 py-2 text-sm min-h-[44px]";
  return (
    <button
      type="button"
      className={`inline-flex items-center justify-center rounded-full border transition-colors touch-target ${sizeCls} ${
        selected
          ? "bg-purple-primary text-white border-purple-primary"
          : "bg-bg-card text-text-main border-border-soft hover:border-purple-primary/40 hover:bg-purple-light/50"
      } ${className}`}
      aria-pressed={selected}
      {...props}
    >
      {children}
    </button>
  );
}
