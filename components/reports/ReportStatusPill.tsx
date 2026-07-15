"use client";

import type { ReportStatus } from "@prisma/client";
import { uz } from "@/lib/i18n/uz";

const STYLES: Record<ReportStatus, string> = {
  OPEN: "bg-surface-container-high text-on-surface-variant border-outline-variant",
  ASSIGNED: "bg-secondary/10 text-secondary border-secondary/20",
  IN_PROGRESS: "bg-secondary/10 text-secondary border-secondary/20",
  RESOLVED: "bg-primary/10 text-primary border-primary/20",
  REJECTED: "bg-error/10 text-error border-error/20",
  REOPENED: "bg-tertiary/10 text-tertiary border-tertiary/20",
  ARCHIVED: "bg-outline/10 text-outline border-outline/20",
};

type Props = {
  status: ReportStatus;
};

export function ReportStatusPill({ status }: Props) {
  return (
    <span
      className={`inline-flex items-center rounded-lg border px-3 py-1 text-label-md font-bold ${STYLES[status]}`}
    >
      {uz.status[status]}
    </span>
  );
}
