"use client";

import { ButtonHTMLAttributes } from "react";
import clsx from "clsx";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "outline";
};

export function Button({ className, variant = "primary", children, ...props }: Props) {
  return (
    <button
      className={clsx(
        "rounded-lg px-4 py-2 text-sm font-semibold transition-transform duration-150",
        variant === "primary"
          ? "bg-accent-blue text-white hover:scale-105"
          : "border border-white/10 bg-white/5 text-gray-200 hover:bg-white/10",
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}
