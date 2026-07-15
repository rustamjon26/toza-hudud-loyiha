"use client";

import Link from "next/link";
import { Fragment, useCallback, useEffect, useMemo, useState } from "react";
import { ReportTimeline } from "@/components/reports/ReportTimeline";
import { formatDateUz, hoursBetween, t } from "@/lib/format";
import type { ReportListItem, ReportsListResponse } from "@/lib/reports/types";
import { uz } from "@/lib/i18n/uz";

type MahallaOption = { id: string; name: string };
type VehicleOption = { id: string; plateNumber: string; driverName: string };

export function ArchivePage() {
  const [mahallaId, setMahallaId] = useState("");
  const [vehicleId, setVehicleId] = useState("");
  const [statusFilter, setStatusFilter] = useState<"RESOLVED" | "REJECTED" | "">("");
  const [aiOnly, setAiOnly] = useState(false);
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [page, setPage] = useState(1);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [filtersOpen, setFiltersOpen] = useState(true);
  const pageSize = 10;

  const [data, setData] = useState<ReportsListResponse | null>(null);
  const [mahallas, setMahallas] = useState<MahallaOption[]>([]);
  const [vehicles, setVehicles] = useState<VehicleOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    void Promise.all([
      fetch("/api/mahallas").then(async (res) => {
        if (!res.ok) return;
        const json = (await res.json()) as { items: MahallaOption[] };
        setMahallas(json.items);
      }),
      fetch("/api/vehicles").then(async (res) => {
        if (!res.ok) return;
        const json = (await res.json()) as { items: VehicleOption[] };
        setVehicles(json.items);
      }),
    ]).catch(() => undefined);
  }, []);

  const queryString = useMemo(() => {
    const params = new URLSearchParams();
    params.set("archive", "1");
    params.set("page", String(page));
    params.set("pageSize", String(pageSize));
    if (mahallaId) params.set("mahallaId", mahallaId);
    if (dateFrom) params.set("dateFrom", dateFrom);
    if (dateTo) params.set("dateTo", dateTo);
    // Archive API uses ARCHIVED only; client filters RESOLVED/REJECTED via
    // note: archived items keep prior status in events. For Phase 2 we store
    // as ARCHIVED; filter buttons narrow by last REJECTED/RESOLVED event client-side
    // when statusFilter set — better: allow archive + optional prior. For now
    // list all ARCHIVED; statusFilter filters by presence of matching event.
    return params.toString();
  }, [page, mahallaId, dateFrom, dateTo]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/reports?${queryString}`);
      if (!res.ok) throw new Error("fail");
      const json = (await res.json()) as ReportsListResponse;
      setData(json);
    } catch {
      setError(uz.archive.error);
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [queryString]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    setPage(1);
  }, [mahallaId, dateFrom, dateTo, statusFilter, vehicleId, aiOnly]);

  const rawItems = data?.items ?? [];

  const items = rawItems.filter((row) => {
    if (vehicleId && row.assignedVehicle?.id !== vehicleId) return false;
    if (aiOnly && !row.aiVerifiedBefore) return false;
    if (statusFilter === "RESOLVED") {
      return (
        row.events?.some((e) => e.type === "RESOLVED") ||
        Boolean(row.resolvedAt)
      );
    }
    if (statusFilter === "REJECTED") {
      return row.events?.some((e) => e.type === "REJECTED") ?? false;
    }
    return true;
  });

  const total = data?.total ?? 0;
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  async function reopen(row: ReportListItem) {
    setBusyId(row.id);
    try {
      const res = await fetch(`/api/reports/${row.id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action: "reopen" }),
      });
      if (res.ok) {
        await load();
        setExpanded(null);
      }
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="mx-auto max-w-[1600px] space-y-stack-lg">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <h1 className="text-display-lg font-bold text-on-surface">
            {uz.archive.title}
          </h1>
          <p className="text-body-lg text-on-surface-variant">
            {t(uz.archive.subtitle, { count: total })}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            className="flex items-center gap-3 rounded-xl border border-outline bg-surface-container-lowest px-6 py-2.5 text-label-md font-bold text-on-surface-variant shadow-sm hover:bg-surface-container-high"
            title={uz.archive.exportPdf}
          >
            <span className="material-symbols-outlined text-[20px]">
              file_download
            </span>
            {uz.archive.downloadSelected}
          </button>
        </div>
      </div>

      <div className="space-y-6 rounded-2xl border border-outline-variant bg-surface p-6 shadow-sm">
        <button
          type="button"
          className="flex w-full items-center justify-between"
          onClick={() => setFiltersOpen((v) => !v)}
        >
          <div className="flex items-center gap-3">
            <span className="material-symbols-outlined text-primary">
              filter_list
            </span>
            <h3 className="text-headline-md font-bold">{uz.archive.filterTitle}</h3>
          </div>
          <span className="material-symbols-outlined text-on-surface-variant">
            expand_more
          </span>
        </button>

        {filtersOpen ? (
          <div className="grid grid-cols-1 gap-stack-md md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            <div className="space-y-2">
              <label className="text-label-md font-bold text-on-surface-variant">
                {uz.archive.dateRange}
              </label>
              <div className="flex gap-2 rounded-xl bg-surface-container-low px-3 py-2">
                <input
                  type="date"
                  className="w-full border-0 bg-transparent text-body-md focus:ring-0"
                  value={dateFrom}
                  onChange={(e) => setDateFrom(e.target.value)}
                />
                <input
                  type="date"
                  className="w-full border-0 bg-transparent text-body-md focus:ring-0"
                  value={dateTo}
                  onChange={(e) => setDateTo(e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-label-md font-bold text-on-surface-variant">
                {uz.archive.mahalla}
              </label>
              <select
                className="w-full rounded-xl border-0 bg-surface-container-low px-4 py-3 text-body-md focus:ring-2 focus:ring-primary"
                value={mahallaId}
                onChange={(e) => setMahallaId(e.target.value)}
              >
                <option value="">{uz.reports.allMahallas}</option>
                {mahallas.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-label-md font-bold text-on-surface-variant">
                {uz.archive.status}
              </label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setStatusFilter((s) => (s === "RESOLVED" ? "" : "RESOLVED"))
                  }
                  className={`flex-1 rounded-xl py-3 text-label-md font-bold ${
                    statusFilter === "RESOLVED"
                      ? "bg-primary text-white"
                      : "bg-surface-container-high text-on-surface-variant"
                  }`}
                >
                  {uz.archive.cleaned}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setStatusFilter((s) => (s === "REJECTED" ? "" : "REJECTED"))
                  }
                  className={`flex-1 rounded-xl py-3 text-label-md font-bold ${
                    statusFilter === "REJECTED"
                      ? "bg-primary text-white"
                      : "bg-surface-container-high text-on-surface-variant"
                  }`}
                >
                  {uz.archive.rejected}
                </button>
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-label-md font-bold text-on-surface-variant">
                {uz.archive.vehicle}
              </label>
              <select
                className="w-full rounded-xl border-0 bg-surface-container-low px-4 py-3 text-body-md focus:ring-2 focus:ring-primary"
                value={vehicleId}
                onChange={(e) => setVehicleId(e.target.value)}
              >
                <option value="">{uz.archive.allVehicles}</option>
                {vehicles.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.plateNumber}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-end pb-1">
              <label className="flex cursor-pointer select-none items-center gap-3">
                <input
                  type="checkbox"
                  className="h-5 w-5 rounded border-outline-variant text-primary focus:ring-primary"
                  checked={aiOnly}
                  onChange={(e) => setAiOnly(e.target.checked)}
                />
                <span className="flex items-center gap-1 text-label-md font-bold text-on-surface-variant">
                  <span className="material-symbols-outlined text-[18px] text-secondary">
                    bolt
                  </span>
                  {uz.archive.aiVerified}
                </span>
              </label>
            </div>
          </div>
        ) : null}
      </div>

      <div className="overflow-hidden rounded-2xl border border-outline-variant bg-surface shadow-sm">
        {loading ? (
          <div className="flex items-center justify-center gap-3 p-16 text-on-surface-variant">
            <span className="material-symbols-outlined animate-spin">
              progress_activity
            </span>
            {uz.archive.loading}
          </div>
        ) : error ? (
          <div className="flex flex-col items-center gap-3 p-16">
            <p className="text-error">{error}</p>
            <button
              type="button"
              onClick={() => void load()}
              className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-on-primary"
            >
              {uz.reports.retry}
            </button>
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center gap-2 p-16 text-center text-on-surface-variant">
            <span className="material-symbols-outlined text-5xl">inventory_2</span>
            <p className="text-headline-md font-semibold">{uz.archive.empty}</p>
            <p className="text-body-md">{uz.archive.emptyHint}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-outline-variant bg-surface-container-low">
                  <th className="px-6 py-4 text-label-md font-bold text-on-surface-variant">
                    {uz.archive.colPhoto}
                  </th>
                  <th className="px-6 py-4 text-label-md font-bold text-on-surface-variant">
                    {uz.archive.colIdAddress}
                  </th>
                  <th className="px-6 py-4 text-label-md font-bold text-on-surface-variant">
                    {uz.archive.colMahalla}
                  </th>
                  <th className="px-6 py-4 text-label-md font-bold text-on-surface-variant">
                    {uz.archive.colTime}
                  </th>
                  <th className="px-6 py-4 text-label-md font-bold text-on-surface-variant">
                    {uz.archive.colVisual}
                  </th>
                  <th className="px-6 py-4 text-right text-label-md font-bold text-on-surface-variant">
                    {uz.archive.colActions}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/30">
                {items.map((row) => {
                  const rejected = row.events?.some((e) => e.type === "REJECTED");
                  const closedAt = row.resolvedAt ?? row.createdAt;
                  const hours = hoursBetween(row.createdAt, closedAt);
                  const isOpen = expanded === row.id;
                  return (
                    <Fragment key={row.id}>
                      <tr
                        className="group cursor-pointer transition-all duration-200 hover:bg-surface-container-low/40"
                        onClick={() =>
                          setExpanded((id) => (id === row.id ? null : row.id))
                        }
                      >
                        <td className="px-6 py-4">
                          <div className="h-12 w-16 overflow-hidden rounded-lg bg-surface-container-highest grayscale transition-all group-hover:grayscale-0">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={row.photoAfter ?? row.photoBefore}
                              alt=""
                              className="h-full w-full object-cover"
                            />
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex flex-col">
                            <span className="text-label-md font-bold text-on-surface-variant">
                              #{row.publicId}
                            </span>
                            <span className="text-body-md text-on-surface-variant/80">
                              {row.address ?? "—"}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-body-md font-medium text-on-surface-variant">
                            {row.mahalla?.name ?? "—"}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          {rejected ? (
                            <span className="text-body-md font-bold text-outline">
                              {uz.archive.rejectedLabel}
                            </span>
                          ) : (
                            <div className="flex items-center gap-2">
                              <span className="material-symbols-outlined text-[18px] text-primary">
                                verified
                              </span>
                              <span className="text-body-md font-bold text-primary">
                                {t(uz.archive.closedIn, {
                                  hours: hours.toFixed(1),
                                })}
                              </span>
                            </div>
                          )}
                          <span className="text-[11px] italic text-on-surface-variant opacity-60">
                            {t(uz.archive.closedAt, {
                              date: formatDateUz(closedAt),
                            })}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex gap-1">
                            <div className="rounded-lg border border-outline-variant bg-surface-container-highest p-1.5">
                              <span className="material-symbols-outlined text-on-surface-variant">
                                photo_camera
                              </span>
                            </div>
                            <div className="rounded-lg border border-outline-variant bg-surface-container-highest p-1.5">
                              <span className="material-symbols-outlined text-primary">
                                compare
                              </span>
                            </div>
                          </div>
                        </td>
                        <td
                          className="px-6 py-4 text-right"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {data?.canWrite ? (
                            <button
                              type="button"
                              disabled={busyId === row.id}
                              onClick={() => void reopen(row)}
                              className="rounded-xl border border-primary/20 px-4 py-2 text-label-md font-bold text-primary transition-all hover:bg-primary/10 disabled:opacity-50"
                            >
                              {uz.archive.reopen}
                            </button>
                          ) : (
                            <Link
                              href={`/reports/${row.id}`}
                              className="text-label-md font-bold text-primary"
                            >
                              {uz.reports.viewDetails}
                            </Link>
                          )}
                        </td>
                      </tr>
                      {isOpen ? (
                        <tr className="bg-surface-container-low/50">
                          <td className="p-0" colSpan={6}>
                            <div className="grid grid-cols-1 gap-8 border-x-4 border-primary/20 p-6 md:grid-cols-2">
                              <div>
                                <h4 className="mb-3 text-label-md font-bold uppercase tracking-wider text-outline">
                                  {uz.archive.beforeAfter}
                                </h4>
                                <div className="grid grid-cols-2 gap-3">
                                  <div>
                                    <p className="mb-1 text-[10px] font-bold text-outline">
                                      {uz.archive.before}
                                    </p>
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                      src={row.photoBefore}
                                      alt=""
                                      className="aspect-square w-full rounded-lg object-cover"
                                    />
                                  </div>
                                  <div>
                                    <p className="mb-1 text-[10px] font-bold text-outline">
                                      {uz.archive.after}
                                    </p>
                                    {row.photoAfter ? (
                                      // eslint-disable-next-line @next/next/no-img-element
                                      <img
                                        src={row.photoAfter}
                                        alt=""
                                        className="aspect-square w-full rounded-lg object-cover"
                                      />
                                    ) : (
                                      <div className="flex aspect-square items-center justify-center rounded-lg border border-dashed border-outline-variant text-sm text-outline">
                                        —
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </div>
                              <div>
                                <h4 className="mb-3 text-label-md font-bold uppercase tracking-wider text-outline">
                                  {uz.archive.timeline}
                                </h4>
                                <ReportTimeline
                                  events={row.events ?? []}
                                  compact
                                />
                              </div>
                            </div>
                          </td>
                        </tr>
                      ) : null}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {!loading && !error && total > 0 ? (
          <div className="flex items-center justify-between border-t border-outline-variant px-6 py-3 text-sm text-on-surface-variant">
            <span>{t(uz.archive.showing, { from, to, total })}</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                className="rounded-lg border border-outline-variant px-3 py-1 text-xs font-semibold"
                title={uz.archive.exportPdf}
              >
                {uz.archive.exportPdf}
              </button>
              <button
                type="button"
                className="rounded-lg border border-outline-variant px-3 py-1 text-xs font-semibold"
                title={uz.archive.exportExcel}
              >
                {uz.archive.exportExcel}
              </button>
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="rounded-lg border border-outline-variant px-3 py-1 disabled:opacity-40"
              >
                ‹
              </button>
              <span>
                {page} / {totalPages}
              </span>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="rounded-lg border border-outline-variant px-3 py-1 disabled:opacity-40"
              >
                ›
              </button>
            </div>
          </div>
        ) : null}

        <p className="border-t border-outline-variant px-6 py-3 text-center text-xs text-outline">
          {uz.archive.retention}
        </p>
      </div>
    </div>
  );
}
