import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

export default async function middleware(req: NextRequest) {
  const path = req.nextUrl.pathname;
  const isApi = path.startsWith("/api/");
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });

  if (!token) {
    if (isApi) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const login = new URL("/login", req.url);
    login.searchParams.set("callbackUrl", path);
    return NextResponse.redirect(login);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/reports/:path*",
    "/map/:path*",
    "/vehicles/:path*",
    "/mahallas/:path*",
    "/analytics/:path*",
    "/reports-builder/:path*",
    "/archive/:path*",
    "/settings/:path*",
    "/api/kpi",
    "/api/kpi/:path*",
    "/api/reports",
    "/api/reports/:path*",
    "/api/upload",
    "/api/vehicles",
    "/api/vehicles/:path*",
    "/api/mahallas",
    "/api/mahallas/:path*",
    "/api/analytics/:path*",
    "/api/export/:path*",
  ],
};
