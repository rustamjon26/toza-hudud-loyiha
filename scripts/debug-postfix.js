/**
 * Post-fix verification for Phase 1 auth/API fixes.
 * Writes NDJSON to debug-ce80db.log
 */
const fs = require("fs");
const path = require("path");

const logPath = path.join(__dirname, "..", "debug-ce80db.log");

function log(hypothesisId, location, message, data) {
  const line = JSON.stringify({
    sessionId: "ce80db",
    runId: "post-fix",
    hypothesisId,
    location,
    message,
    data,
    timestamp: Date.now(),
  });
  fs.appendFileSync(logPath, line + "\n");
  fetch("http://127.0.0.1:7313/ingest/ec51f078-5a91-4c45-bb94-49a2b80fa8cc", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Debug-Session-Id": "ce80db",
    },
    body: line,
  }).catch(() => {});
  console.log(line);
}

async function login(phone) {
  const csrfRes = await fetch("http://127.0.0.1:3000/api/auth/csrf");
  const { csrfToken } = await csrfRes.json();
  let cookie = (csrfRes.headers.getSetCookie?.() || [])
    .map((c) => c.split(";")[0])
    .join("; ");
  const body = new URLSearchParams({
    csrfToken,
    phone,
    password: "Demo1234!",
    callbackUrl: "http://127.0.0.1:3000/dashboard",
    json: "true",
  });
  const loginRes = await fetch(
    "http://127.0.0.1:3000/api/auth/callback/credentials",
    {
      method: "POST",
      headers: {
        "content-type": "application/x-www-form-urlencoded",
        cookie,
      },
      body,
      redirect: "manual",
    },
  );
  cookie = [
    cookie,
    ...(loginRes.headers.getSetCookie?.() || []).map((c) => c.split(";")[0]),
  ]
    .filter(Boolean)
    .join("; ");
  const sess = await fetch("http://127.0.0.1:3000/api/auth/session", {
    headers: { cookie },
  });
  const session = await sess.json();
  return { cookie, user: session.user };
}

async function main() {
  const kpi = await fetch("http://127.0.0.1:3000/api/kpi", {
    redirect: "manual",
  });
  const kpiBody = await kpi.text();
  log("A", "post:kpi-unauth", "expect 401 JSON", {
    status: kpi.status,
    location: kpi.headers.get("location"),
    body: kpiBody.slice(0, 80),
  });

  const dash = await fetch("http://127.0.0.1:3000/dashboard", {
    redirect: "manual",
  });
  log("A", "post:dash-unauth", "expect 307 login", {
    status: dash.status,
    location: dash.headers.get("location"),
  });

  const reportsUnauth = await fetch("http://127.0.0.1:3000/api/reports", {
    redirect: "manual",
  });
  log("D", "post:reports-unauth", "expect 401 JSON", {
    status: reportsUnauth.status,
    body: (await reportsUnauth.text()).slice(0, 80),
  });

  const admin = await login("+998901111111");
  const kpiAuth = await fetch("http://127.0.0.1:3000/api/kpi", {
    headers: { cookie: admin.cookie },
    redirect: "manual",
  });
  log("B", "post:kpi-admin", "expect 200", {
    status: kpiAuth.status,
    role: admin.user?.role,
    body: (await kpiAuth.text()).slice(0, 100),
  });

  const reportsAdmin = await fetch("http://127.0.0.1:3000/api/reports", {
    headers: { cookie: admin.cookie },
    redirect: "manual",
  });
  const adminJson = await reportsAdmin.json();
  log("D", "post:reports-admin", "expect 200 all mahallas", {
    status: reportsAdmin.status,
    total: adminJson.total,
    canWrite: adminJson.canWrite,
    mahallas: [
      ...new Set(
        (adminJson.items || []).map((i) => i.mahalla?.name).filter(Boolean),
      ),
    ],
  });

  const chair = await login("+998903333333");
  const reportsChair = await fetch("http://127.0.0.1:3000/api/reports", {
    headers: { cookie: chair.cookie },
    redirect: "manual",
  });
  const chairJson = await reportsChair.json();
  const chairMahallas = [
    ...new Set(
      (chairJson.items || []).map((i) => i.mahallaId).filter(Boolean),
    ),
  ];
  log("D", "post:reports-chair", "expect only own mahalla", {
    status: reportsChair.status,
    role: chair.user?.role,
    userMahallaId: chair.user?.mahallaId,
    total: chairJson.total,
    distinctMahallaIds: chairMahallas,
    scopedOk:
      chairMahallas.length <= 1 &&
      (chairMahallas[0] === chair.user?.mahallaId || chairJson.total === 0),
  });

  const viewer = await login("+998904444444");
  const reportsViewer = await fetch("http://127.0.0.1:3000/api/reports", {
    headers: { cookie: viewer.cookie },
    redirect: "manual",
  });
  const viewerJson = await reportsViewer.json();
  log("D", "post:reports-viewer", "expect canWrite false", {
    status: reportsViewer.status,
    canWrite: viewerJson.canWrite,
    total: viewerJson.total,
  });

  console.log("POST-FIX DONE");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
