import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { authOptions, canWrite } from "@/lib/auth";
import { uz } from "@/lib/i18n/uz";

export const dynamic = "force-dynamic";

const MAX_BYTES = 10 * 1024 * 1024;
const ALLOWED_MIME: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

function uploadRoot(): string {
  return path.resolve(process.env.UPLOAD_DIR ?? "./uploads");
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!canWrite(session.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!file || !(file instanceof File)) {
    return NextResponse.json({ error: "file required" }, { status: 400 });
  }

  const ext = ALLOWED_MIME[file.type];
  if (!ext) {
    return NextResponse.json(
      { error: uz.upload.invalidType },
      { status: 400 },
    );
  }

  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: uz.upload.tooLarge }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const relative = `${new Date().toISOString().slice(0, 10)}/${randomUUID()}.${ext}`;
  const absolute = path.join(uploadRoot(), relative);

  try {
    await mkdir(path.dirname(absolute), { recursive: true });
    await writeFile(absolute, buffer);
  } catch {
    return NextResponse.json({ error: uz.upload.failed }, { status: 500 });
  }

  return NextResponse.json({
    path: `/uploads/${relative.replace(/\\/g, "/")}`,
  });
}
