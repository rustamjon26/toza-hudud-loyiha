"use client";

import { formatClock } from "@/lib/format";
import { eventLabel } from "@/lib/reports/eventLabels";
import type { ReportEventDto } from "@/lib/reports/types";
import { uz } from "@/lib/i18n/uz";

type Props = {
  events: ReportEventDto[];
  waiting?: boolean;
  compact?: boolean;
};

function metaVehicle(meta: unknown): string | null {
  if (!meta || typeof meta !== "object") return null;
  const plate = (meta as { plateNumber?: unknown }).plateNumber;
  if (typeof plate === "string") return plate;
  const vehicleId = (meta as { vehicleId?: unknown }).vehicleId;
  if (typeof vehicleId === "string") return vehicleId.slice(0, 8);
  return null;
}

function metaReason(meta: unknown): string | null {
  if (!meta || typeof meta !== "object") return null;
  const reason = (meta as { reason?: unknown }).reason;
  return typeof reason === "string" ? reason : null;
}

export function ReportTimeline({ events, waiting = false, compact = false }: Props) {
  return (
    <div className={compact ? "" : "rounded-xl bg-white p-6 shadow-sm"}>
      {!compact ? (
        <h3 className="mb-6 text-headline-md font-semibold text-on-surface">
          {uz.reportDetail.timeline}
        </h3>
      ) : null}
      <div className="relative space-y-8 before:absolute before:bottom-2 before:left-[11px] before:top-2 before:w-[2px] before:bg-outline-variant">
        {events.map((ev) => {
          const vehicle = metaVehicle(ev.meta);
          const reason = metaReason(ev.meta);
          return (
            <div key={ev.id} className="relative z-10 flex items-start gap-4">
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary ring-4 ring-white">
                <span className="material-symbols-outlined text-[14px] text-on-primary">
                  check
                </span>
              </div>
              <div>
                <p className="text-label-md font-semibold text-on-surface">
                  {eventLabel(ev.type)}
                  {vehicle ? (
                    <span className="ml-1 rounded bg-surface-container-high px-2 py-0.5 text-primary">
                      ({vehicle})
                    </span>
                  ) : null}
                </p>
                <p className="text-xs text-on-surface-variant">
                  {formatClock(ev.createdAt)}
                  {reason ? ` — ${reason}` : ""}
                </p>
              </div>
            </div>
          );
        })}
        {waiting ? (
          <div className="relative z-10 flex items-start gap-4">
            <div className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-outline-variant bg-surface-container-highest ring-4 ring-white">
              <span className="h-2 w-2 animate-pulse rounded-full bg-outline-variant" />
            </div>
            <div>
              <p className="text-label-md font-semibold text-on-surface-variant">
                {uz.reportDetail.eventWaiting}
              </p>
              <p className="text-xs italic text-outline-variant">
                {uz.status.IN_PROGRESS}...
              </p>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
