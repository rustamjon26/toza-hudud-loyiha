import Link from "next/link";
import type { LatestReportItem } from "@/lib/kpi";
import { t, uz } from "@/lib/i18n/uz";

type LatestReportsFeedProps = {
  reports: LatestReportItem[];
};

function relativeTime(date: Date): string {
  const mins = Math.max(1, Math.round((Date.now() - date.getTime()) / 60_000));
  if (mins < 60) return t(uz.common.minutesAgo, { count: mins });
  return t(uz.common.hoursAgo, { count: Math.round(mins / 60) });
}

function statusChip(status: LatestReportItem["status"]): {
  label: string;
  className: string;
} {
  if (status === "OPEN" || status === "REOPENED") {
    return {
      label: uz.status.NEW,
      className: "bg-blue-100 text-blue-700",
    };
  }
  if (status === "ASSIGNED" || status === "IN_PROGRESS") {
    return {
      label: uz.status.IN_PROGRESS,
      className: "bg-amber-100 text-amber-700",
    };
  }
  if (status === "RESOLVED") {
    return {
      label: uz.status.RESOLVED,
      className: "bg-primary-fixed/40 text-primary",
    };
  }
  return {
    label: uz.status[status],
    className: "bg-surface-container text-on-surface-variant",
  };
}

export function LatestReportsFeed({ reports }: LatestReportsFeedProps) {
  const newCount = reports.filter(
    (r) => r.status === "OPEN" || r.status === "REOPENED",
  ).length;

  return (
    <section className="flex flex-col rounded-xl border border-surface-container bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-surface-container p-4">
        <h3 className="text-headline-md text-on-surface">
          {uz.dashboard.latestReports}
        </h3>
        {newCount > 0 ? (
          <span className="rounded-full bg-primary-container px-2 py-0.5 text-label-sm text-on-primary-container">
            {t(uz.dashboard.newCount, { count: newCount })}
          </span>
        ) : null}
      </div>

      <div className="max-h-[400px] flex-grow space-y-2 overflow-y-auto p-2">
        {reports.length === 0 ? (
          <p className="py-8 text-center text-body-md text-on-surface-variant">
            {uz.common.empty}
          </p>
        ) : (
          reports.map((report) => {
            const chip = statusChip(report.status);
            return (
              <Link
                key={report.id}
                href={`/reports/${report.id}`}
                className="group flex cursor-pointer gap-3 rounded-lg border border-transparent p-3 transition-colors hover:border-outline-variant/20 hover:bg-surface-container-low"
              >
                <div className="h-14 w-14 flex-shrink-0 overflow-hidden rounded-lg bg-surface-container">
                  <div className="flex h-full w-full items-center justify-center bg-surface-container-high text-primary">
                    <span className="material-symbols-outlined">image</span>
                  </div>
                </div>
                <div className="min-w-0 flex-grow">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="w-40 truncate text-label-md text-on-surface">
                      {report.address ?? report.publicId}
                    </h4>
                    <span className="whitespace-nowrap text-label-sm text-on-surface-variant">
                      {relativeTime(report.createdAt)}
                    </span>
                  </div>
                  <p className="line-clamp-1 text-body-md text-on-surface-variant">
                    {report.publicId}
                    {report.mahallaName ? ` · ${report.mahallaName}` : ""}
                  </p>
                  <div className="mt-1 flex items-center gap-2">
                    <span
                      className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase ${chip.className}`}
                    >
                      {chip.label}
                    </span>
                  </div>
                </div>
              </Link>
            );
          })
        )}
      </div>

      <Link
        href="/reports"
        className="border-t border-surface-container p-4 text-center text-label-md text-primary transition-colors hover:bg-surface-container-low"
      >
        {uz.dashboard.viewAllReports}
      </Link>
    </section>
  );
}
