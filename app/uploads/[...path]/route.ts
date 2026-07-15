import { createReadStream } from "node:fs";
import { access, stat } from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export const dynamic = "force-dynamic";

const MIME: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
};

type RouteContext = { params: { path: string[] } };

function uploadRoot(): string {
  return path.resolve(process.env.UPLOAD_DIR ?? "./uploads");
}

export async function GET(_req: NextRequest, context: RouteContext) {
  const parts = context.params.path ?? [];
  if (parts.length === 0 || parts.some((p) => p.includes(".."))) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const absolute = path.join(uploadRoot(), ...parts);
  const root = uploadRoot();
  if (!absolute.startsWith(root)) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  try {
    await access(absolute);
    const info = await stat(absolute);
    if (!info.isFile()) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
  } catch {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const ext = path.extname(absolute).toLowerCase();
  const contentType = MIME[ext] ?? "application/octet-stream";
  const stream = createReadStream(absolute);
  const webStream = Readable.toWeb(stream) as ReadableStream;

  return new NextResponse(webStream, {
    headers: {
      "Content-Type": contentType,
      "Cache-Control": "public, max-age=86400",
    },
  });
}
