import type { ReportStatus } from "@prisma/client";

export class InvalidTransitionError extends Error {
  readonly code = "INVALID_TRANSITION" as const;
  readonly from: ReportStatus;
  readonly to: ReportStatus;

  constructor(from: ReportStatus, to: ReportStatus) {
    super(`Invalid report transition: ${from} → ${to}`);
    this.name = "InvalidTransitionError";
    this.from = from;
    this.to = to;
  }
}

const ALLOWED: Record<ReportStatus, readonly ReportStatus[]> = {
  OPEN: ["ASSIGNED", "REJECTED"],
  ASSIGNED: ["IN_PROGRESS", "REJECTED"],
  IN_PROGRESS: ["RESOLVED"],
  RESOLVED: ["REOPENED", "ARCHIVED"],
  REJECTED: ["ARCHIVED", "REOPENED"],
  REOPENED: ["ASSIGNED", "REJECTED"],
  ARCHIVED: ["REOPENED"],
};

export function canTransition(from: ReportStatus, to: ReportStatus): boolean {
  return ALLOWED[from].includes(to);
}

/** Pure state machine — returns next status or throws InvalidTransitionError. */
export function transitionReportStatus(
  from: ReportStatus,
  to: ReportStatus,
): ReportStatus {
  if (!canTransition(from, to)) {
    throw new InvalidTransitionError(from, to);
  }
  return to;
}

export function allowedNextStatuses(from: ReportStatus): readonly ReportStatus[] {
  return ALLOWED[from];
}
