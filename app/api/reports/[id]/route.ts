import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import type { ReportStatus } from "@prisma/client";
import { Prisma } from "@prisma/client";
import { authOptions, canWrite, isMahallaScoped } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  InvalidTransitionError,
  transitionReportStatus,
} from "@/lib/reports/stateMachine";

export const dynamic = "force-dynamic";

type RouteContext = { params: { id: string } };

type PatchAction =
  | { action: "assign"; vehicleId: string }
  | { action: "reject"; reason: string }
  | { action: "reopen" }
  | { action: "archive" }
  | { action: "start_progress" }
  | { action: "resolve" };

function isPatchAction(body: unknown): body is PatchAction {
  if (!body || typeof body !== "object") return false;
  const action = (body as { action?: unknown }).action;
  if (typeof action !== "string") return false;
  if (action === "assign") {
    return typeof (body as { vehicleId?: unknown }).vehicleId === "string";
  }
  if (action === "reject") {
    return typeof (body as { reason?: unknown }).reason === "string";
  }
  return (
    action === "reopen" ||
    action === "archive" ||
    action === "start_progress" ||
    action === "resolve"
  );
}

function targetStatus(action: PatchAction): ReportStatus {
  switch (action.action) {
    case "assign":
      return "ASSIGNED";
    case "reject":
      return "REJECTED";
    case "reopen":
      return "REOPENED";
    case "archive":
      return "ARCHIVED";
    case "start_progress":
      return "IN_PROGRESS";
    case "resolve":
      return "RESOLVED";
  }
}

function eventType(action: PatchAction): string {
  switch (action.action) {
    case "assign":
      return "ASSIGNED";
    case "reject":
      return "REJECTED";
    case "reopen":
      return "REOPENED";
    case "archive":
      return "ARCHIVED";
    case "start_progress":
      return "IN_PROGRESS";
    case "resolve":
      return "RESOLVED";
  }
}

export async function GET(_req: NextRequest, context: RouteContext) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const report = await prisma.report.findUnique({
    where: { id: context.params.id },
    include: {
      mahalla: { select: { id: true, name: true } },
      citizen: { select: { id: true, name: true, phone: true } },
      assignedVehicle: {
        select: { id: true, plateNumber: true, driverName: true },
      },
      events: { orderBy: { createdAt: "asc" } },
      duplicates: {
        select: { id: true, publicId: true, createdAt: true },
        take: 20,
      },
    },
  });

  if (!report) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (
    isMahallaScoped(session.user.role) &&
    report.mahallaId !== session.user.mahallaId
  ) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  return NextResponse.json({
    report,
    canWrite: canWrite(session.user.role),
  });
}

export async function PATCH(req: NextRequest, context: RouteContext) {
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

  const body: unknown = await req.json().catch(() => null);
  if (!isPatchAction(body)) {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }

  const report = await prisma.report.findUnique({
    where: { id: context.params.id },
  });
  if (!report) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (
    isMahallaScoped(session.user.role) &&
    report.mahallaId !== session.user.mahallaId
  ) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const nextStatus = targetStatus(body);

  try {
    transitionReportStatus(report.status, nextStatus);
  } catch (err) {
    if (err instanceof InvalidTransitionError) {
      return NextResponse.json(
        {
          error: "Invalid transition",
          code: err.code,
          from: err.from,
          to: err.to,
        },
        { status: 409 },
      );
    }
    throw err;
  }

  if (body.action === "assign") {
    const vehicle = await prisma.vehicle.findUnique({
      where: { id: body.vehicleId },
    });
    if (!vehicle) {
      return NextResponse.json({ error: "Vehicle not found" }, { status: 404 });
    }
    if (
      session.user.districtId &&
      vehicle.districtId !== session.user.districtId &&
      session.user.role !== "ADMIN"
    ) {
      return NextResponse.json({ error: "Vehicle out of district" }, { status: 403 });
    }
  }

  if (body.action === "reject" && !body.reason.trim()) {
    return NextResponse.json({ error: "Reason required" }, { status: 400 });
  }

  const meta: Prisma.InputJsonValue = {
    byUserId: session.user.id,
    ...(body.action === "assign" ? { vehicleId: body.vehicleId } : {}),
    ...(body.action === "reject" ? { reason: body.reason.trim() } : {}),
  };

  const updated = await prisma.$transaction(async (tx) => {
    const result = await tx.report.update({
      where: { id: report.id },
      data: {
        status: nextStatus,
        ...(body.action === "assign"
          ? { assignedVehicleId: body.vehicleId }
          : {}),
        ...(body.action === "resolve" ? { resolvedAt: new Date() } : {}),
        ...(body.action === "reopen"
          ? { resolvedAt: null, assignedVehicleId: null }
          : {}),
      },
      include: {
        mahalla: { select: { id: true, name: true } },
        citizen: { select: { id: true, name: true, phone: true } },
        assignedVehicle: {
          select: { id: true, plateNumber: true, driverName: true },
        },
        events: { orderBy: { createdAt: "asc" } },
      },
    });

    await tx.reportEvent.create({
      data: {
        reportId: report.id,
        type: eventType(body),
        meta,
      },
    });

    const withEvents = await tx.report.findUnique({
      where: { id: report.id },
      include: {
        mahalla: { select: { id: true, name: true } },
        citizen: { select: { id: true, name: true, phone: true } },
        assignedVehicle: {
          select: { id: true, plateNumber: true, driverName: true },
        },
        events: { orderBy: { createdAt: "asc" } },
        duplicates: {
          select: { id: true, publicId: true, createdAt: true },
          take: 20,
        },
      },
    });

    return withEvents ?? result;
  });

  return NextResponse.json({ report: updated, canWrite: true });
}
