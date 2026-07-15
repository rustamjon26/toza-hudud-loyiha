const phones = [
  "+998901111111",
  "+998902222222",
  "+998903333333",
  "+998904444444",
];

async function getJson(url, cookie = "") {
  const res = await fetch(url, {
    headers: cookie ? { cookie } : {},
    redirect: "manual",
  });
  const text = await res.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    /* ignore */
  }
  return { status: res.status, headers: res.headers, text, json };
}

function cookieFrom(res) {
  // Node fetch may not expose set-cookie easily in all versions
  const raw = res.headers.getSetCookie?.() || [];
  if (raw.length) return raw.map((c) => c.split(";")[0]).join("; ");
  const single = res.headers.get("set-cookie");
  return single ? single.split("," ).map((p) => p.split(";")[0].trim()).join("; ") : "";
}

async function login(phone, password) {
  const csrfRes = await fetch("http://127.0.0.1:3000/api/auth/csrf");
  const { csrfToken } = await csrfRes.json();
  const csrfCookie = cookieFrom(csrfRes);

  const body = new URLSearchParams({
    csrfToken,
    phone,
    password,
    callbackUrl: "http://127.0.0.1:3000/dashboard",
    json: "true",
  });

  const res = await fetch("http://127.0.0.1:3000/api/auth/callback/credentials", {
    method: "POST",
    headers: {
      "content-type": "application/x-www-form-urlencoded",
      cookie: csrfCookie,
    },
    body,
    redirect: "manual",
  });

  const loginCookie = [csrfCookie, cookieFrom(res)].filter(Boolean).join("; ");
  const session = await getJson("http://127.0.0.1:3000/api/auth/session", loginCookie);
  return {
    phone,
    status: res.status,
    cookie: loginCookie,
    user: session.json?.user || null,
  };
}

async function main() {
  const out = {};

  out.kpiUnauth = await getJson("http://127.0.0.1:3000/api/kpi");
  out.dashUnauth = await getJson("http://127.0.0.1:3000/dashboard");
  out.loginPage = await getJson("http://127.0.0.1:3000/login");

  out.logins = [];
  for (const phone of phones) {
    out.logins.push(await login(phone, "Demo1234!"));
  }

  const admin = out.logins.find((l) => l.user?.role === "ADMIN");
  const chair = out.logins.find((l) => l.user?.role === "MAHALLA_CHAIR");
  const viewer = out.logins.find((l) => l.user?.role === "VIEWER");

  if (admin?.cookie) {
    out.kpiAdmin = await getJson("http://127.0.0.1:3000/api/kpi", admin.cookie);
    out.reportsAdmin = await getJson(
      "http://127.0.0.1:3000/api/reports",
      admin.cookie,
    );
  }
  if (chair?.cookie) {
    out.reportsChair = await getJson(
      "http://127.0.0.1:3000/api/reports",
      chair.cookie,
    );
  }
  if (viewer?.cookie) {
    out.dashViewer = await getJson(
      "http://127.0.0.1:3000/dashboard",
      viewer.cookie,
    );
    const html = out.dashViewer.text || "";
    out.viewerUi = {
      status: out.dashViewer.status,
      hasAssignReject: /assign|Tayin|Rad et|reject/i.test(html),
      hasOpenKpi: /Ochiq murojaatlar/.test(html),
      hasBrand: /EkoNazorat/.test(html),
    };
  }

  // compact print
  console.log(
    JSON.stringify(
      {
        kpiUnauth: {
          status: out.kpiUnauth.status,
          location: out.kpiUnauth.headers.get("location"),
          body: out.kpiUnauth.text.slice(0, 120),
        },
        dashUnauth: {
          status: out.dashUnauth.status,
          location: out.dashUnauth.headers.get("location"),
        },
        loginPage: {
          status: out.loginPage.status,
          hasEko: /EkoNazorat/.test(out.loginPage.text),
        },
        logins: out.logins.map((l) => ({
          phone: l.phone,
          role: l.user?.role || null,
          ok: Boolean(l.user),
        })),
        kpiAdmin: out.kpiAdmin
          ? { status: out.kpiAdmin.status, json: out.kpiAdmin.json }
          : null,
        reportsAdmin: out.reportsAdmin
          ? {
              status: out.reportsAdmin.status,
              body: out.reportsAdmin.text.slice(0, 80),
            }
          : null,
        reportsChair: out.reportsChair
          ? {
              status: out.reportsChair.status,
              body: out.reportsChair.text.slice(0, 80),
            }
          : null,
        viewerUi: out.viewerUi || null,
      },
      null,
      2,
    ),
  );
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
