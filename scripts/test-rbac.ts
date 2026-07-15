/**
 * API-level RBAC smoke test.
 * Requires: next dev on :3000, seeded DB.
 *
 * Run: npx tsx scripts/test-rbac.ts
 */
const BASE = process.env.BASE_URL ?? "http://127.0.0.1:3000";

type RoleCase = {
  role: string;
  phone: string;
};

const USERS: RoleCase[] = [
  { role: "ADMIN", phone: "+998901111111" },
  { role: "DISPATCHER", phone: "+998902222222" },
  { role: "MAHALLA_CHAIR", phone: "+998903333333" },
  { role: "VIEWER", phone: "+998904444444" },
];

async function login(
  phone: string,
): Promise<{ cookie: string; user: { role: string; mahallaId?: string | null } }> {
  const csrfRes = await fetch(`${BASE}/api/auth/csrf`);
  const { csrfToken } = (await csrfRes.json()) as { csrfToken: string };
  let cookie = (csrfRes.headers.getSetCookie?.() ?? [])
    .map((c) => c.split(";")[0])
    .join("; ");

  const body = new URLSearchParams({
    csrfToken,
    phone,
    password: "Demo1234!",
    callbackUrl: `${BASE}/dashboard`,
    json: "true",
  });

  const loginRes = await fetch(`${BASE}/api/auth/callback/credentials`, {
    method: "POST",
    headers: {
      "content-type": "application/x-www-form-urlencoded",
      cookie,
    },
    body,
    redirect: "manual",
  });

  cookie = [
    cookie,
    ...(loginRes.headers.getSetCookie?.() ?? []).map((c) => c.split(";")[0]),
  ]
    .filter(Boolean)
    .join("; ");

  const sess = await fetch(`${BASE}/api/auth/session`, {
    headers: { cookie },
  });
  const session = (await sess.json()) as {
    user?: { role: string; mahallaId?: string | null };
  };
  if (!session.user) {
    throw new Error(`Login failed for ${phone}`);
  }
  return { cookie, user: session.user };
}

async function main() {
  console.log("=== EkoNazorat RBAC API test ===\n");

  const unauthKpi = await fetch(`${BASE}/api/kpi`, { redirect: "manual" });
  console.log("UNAUTH GET /api/kpi", unauthKpi.status, await unauthKpi.text());

  const unauthReports = await fetch(`${BASE}/api/reports`, {
    redirect: "manual",
  });
  console.log(
    "UNAUTH GET /api/reports",
    unauthReports.status,
    await unauthReports.text(),
  );
  console.log("");

  let openReportId: string | null = null;

  for (const u of USERS) {
    const { cookie, user } = await login(u.phone);
    console.log(`--- ${u.role} (${u.phone}) ---`);

    const kpi = await fetch(`${BASE}/api/kpi`, {
      headers: { cookie },
      redirect: "manual",
    });
    const kpiBody = await kpi.text();
    console.log("  GET /api/kpi", kpi.status, kpiBody.slice(0, 100));

    const reports = await fetch(`${BASE}/api/reports?tab=open&pageSize=5`, {
      headers: { cookie },
      redirect: "manual",
    });
    const reportsJson = (await reports.json()) as {
      total?: number;
      canWrite?: boolean;
      counts?: { all: number; open: number };
      items?: Array<{ id: string; mahallaId: string | null; status: string }>;
    };
    const mahallaIds = Array.from(
      new Set(
        (reportsJson.items ?? [])
          .map((i) => i.mahallaId)
          .filter((id): id is string => Boolean(id)),
      ),
    );
    const scopedOk =
      u.role !== "MAHALLA_CHAIR" ||
      (mahallaIds.length <= 1 &&
        (mahallaIds[0] === user.mahallaId || reportsJson.total === 0));

    console.log(
      "  GET /api/reports",
      reports.status,
      `total=${reportsJson.total}`,
      `canWrite=${reportsJson.canWrite}`,
      `counts.open=${reportsJson.counts?.open}`,
      `distinctMahallas=${mahallaIds.length}`,
      u.role === "MAHALLA_CHAIR" ? `scopedOk=${scopedOk}` : "",
    );

    if (!openReportId && reportsJson.items?.[0]) {
      openReportId = reportsJson.items[0].id;
    }

    const write = await fetch(`${BASE}/api/reports`, {
      method: "POST",
      headers: {
        cookie,
        "content-type": "application/json",
      },
      body: JSON.stringify({ action: "ping" }),
      redirect: "manual",
    });
    const writeBody = await write.text();
    const expectWrite =
      u.role === "ADMIN" || u.role === "DISPATCHER" ? 202 : 403;
    console.log(
      "  POST /api/reports",
      write.status,
      `(expect ${expectWrite})`,
      writeBody.slice(0, 80),
      write.status === expectWrite ? "OK" : "FAIL",
    );

    if (openReportId) {
      // Writers: invalid transition → 409 (no side effects). Non-writers → 403.
      const patch = await fetch(`${BASE}/api/reports/${openReportId}`, {
        method: "PATCH",
        headers: {
          cookie,
          "content-type": "application/json",
        },
        body: JSON.stringify({ action: "resolve" }),
        redirect: "manual",
      });
      const patchBody = await patch.text();
      const expectPatch =
        u.role === "ADMIN" || u.role === "DISPATCHER" ? 409 : 403;
      console.log(
        "  PATCH /api/reports/[id]",
        patch.status,
        `(expect ${expectPatch})`,
        patchBody.slice(0, 100),
        patch.status === expectPatch ? "OK" : "FAIL",
      );
    } else {
      console.log("  PATCH /api/reports/[id] SKIPPED (no open report id)");
    }
    console.log("");
  }

  console.log("Done.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
