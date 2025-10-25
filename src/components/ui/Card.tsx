"use client";

import { ReactNode } from "react";
import clsx from "clsx";

type CardProps = {
  title?: string;
  className?: string;
  action?: ReactNode;
  children: ReactNode;
};

export function Card({ title, action, className, children }: CardProps) {
  return (
    <div
      className={clsx(
        "rounded-xl border border-white/10 bg-surface-100/80 p-6 backdrop-blur",
        className
      )}
    >
      {(title || action) && (
        <div className="mb-4 flex items-center justify-between">
          {title && <h3 className="text-sm font-semibold uppercase tracking-wide text-gray-400">{title}</h3>}
          {action}
        </div>
      )}
      {children}
    </div>
  );
}
