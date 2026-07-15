import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions, isMahallaScoped } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Mahalla chairs still need the list for read-only detail context;
  // writers filter by district when present.
  const districtId =
    !isMahallaScoped(session.user.role) && session.user.districtId
      ? session.user.districtId
      : undefined;

  const vehicles = await prisma.vehicle.findMany({
    where: districtId ? { districtId } : undefined,
    orderBy: { plateNumber: "asc" },
    select: {
      id: true,
      plateNumber: true,
      driverName: true,
      districtId: true,
    },
  });

  return NextResponse.json({ items: vehicles });
}
