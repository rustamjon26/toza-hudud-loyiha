import Link from "next/link";
import { getServerSession } from "next-auth";
import { CriticalAlertBanner } from "@/components/dashboard/CriticalAlertBanner";
import { LatestReportsFeed } from "@/components/dashboard/LatestReportsFeed";
import { MahallaStatusStrip } from "@/components/dashboard/MahallaStatusStrip";
import { MiniMapPlaceholder } from "@/components/dashboard/MiniMapPlaceholder";
import { WeeklyChart } from "@/components/dashboard/WeeklyChart";
import { KpiCard } from "@/components/ui/KpiCard";
import { authOptions } from "@/lib/auth";
import { getDashboardData } from "@/lib/kpi";
import { t, uz } from "@/lib/i18n/uz";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const [session, data] = await Promise.all([
    getServerSession(authOptions),
    getDashboardData(),
  ]);

  const firstName = (session?.user?.name ?? "Admin").split(" ")[0];
  const dateLabel = new Intl.DateTimeFormat("uz-UZ", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());

  return (
    <div className="space-y-gutter">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 className="text-display-lg text-on-surface">
            {t(uz.dashboard.greeting, { name: firstName })}
          </h2>
          <p className="text-body-lg text-on-surface-variant">
            {t(uz.dashboard.todayLine, {
              date: dateLabel,
              district: data.districtName,
            })}
          </p>
        </div>
        <button
          type="button"
          className="flex items-center gap-2 rounded-lg border border-outline-variant bg-white px-4 py-2 text-label-md transition-colors hover:bg-surface-container-low"
        >
          <span className="material-symbols-outlined text-[18px]">
            calendar_today
          </span>
          {uz.dashboard.exportReport}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-stack-lg md:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          label={uz.dashboard.kpiOpen}
          value={data.kpi.openCount}
          icon="pending_actions"
          tone="critical"
          delta="12%"
          deltaTone="down"
        />
        <KpiCard
          label={uz.dashboard.kpiCleanedToday}
          value={data.kpi.resolvedTodayCount}
          icon="task_alt"
          tone="success"
          delta="8%"
          deltaTone="up"
        />
        <KpiCard
          label={uz.dashboard.kpiAvgResponse}
          value={
            <>
              {data.kpi.avgResponseHours}{" "}
              <span className="text-headline-md text-on-surface-variant">
                {uz.dashboard.kpiAvgResponseUnit}
              </span>
            </>
          }
          icon="schedule"
          tone="default"
        />
        <KpiCard
          label={uz.dashboard.kpiOnlineVehicles}
          value={
            <>
              {data.kpi.onlineVehicles}
              <span className="text-headline-md text-on-surface-variant">
                /{data.kpi.totalVehicles}
              </span>
            </>
          }
          icon="local_shipping"
          tone="success"
          hint={uz.dashboard.kpiOnlineNow}
        />
      </div>

      <div className="grid grid-cols-1 gap-stack-lg lg:grid-cols-10">
        <div className="lg:col-span-6">
          <MiniMapPlaceholder />
        </div>
        <div className="lg:col-span-4">
          <LatestReportsFeed reports={data.latestReports} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-stack-lg lg:grid-cols-2">
        <WeeklyChart data={data.weekly} />
        <MahallaStatusStrip mahallas={data.mahallas} />
      </div>

      <CriticalAlertBanner count={data.kpi.criticalCount} />

      <Link
        href="/reports-builder"
        className="group fixed bottom-8 right-8 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-white shadow-lg transition-all hover:scale-105 active:scale-95"
        title={uz.dashboard.quickReport}
      >
        <span className="material-symbols-outlined text-[24px]">add</span>
        <span className="pointer-events-none absolute right-full mr-4 whitespace-nowrap rounded-lg bg-on-surface px-3 py-1.5 text-label-md text-white opacity-0 shadow-md transition-opacity group-hover:opacity-100">
          {uz.dashboard.quickReport}
        </span>
      </Link>
    </div>
  );
}
