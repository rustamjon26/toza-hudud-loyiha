"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ReportStatusPill } from "@/components/reports/ReportStatusPill";
import { SeverityChip } from "@/components/reports/SeverityChip";
import { formatRelativeUz, t } from "@/lib/format";
import type { ReportListItem, ReportsListResponse } from "@/lib/reports/types";
import { uz } from "@/lib/i18n/uz";

type StatusTab = "all" | "open" | "in_progress" | "resolved" | "rejected";

type MahallaOption = { id: string; name: string };

function severityStripe(severity: ReportListItem["severity"]): string {
  if (severity === "LARGE") return "border-error";
  if (severity === "MEDIUM") return "border-secondary";
  if (severity === "SMALL") return "border-primary";
  return "border-outline-variant";
}

export function ReportsListPage() {
  const [tab, setTab] = useState<StatusTab>("all");
  const [mahallaId, setMahallaId] = useState("");
  const [severity, setSeverity] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [q, setQ] = useState("");
  const [qDebounced, setQDebounced] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const [data, setData] = useState<ReportsListResponse | null>(null);
  const [mahallas, setMahallas] = useState<MahallaOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<Set<string>>(new Set());

  useEffect(() => {
    const id = window.setTimeout(() => setQDebounced(q.trim()), 300);
    return () => window.clearTimeout(id);
  }, [q]);

  useEffect(() => {
    void fetch("/api/mahallas")
      .then(async (res) => {
        if (!res.ok) return;
        const json = (await res.json()) as { items: MahallaOption[] };
        setMahallas(json.items);
      })
      .catch(() => undefined);
  }, []);

  const queryString = useMemo(() => {
    const params = new URLSearchParams();
    params.set("page", String(page));
    params.set("pageSize", String(pageSize));
    params.set("tab", tab);
    if (mahallaId) params.set("mahallaId", mahallaId);
    if (severity) params.set("severity", severity);
    if (dateFrom) params.set("dateFrom", dateFrom);
    if (dateTo) params.set("dateTo", dateTo);
    if (qDebounced) params.set("q", qDebounced);
    return params.toString();
  }, [page, tab, mahallaId, severity, dateFrom, dateTo, qDebounced]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/reports?${queryString}`);
      if (!res.ok) {
        throw new Error(uz.reports.error);
      }
      const json = (await res.json()) as ReportsListResponse;
      setData(json);
      setSelected(new Set());
    } catch {
      setError(uz.reports.error);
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
  }, [tab, mahallaId, severity, dateFrom, dateTo, qDebounced]);

  const counts = data?.counts ?? {
    all: 0,
    open: 0,
    in_progress: 0,
    resolved: 0,
    rejected: 0,
  };

  const tabs: { id: StatusTab; label: string; count: number }[] = [
    { id: "all", label: uz.reports.tabAll, count: counts.all },
    { id: "open", label: uz.reports.tabOpen, count: counts.open },
    {
      id: "in_progress",
      label: uz.reports.tabInProgress,
      count: counts.in_progress,
    },
    { id: "resolved", label: uz.reports.tabResolved, count: counts.resolved },
    { id: "rejected", label: uz.reports.tabRejected, count: counts.rejected },
  ];

  const items = data?.items ?? [];
  const total = data?.total ?? 0;
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  const allChecked =
    items.length > 0 && items.every((item) => selected.has(item.id));

  function toggleAll() {
    if (allChecked) {
      setSelected(new Set());
      return;
    }
    setSelected(new Set(items.map((i) => i.id)));
  }

  function toggleOne(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <div className="mx-auto max-w-[1600px] space-y-stack-lg">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <h2 className="text-display-lg font-bold text-on-surface">
              {uz.reports.title}
            </h2>
            <span className="rounded-full bg-surface-container-highest px-3 py-1 text-label-md font-bold text-primary">
              {t(uz.reports.totalBadge, { count: counts.all })}
            </span>
          </div>
          <p className="text-body-md text-on-surface-variant">
            {uz.reports.subtitle}
          </p>
        </div>
        {data?.canWrite ? (
          <button
            type="button"
            className="flex items-center gap-2 rounded-xl bg-primary px-6 py-3 font-bold text-on-primary shadow-sm transition-all hover:shadow-md active:scale-95"
          >
            <span className="material-symbols-outlined">add_circle</span>
            {uz.reports.newReport}
          </button>
        ) : (
          <p className="text-sm text-on-surface-variant">{uz.common.readOnly}</p>
        )}
      </div>

      <div className="space-y-4 rounded-2xl border border-outline-variant bg-surface p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex rounded-xl bg-surface-container-low p-1">
            {tabs.map((item) => {
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`rounded-lg px-4 py-2 text-label-md transition-all ${
                    active
                      ? "bg-white font-bold text-primary shadow-sm"
                      : "font-medium text-on-surface-variant hover:text-on-surface"
                  }`}
                >
                  {item.label}{" "}
                  <span className={`ml-1 ${active ? "opacity-60" : ""}`}>
                    {item.count}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="flex items-center gap-2 rounded-xl border border-outline-variant px-4 py-2 text-body-md font-medium hover:bg-surface-container-low"
            >
              <span className="material-symbols-outlined text-[20px]">
                filter_list
              </span>
              {uz.reports.filters}
            </button>
            <button
              type="button"
              className="flex items-center gap-2 rounded-xl border border-outline-variant px-4 py-2 text-body-md font-medium hover:bg-surface-container-low"
            >
              <span className="material-symbols-outlined text-[20px]">
                file_download
              </span>
              {uz.reports.export}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
          <div className="relative">
            <label className="absolute -top-2 left-3 z-10 bg-surface px-1 text-[10px] font-bold uppercase text-outline">
              {uz.common.mahalla}
            </label>
            <select
              className="w-full appearance-none rounded-xl border border-outline-variant bg-surface px-3 py-3 text-body-md focus:border-primary focus:ring-2 focus:ring-primary"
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
          <div className="relative">
            <label className="absolute -top-2 left-3 z-10 bg-surface px-1 text-[10px] font-bold uppercase text-outline">
              {uz.common.severity}
            </label>
            <select
              className="w-full appearance-none rounded-xl border border-outline-variant bg-surface px-3 py-3 text-body-md focus:border-primary focus:ring-2 focus:ring-primary"
              value={severity}
              onChange={(e) => setSeverity(e.target.value)}
            >
              <option value="">{uz.reports.allSeverities}</option>
              <option value="LARGE">{uz.reports.severityLarge}</option>
              <option value="MEDIUM">{uz.reports.severityMedium}</option>
              <option value="SMALL">{uz.reports.severitySmall}</option>
            </select>
          </div>
          <div className="relative">
            <label className="absolute -top-2 left-3 z-10 bg-surface px-1 text-[10px] font-bold uppercase text-outline">
              {uz.reports.dateRange}
            </label>
            <div className="flex items-center gap-2 rounded-xl border border-outline-variant bg-surface px-3 py-2">
              <input
                type="date"
                className="w-full border-0 bg-transparent text-body-md focus:ring-0"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
              />
              <span className="text-outline">–</span>
              <input
                type="date"
                className="w-full border-0 bg-transparent text-body-md focus:ring-0"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
              />
            </div>
          </div>
          <div className="relative">
            <span className="material-symbols-outlined absolute left-3 top-3 text-outline">
              search
            </span>
            <input
              className="w-full rounded-xl border border-outline-variant bg-surface py-3 pl-10 pr-4 text-body-md focus:border-primary focus:ring-2 focus:ring-primary"
              placeholder={uz.reports.searchShort}
              value={q}
              onChange={(e) => setQ(e.target.value)}
              aria-label={uz.reports.searchPlaceholder}
            />
          </div>
        </div>
      </div>

      {selected.size > 0 ? (
        <div className="flex items-center justify-between rounded-2xl border border-primary bg-primary-container px-6 py-4 text-on-primary-container shadow-lg">
          <div className="flex items-center gap-4">
            <span className="text-headline-md font-bold">
              {t(uz.reports.selected, { count: selected.size })}
            </span>
            <div className="h-6 w-px bg-on-primary-container/20" />
            <button
              type="button"
              className="flex items-center gap-2 rounded-lg px-3 py-2 hover:bg-white/10"
            >
              <span className="material-symbols-outlined">group_add</span>
              <span className="text-label-md">{uz.reports.bulkAssign}</span>
            </button>
            <button
              type="button"
              className="flex items-center gap-2 rounded-lg px-3 py-2 hover:bg-white/10"
            >
              <span className="material-symbols-outlined">archive</span>
              <span className="text-label-md">{uz.reports.bulkArchive}</span>
            </button>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="rounded-xl bg-white px-4 py-2 text-label-md font-bold text-primary"
            >
              {uz.reports.bulkApply}
            </button>
            <button
              type="button"
              className="rounded-full p-2 hover:bg-white/10"
              onClick={() => setSelected(new Set())}
              aria-label={uz.common.close}
            >
              <span className="material-symbols-outlined">close</span>
            </button>
          </div>
        </div>
      ) : null}

      <div className="overflow-hidden rounded-2xl border border-outline-variant bg-surface shadow-sm">
        {loading ? (
          <div className="flex items-center justify-center gap-3 p-16 text-on-surface-variant">
            <span className="material-symbols-outlined animate-spin">
              progress_activity
            </span>
            {uz.reports.loading}
          </div>
        ) : error ? (
          <div className="flex flex-col items-center gap-3 p-16 text-center">
            <p className="text-body-md text-error">{error}</p>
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
            <span className="material-symbols-outlined text-4xl">inbox</span>
            <p>{uz.reports.empty}</p>
          </div>
        ) : (
          <div className="custom-scrollbar overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead className="border-b border-outline-variant bg-surface-container-low">
                <tr>
                  <th className="w-12 p-4 text-center">
                    <input
                      type="checkbox"
                      className="cursor-pointer rounded border-outline-variant text-primary focus:ring-primary"
                      checked={allChecked}
                      onChange={toggleAll}
                      aria-label={uz.reports.bulkApply}
                    />
                  </th>
                  <th className="p-4 text-label-md uppercase tracking-wider text-outline">
                    {uz.reports.colReport}
                  </th>
                  <th className="p-4 text-label-md uppercase tracking-wider text-outline">
                    {uz.reports.colAddress}
                  </th>
                  <th className="p-4 text-label-md uppercase tracking-wider text-outline">
                    {uz.reports.colSeverity}
                  </th>
                  <th className="p-4 text-label-md uppercase tracking-wider text-outline">
                    {uz.reports.colStatus}
                  </th>
                  <th className="p-4 text-label-md uppercase tracking-wider text-outline">
                    {uz.reports.colAssigned}
                  </th>
                  <th className="p-4 text-label-md uppercase tracking-wider text-outline">
                    {uz.reports.colTime}
                  </th>
                  <th className="w-16 p-4" />
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {items.map((row) => {
                  const resolved = row.status === "RESOLVED";
                  return (
                    <tr
                      key={row.id}
                      className={`report-row cursor-pointer border-l-4 bg-white transition-all hover:bg-surface-container-low ${severityStripe(
                        row.severity,
                      )}`}
                      onClick={() => {
                        window.location.href = `/reports/${row.id}`;
                      }}
                    >
                      <td
                        className="p-4 text-center"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <input
                          type="checkbox"
                          className="cursor-pointer rounded border-outline-variant text-primary focus:ring-primary"
                          checked={selected.has(row.id)}
                          onChange={() => toggleOne(row.id)}
                        />
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div
                            className={`h-12 w-12 overflow-hidden rounded-lg border border-outline-variant bg-surface-container ${
                              resolved ? "grayscale" : ""
                            }`}
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={row.photoBefore}
                              alt=""
                              className="h-full w-full object-cover"
                            />
                          </div>
                          <div>
                            <p
                              className={`text-body-md font-bold ${
                                resolved
                                  ? "text-outline line-through"
                                  : "text-on-surface"
                              }`}
                            >
                              #{row.publicId}
                            </p>
                            {row.duplicateCount > 1 ? (
                              <span className="mt-0.5 inline-flex items-center rounded bg-surface-container-highest px-1.5 py-0.5 text-[10px] font-bold text-on-surface-variant">
                                {t(uz.reports.duplicates, {
                                  count: row.duplicateCount,
                                })}
                              </span>
                            ) : null}
                          </div>
                        </div>
                      </td>
                      <td className="p-4">
                        <p
                          className={`text-body-md font-medium ${
                            resolved ? "text-outline" : ""
                          }`}
                        >
                          {row.address ?? "—"}
                        </p>
                        <p className="text-label-sm text-outline">
                          {row.mahalla?.name ?? "—"}
                        </p>
                      </td>
                      <td className="p-4">
                        {row.severity ? (
                          <SeverityChip
                            severity={row.severity}
                            pulse={
                              row.severity === "LARGE" &&
                              (row.status === "OPEN" ||
                                row.status === "REOPENED")
                            }
                            muted={resolved}
                          />
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className="p-4">
                        <ReportStatusPill status={row.status} />
                      </td>
                      <td className="p-4">
                        {row.assignedVehicle ? (
                          <div
                            className={`flex items-center gap-2 ${
                              resolved ? "opacity-60" : ""
                            }`}
                          >
                            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-secondary text-[10px] font-bold text-white">
                              {row.assignedVehicle.plateNumber.slice(0, 2)}
                            </div>
                            <span className="text-label-sm font-medium">
                              {row.assignedVehicle.plateNumber}
                            </span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2">
                            <span className="material-symbols-outlined text-[20px] text-outline">
                              local_shipping
                            </span>
                            <span className="text-label-sm italic text-outline">
                              {uz.reports.unassigned}
                            </span>
                          </div>
                        )}
                      </td>
                      <td className="p-4">
                        <p
                          className={`text-label-sm font-medium ${
                            resolved ? "text-outline" : ""
                          }`}
                        >
                          {formatRelativeUz(row.createdAt)}
                        </p>
                      </td>
                      <td
                        className="relative p-4"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="row-actions flex gap-1">
                          <Link
                            href={`/map?lat=${row.lat}&lng=${row.lng}`}
                            className="rounded-lg p-2 hover:bg-primary-container hover:text-on-primary-container"
                            title={uz.reports.viewOnMap}
                          >
                            <span className="material-symbols-outlined text-[20px]">
                              map
                            </span>
                          </Link>
                          <Link
                            href={`/reports/${row.id}`}
                            className="rounded-lg p-2 hover:bg-primary-container hover:text-on-primary-container"
                            title={uz.reports.viewDetails}
                          >
                            <span className="material-symbols-outlined text-[20px]">
                              visibility
                            </span>
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {!loading && !error && total > 0 ? (
          <div className="flex items-center justify-between border-t border-outline-variant px-4 py-3 text-sm text-on-surface-variant">
            <span>
              {t(uz.reports.showing, { total, from, to })}
            </span>
            <div className="flex items-center gap-2">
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
      </div>
    </div>
  );
}
