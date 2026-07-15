import {
  ReportStatus,
  type Mahalla,
  type Report,
} from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { uz } from "@/lib/i18n/uz";

export type DashboardKpi = {
  openCount: number;
  resolvedTodayCount: number;
  avgResponseHours: number;
  onlineVehicles: number;
  totalVehicles: number;
  criticalCount: number;
};

export type LatestReportItem = Pick<
  Report,
  "id" | "publicId" | "address" | "status" | "severity" | "createdAt" | "duplicateCount"
> & {
  mahallaName: string | null;
};

export type WeeklyPoint = {
  day: string;
  open: number;
  resolved: number;
};

export type MahallaStripItem = Pick<Mahalla, "id" | "name" | "score"> & {
  openReports: number;
};

export type DashboardData = {
  kpi: DashboardKpi;
  latestReports: LatestReportItem[];
  weekly: WeeklyPoint[];
  mahallas: MahallaStripItem[];
  criticalReports: LatestReportItem[];
  districtName: string;
};

const DAY_LABELS = [
  uz.days.mon,
  uz.days.tue,
  uz.days.wed,
  uz.days.thu,
  uz.days.fri,
  uz.days.sat,
  uz.days.sun,
] as const;

function startOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

export async function getDashboardData(): Promise<DashboardData> {
  const now = new Date();
  const todayStart = startOfDay(now);
  const criticalBefore = new Date(now.getTime() - 48 * 60 * 60 * 1000);
  const weekStart = startOfDay(new Date(now.getTime() - 6 * 24 * 60 * 60 * 1000));

  const [
    openCount,
    resolvedTodayCount,
    totalVehicles,
    criticalCount,
    latest,
    critical,
    mahallas,
    weekReports,
    resolvedForAvg,
    district,
  ] = await Promise.all([
    prisma.report.count({ where: { status: ReportStatus.OPEN } }),
    prisma.report.count({
      where: {
        status: ReportStatus.RESOLVED,
        resolvedAt: { gte: todayStart },
      },
    }),
    prisma.vehicle.count(),
    prisma.report.count({
      where: {
        status: {
          in: [ReportStatus.OPEN, ReportStatus.ASSIGNED, ReportStatus.REOPENED],
        },
        createdAt: { lte: criticalBefore },
      },
    }),
    prisma.report.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      include: { mahalla: { select: { name: true } } },
    }),
    prisma.report.findMany({
      where: {
        status: {
          in: [ReportStatus.OPEN, ReportStatus.ASSIGNED, ReportStatus.REOPENED],
        },
        createdAt: { lte: criticalBefore },
      },
      take: 5,
      orderBy: { createdAt: "asc" },
      include: { mahalla: { select: { name: true } } },
    }),
    prisma.mahalla.findMany({
      orderBy: { score: "asc" },
      include: {
        _count: {
          select: {
            reports: {
              where: {
                status: {
                  in: [
                    ReportStatus.OPEN,
                    ReportStatus.ASSIGNED,
                    ReportStatus.IN_PROGRESS,
                    ReportStatus.REOPENED,
                  ],
                },
              },
            },
          },
        },
      },
    }),
    prisma.report.findMany({
      where: { createdAt: { gte: weekStart } },
      select: { createdAt: true, status: true, resolvedAt: true },
    }),
    prisma.report.findMany({
      where: {
        status: ReportStatus.RESOLVED,
        resolvedAt: { not: null },
      },
      select: { createdAt: true, resolvedAt: true },
      take: 100,
      orderBy: { resolvedAt: "desc" },
    }),
    prisma.district.findFirst({ select: { name: true } }),
  ]);

  let avgResponseHours = 0;
  if (resolvedForAvg.length > 0) {
    const sumMs = resolvedForAvg.reduce((acc, r) => {
      if (!r.resolvedAt) return acc;
      return acc + (r.resolvedAt.getTime() - r.createdAt.getTime());
    }, 0);
    avgResponseHours =
      Math.round((sumMs / resolvedForAvg.length / 3_600_000) * 10) / 10;
  }

  const weeklyMap = new Map<string, WeeklyPoint>();
  for (let i = 0; i < 7; i++) {
    const day = new Date(weekStart.getTime() + i * 24 * 60 * 60 * 1000);
    const key = day.toISOString().slice(0, 10);
    weeklyMap.set(key, {
      day: DAY_LABELS[day.getDay() === 0 ? 6 : day.getDay() - 1],
      open: 0,
      resolved: 0,
    });
  }

  for (const report of weekReports) {
    const createdKey = startOfDay(report.createdAt).toISOString().slice(0, 10);
    const createdPoint = weeklyMap.get(createdKey);
    if (createdPoint) {
      createdPoint.open += 1;
    }
    if (report.resolvedAt) {
      const resolvedKey = startOfDay(report.resolvedAt).toISOString().slice(0, 10);
      const resolvedPoint = weeklyMap.get(resolvedKey);
      if (resolvedPoint) {
        resolvedPoint.resolved += 1;
      }
    }
  }

  const mapReport = (r: (typeof latest)[number]): LatestReportItem => ({
    id: r.id,
    publicId: r.publicId,
    address: r.address,
    status: r.status,
    severity: r.severity,
    createdAt: r.createdAt,
    duplicateCount: r.duplicateCount,
    mahallaName: r.mahalla?.name ?? null,
  });

  return {
    kpi: {
      openCount,
      resolvedTodayCount,
      avgResponseHours,
      onlineVehicles: totalVehicles,
      totalVehicles,
      criticalCount,
    },
    latestReports: latest.map(mapReport),
    weekly: Array.from(weeklyMap.values()),
    mahallas: mahallas.map((m) => ({
      id: m.id,
      name: m.name,
      score: m.score,
      openReports: m._count.reports,
    })),
    criticalReports: critical.map(mapReport),
    districtName: district?.name ?? uz.dashboard.defaultDistrict,
  };
}
