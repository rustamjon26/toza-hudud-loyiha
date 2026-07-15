import Link from "next/link";
import { uz } from "@/lib/i18n/uz";

export function MiniMapPlaceholder() {
  return (
    <section className="flex flex-col overflow-hidden rounded-xl border border-surface-container bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-surface-container bg-white p-4">
        <h3 className="text-headline-md text-on-surface">{uz.dashboard.mapTitle}</h3>
        <Link
          href="/map"
          className="flex items-center gap-1 text-label-md text-primary hover:underline"
        >
          {uz.dashboard.openFullMap}
          <span className="material-symbols-outlined text-[16px]">open_in_new</span>
        </Link>
      </div>
      <div className="relative h-[400px] bg-surface-dim">
        <div
          className="h-full w-full opacity-80"
          style={{
            background:
              "linear-gradient(145deg, #d8e3fb 0%, #cfdaf2 40%, #abffbf33 100%)",
          }}
        />
        <div className="absolute left-4 top-4 space-y-2 rounded-lg border border-outline-variant/30 bg-white/90 p-3 shadow-md backdrop-blur-md">
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-primary ring-2 ring-primary/20" />
            <span className="text-label-sm">{uz.dashboard.legendClean}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 animate-pulse rounded-full bg-error ring-2 ring-error/20" />
            <span className="text-label-sm">{uz.dashboard.legendNew}</span>
          </div>
        </div>
        <div className="absolute left-1/3 top-1/2 flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-primary text-white shadow-lg">
          <span
            className="material-symbols-outlined text-[18px]"
            style={{ fontVariationSettings: "'FILL' 1" }}
          >
            local_shipping
          </span>
        </div>
        <div className="absolute bottom-1/4 right-1/3 flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-primary text-white shadow-lg">
          <span
            className="material-symbols-outlined text-[18px]"
            style={{ fontVariationSettings: "'FILL' 1" }}
          >
            local_shipping
          </span>
        </div>
      </div>
    </section>
  );
}
