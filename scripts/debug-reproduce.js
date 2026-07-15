/**
 * Reproduce Phase 1 auth/API acceptance failures (debug pre-fix).
 * Requires: next dev on :3000, MySQL + seed.
 */
async function main() {
  console.log("--- unauth /api/kpi ---");
  const kpi = await fetch("http://127.0.0.1:3000/api/kpi", { redirect: "manual" });
  console.log(kpi.status, kpi.headers.get("location"), (await kpi.text()).slice(0, 80));

  console.log("--- unauth /dashboard ---");
  const dash = await fetch("http://127.0.0.1:3000/dashboard", { redirect: "manual" });
  console.log(dash.status, dash.headers.get("location"));

  console.log("--- unauth /api/reports ---");
  const reports = await fetch("http://127.0.0.1:3000/api/reports", {
    redirect: "manual",
  });
  console.log(reports.status, (await reports.text()).slice(0, 80));

  console.log("--- login ADMIN then /api/kpi + /api/reports ---");
  const csrfRes = await fetch("http://127.0.0.1:3000/api/auth/csrf");
  const { csrfToken } = await csrfRes.json();
  const setCookie = csrfRes.headers.getSetCookie?.() || [];
  let cookie = setCookie.map((c) => c.split(";")[0]).join("; ");
  const body = new URLSearchParams({
    csrfToken,
    phone: "+998901111111",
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
  const more = loginRes.headers.getSetCookie?.() || [];
  cookie = [cookie, ...more.map((c) => c.split(";")[0])]
    .filter(Boolean)
    .join("; ");

  const kpiAuth = await fetch("http://127.0.0.1:3000/api/kpi", {
    headers: { cookie },
    redirect: "manual",
  });
  console.log("kpi_auth", kpiAuth.status, (await kpiAuth.text()).slice(0, 120));

  const reportsAuth = await fetch("http://127.0.0.1:3000/api/reports", {
    headers: { cookie },
    redirect: "manual",
  });
  console.log(
    "reports_auth",
    reportsAuth.status,
    (await reportsAuth.text()).slice(0, 120),
  );

  console.log("--- login MAHALLA_CHAIR then /api/reports ---");
  const csrf2 = await fetch("http://127.0.0.1:3000/api/auth/csrf");
  const { csrfToken: csrfToken2 } = await csrf2.json();
  const setCookie2 = csrf2.headers.getSetCookie?.() || [];
  let cookie2 = setCookie2.map((c) => c.split(";")[0]).join("; ");
  const body2 = new URLSearchParams({
    csrfToken: csrfToken2,
    phone: "+998903333333",
    password: "Demo1234!",
    callbackUrl: "http://127.0.0.1:3000/dashboard",
    json: "true",
  });
  const login2 = await fetch(
    "http://127.0.0.1:3000/api/auth/callback/credentials",
    {
      method: "POST",
      headers: {
        "content-type": "application/x-www-form-urlencoded",
        cookie: cookie2,
      },
      body: body2,
      redirect: "manual",
    },
  );
  const more2 = login2.headers.getSetCookie?.() || [];
  cookie2 = [cookie2, ...more2.map((c) => c.split(";")[0])]
    .filter(Boolean)
    .join("; ");
  const reportsChair = await fetch("http://127.0.0.1:3000/api/reports", {
    headers: { cookie: cookie2 },
    redirect: "manual",
  });
  console.log(
    "reports_chair",
    reportsChair.status,
    (await reportsChair.text()).slice(0, 200),
  );

  console.log("DONE");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
