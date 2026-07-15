import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import type { Prisma, ReportStatus, Severity } from "@prisma/client";
import { authOptions, canWrite, isMahallaScoped } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

type StatusTab = "all" | "open" | "in_progress" | "resolved" | "rejected";

function parseStatus(value: string | null): ReportStatus | undefined {
  if (!value) return undefined;
  const allowed: ReportStatus[] = [
    "OPEN",
    "ASSIGNED",
    "IN_PROGRESS",
    "RESOLVED",
    "REJECTED",
    "REOPENED",
    "ARCHIVED",
  ];
  return allowed.includes(value as ReportStatus)
    ? (value as ReportStatus)
    : undefined;
}

function parseSeverity(value: string | null): Severity | undefined {
  if (!value) return undefined;
  const allowed: Severity[] = ["SMALL", "MEDIUM", "LARGE"];
  return allowed.includes(value as Severity) ? (value as Severity) : undefined;
}

function parseTab(value: string | null): StatusTab {
  const allowed: StatusTab[] = [
    "all",
    "open",
    "in_progress",
    "resolved",
    "rejected",
  ];
  if (value && allowed.includes(value as StatusTab)) {
    return value as StatusTab;
  }
  return "all";
}

function statusesForTab(tab: StatusTab): ReportStatus[] | undefined {
  switch (tab) {
    case "open":
      return ["OPEN", "REOPENED"];
    case "in_progress":
      return ["ASSIGNED", "IN_PROGRESS"];
    case "resolved":
      return ["RESOLVED"];
    case "rejected":
      return ["REJECTED"];
    default:
      return undefined;
  }
}

function parseDate(value: string | null): Date | undefined {
  if (!value) return undefined;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? undefined : d;
}

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = req.nextUrl;
  const page = Math.max(1, Number(searchParams.get("page") ?? "1") || 1);
  const pageSize = Math.min(
    100,
    Math.max(1, Number(searchParams.get("pageSize") ?? "20") || 20),
  );
  const status = parseStatus(searchParams.get("status"));
  const tab = parseTab(searchParams.get("tab"));
  const severity = parseSeverity(searchParams.get("severity"));
  const q = searchParams.get("q")?.trim() || undefined;
  const dateFrom = parseDate(searchParams.get("dateFrom"));
  const dateTo = parseDate(searchParams.get("dateTo"));
  const archiveOnly = searchParams.get("archive") === "1";
  let mahallaId = searchParams.get("mahallaId") || undefined;

  if (isMahallaScoped(session.user.role)) {
    if (!session.user.mahallaId) {
      return NextResponse.json({ error: "Mahalla not assigned" }, { status: 403 });
    }
    mahallaId = session.user.mahallaId;
  }

  const baseWhere: Prisma.ReportWhereInput = {
    ...(severity ? { severity } : {}),
    ...(mahallaId ? { mahallaId } : {}),
    ...(q
      ? {
          OR: [
            { publicId: { contains: q } },
            { address: { contains: q } },
          ],
        }
      : {}),
    ...(dateFrom || dateTo
      ? {
          createdAt: {
            ...(dateFrom ? { gte: dateFrom } : {}),
            ...(dateTo
              ? {
                  lte: new Date(
                    dateTo.getFullYear(),
                    dateTo.getMonth(),
                    dateTo.getDate(),
                    23,
                    59,
                    59,
                    999,
                  ),
                }
              : {}),
          },
        }
      : {}),
  };

  const tabStatuses = statusesForTab(tab);
  const listWhere: Prisma.ReportWhereInput = {
    ...baseWhere,
    ...(archiveOnly
      ? { status: "ARCHIVED" }
      : status
        ? { status }
        : tabStatuses
          ? { status: { in: tabStatuses } }
          : { status: { not: "ARCHIVED" } }),
  };

  const countBase: Prisma.ReportWhereInput = {
    ...baseWhere,
    status: { not: "ARCHIVED" },
  };

  const [
    total,
    items,
    countAll,
    countOpen,
    countInProgress,
    countResolved,
    countRejected,
  ] = await Promise.all([
    prisma.report.count({ where: listWhere }),
    prisma.report.findMany({
      where: listWhere,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: {
        mahalla: { select: { id: true, name: true } },
        citizen: { select: { id: true, name: true, phone: true } },
        assignedVehicle: {
          select: { id: true, plateNumber: true, driverName: true },
        },
        events: archiveOnly
          ? { orderBy: { createdAt: "asc" } }
          : { take: 0 },
      },
    }),
    archiveOnly
      ? prisma.report.count({ where: { ...baseWhere, status: "ARCHIVED" } })
      : prisma.report.count({ where: countBase }),
    archiveOnly
      ? Promise.resolve(0)
      : prisma.report.count({
          where: { ...baseWhere, status: { in: ["OPEN", "REOPENED"] } },
        }),
    archiveOnly
      ? Promise.resolve(0)
      : prisma.report.count({
          where: {
            ...baseWhere,
            status: { in: ["ASSIGNED", "IN_PROGRESS"] },
          },
        }),
    archiveOnly
      ? Promise.resolve(0)
      : prisma.report.count({
          where: { ...baseWhere, status: "RESOLVED" },
        }),
    archiveOnly
      ? Promise.resolve(0)
      : prisma.report.count({
          where: { ...baseWhere, status: "REJECTED" },
        }),
  ]);

  return NextResponse.json({
    items,
    page,
    pageSize,
    total,
    counts: {
      all: countAll,
      open: countOpen,
      in_progress: countInProgress,
      resolved: countResolved,
      rejected: countRejected,
    },
    canWrite: canWrite(session.user.role),
  });
}

/** Write endpoint — VIEWER / non-writers get 403 (RBAC at API layer). */
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!canWrite(session.user.role)) {
    return NextResponse.json(
      { error: "Forbidden", role: session.user.role },
      { status: 403 },
    );
  }

  const body = (await req.json().catch(() => null)) as {
    action?: string;
  } | null;

  return NextResponse.json(
    {
      ok: true,
      action: body?.action ?? "noop",
      message: "Write allowed",
    },
    { status: 202 },
  );
}
