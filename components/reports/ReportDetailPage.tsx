"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ReportTimeline } from "@/components/reports/ReportTimeline";
import type { ReportDetail, VehicleOption } from "@/lib/reports/types";
import { t } from "@/lib/format";
import { uz } from "@/lib/i18n/uz";
import type { ReportStatus } from "@prisma/client";

const StaticReportMap = dynamic(
  () =>
    import("@/components/reports/StaticReportMap").then(
      (m) => m.StaticReportMap,
    ),
  { ssr: false },
);

type Props = { reportId: string };

function canGo(from: ReportStatus, to: ReportStatus): boolean {
  const map: Record<ReportStatus, ReportStatus[]> = {
    OPEN: ["ASSIGNED", "REJECTED"],
    ASSIGNED: ["IN_PROGRESS", "REJECTED"],
    IN_PROGRESS: ["RESOLVED"],
    RESOLVED: ["REOPENED", "ARCHIVED"],
    REJECTED: ["ARCHIVED", "REOPENED"],
    REOPENED: ["ASSIGNED", "REJECTED"],
    ARCHIVED: ["REOPENED"],
  };
  return map[from].includes(to);
}

export function ReportDetailPage({ reportId }: Props) {
  const [report, setReport] = useState<ReportDetail | null>(null);
  const [canWrite, setCanWrite] = useState(false);
  const [vehicles, setVehicles] = useState<VehicleOption[]>([]);
  const [vehicleId, setVehicleId] = useState("");
  const [rejectOpen, setRejectOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/reports/${reportId}`);
      if (res.status === 404) {
        setError(uz.reportDetail.notFound);
        setReport(null);
        return;
      }
      if (!res.ok) throw new Error("fail");
      const json = (await res.json()) as {
        report: ReportDetail;
        canWrite: boolean;
      };
      setReport(json.report);
      setCanWrite(json.canWrite);
      if (json.report.assignedVehicle?.id) {
        setVehicleId(json.report.assignedVehicle.id);
      }
    } catch {
      setError(uz.reportDetail.error);
      setReport(null);
    } finally {
      setLoading(false);
    }
  }, [reportId]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    void fetch("/api/vehicles")
      .then(async (res) => {
        if (!res.ok) return;
        const json = (await res.json()) as { items: VehicleOption[] };
        setVehicles(json.items);
      })
      .catch(() => undefined);
  }, []);

  async function patch(body: Record<string, string>) {
    setBusy(true);
    setActionError(null);
    try {
      const res = await fetch(`/api/reports/${reportId}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
      });
      const json = (await res.json()) as {
        report?: ReportDetail;
        error?: string;
      };
      if (!res.ok || !json.report) {
        setActionError(json.error ?? uz.reportDetail.actionError);
        return;
      }
      setReport(json.report);
      setRejectOpen(false);
      setRejectReason("");
    } catch {
      setActionError(uz.reportDetail.actionError);
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-3 p-16 text-on-surface-variant">
        <span className="material-symbols-outlined animate-spin">
          progress_activity
        </span>
        {uz.reportDetail.loading}
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="flex flex-col items-center gap-3 p-16 text-center">
        <p className="text-body-md text-error">{error ?? uz.reportDetail.notFound}</p>
        <Link href="/reports" className="text-primary underline">
          {uz.reportDetail.back}
        </Link>
      </div>
    );
  }

  const waiting =
    report.status === "ASSIGNED" || report.status === "IN_PROGRESS";
  const canAssign =
    canWrite && canGo(report.status, "ASSIGNED");
  const canReject = canWrite && canGo(report.status, "REJECTED");
  const canReopen = canWrite && canGo(report.status, "REOPENED");
  const canArchive = canWrite && canGo(report.status, "ARCHIVED");
  const canStart = canWrite && canGo(report.status, "IN_PROGRESS");
  const canResolve = canWrite && canGo(report.status, "RESOLVED");

  const aiText = report.wasteType
    ? `${uz.wasteType[report.wasteType]}${
        report.aiConfidence
          ? `, ${(report.aiConfidence * 100).toFixed(0)}%`
          : ""
      }, ${uz.reportDetail.aiConfirmed}${report.aiVerifiedBefore ? " ✓" : ""}`
    : uz.reportDetail.aiFallback;

  return (
    <div className="mx-auto max-w-[1200px] space-y-stack-lg">
      <div className="flex items-center gap-3">
        <Link
          href="/reports"
          className="rounded-full p-2 text-on-surface-variant hover:bg-surface-container-low"
          aria-label={uz.reportDetail.back}
        >
          <span className="material-symbols-outlined">arrow_back</span>
        </Link>
        <div className="flex flex-1 flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-stack-md">
            <h2 className="text-headline-lg font-semibold text-primary">
              #{report.publicId}
            </h2>
            <span className="flex items-center gap-1 rounded-full bg-secondary-container px-3 py-1 text-label-md font-semibold text-on-secondary-container">
              <span className="h-2 w-2 rounded-full bg-secondary" />
              {uz.status[report.status]}
            </span>
            {report.severity === "LARGE" ? (
              <span className="rounded-full bg-error-container px-3 py-1 text-label-md font-semibold text-on-error-container">
                {uz.reportDetail.largePile}
              </span>
            ) : report.severity ? (
              <span className="rounded-full bg-surface-container-high px-3 py-1 text-label-md font-semibold">
                {uz.severity[report.severity]}
              </span>
            ) : null}
          </div>
          {report.duplicateCount > 1 ? (
            <span className="flex items-center gap-2 rounded-full bg-surface-container-high px-4 py-2 text-label-md text-on-surface-variant">
              <span className="material-symbols-outlined text-[18px]">group</span>
              {t(uz.reportDetail.duplicateCitizens, {
                count: report.duplicateCount,
              })}
            </span>
          ) : null}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-gutter lg:grid-cols-12">
        <div className="space-y-gutter lg:col-span-7">
          <div className="grid grid-cols-1 gap-4 rounded-xl bg-white p-4 shadow-sm md:grid-cols-2">
            <div className="space-y-2">
              <span className="text-label-md uppercase tracking-wider text-outline-variant">
                {uz.reportDetail.before}
              </span>
              <div className="relative aspect-square overflow-hidden rounded-lg">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={report.photoBefore}
                  alt=""
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
            <div className="space-y-2">
              <span className="text-label-md uppercase tracking-wider text-outline-variant">
                {uz.reportDetail.after}
              </span>
              {report.photoAfter ? (
                <div className="relative aspect-square overflow-hidden rounded-lg">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={report.photoAfter}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                </div>
              ) : (
                <div className="flex aspect-square flex-col items-center justify-center space-y-3 rounded-lg border-2 border-dashed border-outline-variant bg-surface p-6 text-center">
                  <span className="material-symbols-outlined text-[48px] text-outline-variant">
                    add_a_photo
                  </span>
                  <p className="text-body-md text-on-surface-variant">
                    {uz.reportDetail.afterEmpty}
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-start gap-4 rounded-xl border border-primary/20 bg-primary/5 p-6">
            <div className="rounded-lg bg-primary-container p-2 text-on-primary-container">
              <span className="material-symbols-outlined">auto_awesome</span>
            </div>
            <div className="flex-1">
              <h3 className="mb-1 text-headline-md font-semibold text-primary">
                {uz.reportDetail.aiTitle}
              </h3>
              <p className="text-body-lg text-on-surface-variant">{aiText}</p>
            </div>
          </div>
        </div>

        <div className="space-y-gutter lg:col-span-5">
          <ReportTimeline events={report.events} waiting={waiting} />
          <StaticReportMap
            lat={report.lat}
            lng={report.lng}
            address={report.address}
          />
        </div>
      </div>

      {actionError ? (
        <p className="text-sm text-error">{actionError}</p>
      ) : null}

      {canWrite ? (
        <div className="flex flex-col items-stretch justify-end gap-stack-md border-t border-outline-variant pt-8 sm:flex-row sm:items-center">
          {canReject ? (
            <button
              type="button"
              disabled={busy}
              onClick={() => setRejectOpen((v) => !v)}
              className="w-full rounded-xl px-8 py-3 text-label-md font-semibold text-error transition-colors hover:bg-error/5 sm:w-auto"
            >
              {uz.reportDetail.reject}
            </button>
          ) : null}

          {canReopen ? (
            <button
              type="button"
              disabled={busy}
              onClick={() => void patch({ action: "reopen" })}
              className="w-full rounded-xl border border-primary px-8 py-3 text-label-md font-semibold text-primary hover:bg-primary/5 sm:w-auto"
            >
              {uz.reportDetail.reopen}
            </button>
          ) : null}

          {canArchive ? (
            <button
              type="button"
              disabled={busy}
              onClick={() => void patch({ action: "archive" })}
              className="w-full rounded-xl border border-outline-variant px-8 py-3 text-label-md font-semibold sm:w-auto"
            >
              {uz.reportDetail.archive}
            </button>
          ) : null}

          {canStart ? (
            <button
              type="button"
              disabled={busy}
              onClick={() => void patch({ action: "start_progress" })}
              className="w-full rounded-xl border border-secondary px-8 py-3 text-label-md font-semibold text-secondary sm:w-auto"
            >
              {uz.reportDetail.startProgress}
            </button>
          ) : null}

          {canResolve ? (
            <button
              type="button"
              disabled={busy}
              onClick={() => void patch({ action: "resolve" })}
              className="w-full rounded-xl bg-primary px-8 py-3 text-label-md font-semibold text-on-primary sm:w-auto"
            >
              {uz.reportDetail.markResolved}
            </button>
          ) : null}

          {canAssign ? (
            <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
              <select
                className="rounded-xl border border-outline-variant px-4 py-3 text-body-md"
                value={vehicleId}
                onChange={(e) => setVehicleId(e.target.value)}
              >
                <option value="">{uz.reportDetail.selectVehicle}</option>
                {vehicles.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.plateNumber} — {v.driverName}
                  </option>
                ))}
              </select>
              <button
                type="button"
                disabled={busy || !vehicleId}
                onClick={() =>
                  void patch({ action: "assign", vehicleId })
                }
                className="rounded-xl bg-primary px-12 py-3 text-label-md font-semibold text-on-primary shadow-lg shadow-primary/20 transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50"
              >
                {uz.reportDetail.assignSubmit}
              </button>
            </div>
          ) : null}
        </div>
      ) : (
        <p className="border-t border-outline-variant pt-6 text-sm text-on-surface-variant">
          {uz.common.readOnly}
        </p>
      )}

      {rejectOpen ? (
        <div className="rounded-xl border border-error/20 bg-error/5 p-4 space-y-3">
          <label className="block text-label-md font-bold text-error">
            {uz.reportDetail.rejectReason}
          </label>
          <textarea
            className="w-full rounded-xl border border-outline-variant p-3 text-body-md"
            rows={3}
            placeholder={uz.reportDetail.rejectPlaceholder}
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
          />
          <button
            type="button"
            disabled={busy || !rejectReason.trim()}
            onClick={() =>
              void patch({ action: "reject", reason: rejectReason })
            }
            className="rounded-xl bg-error px-6 py-2 text-sm font-semibold text-white disabled:opacity-50"
          >
            {uz.reportDetail.confirmReject}
          </button>
        </div>
      ) : null}
    </div>
  );
}
