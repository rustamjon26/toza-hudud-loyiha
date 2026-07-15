import type { ReportStatus } from "@prisma/client";
import { uz } from "@/lib/i18n/uz";

const STATUS_STYLES: Record<ReportStatus, string> = {
  OPEN: "bg-tertiary-container/15 text-tertiary border-tertiary/20",
  ASSIGNED: "bg-secondary-container/25 text-secondary border-secondary/20",
  IN_PROGRESS: "bg-secondary-container/25 text-secondary border-secondary/20",
  RESOLVED: "bg-primary-container/15 text-primary border-primary/20",
  REJECTED: "bg-outline/10 text-outline border-outline/20",
  REOPENED: "bg-tertiary-container/15 text-tertiary border-tertiary/20",
  ARCHIVED: "bg-outline/10 text-outline border-outline/20",
};

type StatusPillProps = {
  status: ReportStatus;
  className?: string;
};

export function StatusPill({ status, className = "" }: StatusPillProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${STATUS_STYLES[status]} ${className}`}
    >
      {uz.status[status]}
    </span>
  );
}
