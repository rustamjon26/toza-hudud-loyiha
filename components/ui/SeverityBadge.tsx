import type { Severity } from "@prisma/client";
import { uz } from "@/lib/i18n/uz";

const SEVERITY_STYLES: Record<Severity, string> = {
  SMALL: "bg-primary/10 text-primary",
  MEDIUM: "bg-secondary-container/30 text-secondary",
  LARGE: "bg-tertiary/10 text-tertiary",
};

type SeverityBadgeProps = {
  severity: Severity;
  className?: string;
};

export function SeverityBadge({ severity, className = "" }: SeverityBadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold ${SEVERITY_STYLES[severity]} ${className}`}
    >
      {uz.severity[severity]}
    </span>
  );
}
