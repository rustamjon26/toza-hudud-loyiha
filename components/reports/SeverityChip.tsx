"use client";

import type { Severity } from "@prisma/client";
import { uz } from "@/lib/i18n/uz";

const STYLES: Record<Severity, string> = {
  LARGE: "bg-error-container text-on-error-container",
  MEDIUM: "bg-secondary-container text-on-secondary-container",
  SMALL: "bg-primary-fixed-dim text-on-primary-fixed-variant",
};

type Props = {
  severity: Severity;
  pulse?: boolean;
  muted?: boolean;
};

export function SeverityChip({ severity, pulse = false, muted = false }: Props) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-label-md font-bold ${STYLES[severity]} ${
        muted ? "opacity-60" : ""
      }`}
    >
      {severity === "LARGE" ? (
        <span
          className={`h-2 w-2 rounded-full bg-error ${pulse ? "animate-pulse" : ""}`}
        />
      ) : null}
      {uz.severity[severity]}
    </span>
  );
}
