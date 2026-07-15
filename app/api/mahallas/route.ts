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

  if (isMahallaScoped(session.user.role)) {
    if (!session.user.mahallaId) {
      return NextResponse.json({ error: "Mahalla not assigned" }, { status: 403 });
    }
    const mahalla = await prisma.mahalla.findUnique({
      where: { id: session.user.mahallaId },
      select: { id: true, name: true },
    });
    return NextResponse.json({
      items: mahalla ? [mahalla] : [],
    });
  }

  const items = await prisma.mahalla.findMany({
    where: session.user.districtId
      ? { districtId: session.user.districtId }
      : undefined,
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });

  return NextResponse.json({ items });
}
