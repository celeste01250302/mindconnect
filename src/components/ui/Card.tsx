import { HTMLAttributes } from "react";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  padding?: "sm" | "md" | "lg";
}

const paddingMap = {
  sm: "p-4",
  md: "p-5 sm:p-6",
  lg: "p-6 sm:p-8",
};

export function Card({
  className = "",
  padding = "md",
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={`bg-bg-card rounded-[18px] shadow-soft border border-border-soft/60 ${paddingMap[padding]} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
