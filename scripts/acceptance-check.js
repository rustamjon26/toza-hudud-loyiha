/**
 * Phase 1 acceptance diagnostics (read-only checks against DB + auth).
 * Run: node scripts/acceptance-check.js
 */
const { PrismaClient } = require("@prisma/client");
const { compare } = require("bcryptjs");

const prisma = new PrismaClient();

function pointInPolygon(lat, lng, polygon) {
  // Ray casting; polygon.coordinates[0] is ring of [lng, lat]
  const ring = polygon.coordinates[0];
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const xi = ring[i][0];
    const yi = ring[i][1];
    const xj = ring[j][0];
    const yj = ring[j][1];
    const intersect =
      yi > lat !== yj > lat &&
      lng < ((xj - xi) * (lat - yi)) / (yj - yi + 0.0) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

async function main() {
  const results = {};

  // --- Auth: password verify for 4 users ---
  const phones = [
    "+998901111111",
    "+998902222222",
    "+998903333333",
    "+998904444444",
  ];
  const users = await prisma.user.findMany({
    where: { phone: { in: phones } },
    select: { phone: true, role: true, passwordHash: true, mahallaId: true },
  });
  const loginOk = [];
  for (const phone of phones) {
    const u = users.find((x) => x.phone === phone);
    if (!u) {
      loginOk.push({ phone, ok: false, reason: "missing" });
      continue;
    }
    const valid = await compare("Demo1234!", u.passwordHash);
    loginOk.push({ phone, role: u.role, ok: valid, mahallaId: u.mahallaId });
  }
  results.authUsers = loginOk;

  // --- Reports API existence ---
  const fs = require("fs");
  const path = require("path");
  const reportsApi = path.join(process.cwd(), "app", "api", "reports", "route.ts");
  results.reportsApiExists = fs.existsSync(reportsApi);

  // --- Polygon integrity ---
  const reports = await prisma.report.findMany({
    select: {
      publicId: true,
      lat: true,
      lng: true,
      mahallaId: true,
      mahalla: { select: { name: true, geojson: true } },
    },
  });
  const outside = [];
  const nullMahalla = [];
  for (const r of reports) {
    if (!r.mahallaId || !r.mahalla) {
      nullMahalla.push(r.publicId);
      continue;
    }
    const geo = r.mahalla.geojson;
    const inside = pointInPolygon(r.lat, r.lng, geo);
    if (!inside) outside.push({ publicId: r.publicId, lat: r.lat, lng: r.lng, mahalla: r.mahalla.name });
  }
  results.polygon = {
    total: reports.length,
    nullMahalla: nullMahalla.length,
    outsideCount: outside.length,
    outsideSample: outside.slice(0, 5),
  };

  // --- publicId ---
  const ids = reports.map((r) => r.publicId).sort();
  const unique = new Set(ids);
  const badFormat = ids.filter((id) => !/^MR-\d{4}$/.test(id));
  const nums = ids
    .filter((id) => /^MR-\d{4}$/.test(id))
    .map((id) => Number(id.slice(3)))
    .sort((a, b) => a - b);
  let sequential = true;
  for (let i = 1; i < nums.length; i++) {
    if (nums[i] !== nums[i - 1] + 1) {
      sequential = false;
      break;
    }
  }
  results.publicId = {
    count: ids.length,
    unique: unique.size,
    badFormat,
    min: nums[0],
    max: nums[nums.length - 1],
    sequential,
  };

  // --- KPI vs raw SQL logic (mirror getDashboardData) ---
  const now = new Date();
  const todayStart = new Date(now);
  todayStart.setHours(0, 0, 0, 0);
  const criticalBefore = new Date(now.getTime() - 48 * 60 * 60 * 1000);

  const openCount = await prisma.report.count({ where: { status: "OPEN" } });
  const inProgressCount = await prisma.report.count({
    where: { status: { in: ["ASSIGNED", "IN_PROGRESS"] } },
  });
  const resolvedTodayCount = await prisma.report.count({
    where: { status: "RESOLVED", resolvedAt: { gte: todayStart } },
  });
  const activeVehiclesCount = await prisma.vehicle.count();
  const scoreAgg = await prisma.mahalla.aggregate({ _avg: { score: true } });
  const avgMahallaScore = Math.round((scoreAgg._avg.score ?? 0) * 10) / 10;
  const criticalCount = await prisma.report.count({
    where: {
      status: { in: ["OPEN", "ASSIGNED", "REOPENED"] },
      createdAt: { lte: criticalBefore },
    },
  });

  // Raw SQL counts
  const sql = await prisma.$queryRawUnsafe(`
    SELECT
      (SELECT COUNT(*) FROM report WHERE status='OPEN') AS openCount,
      (SELECT COUNT(*) FROM report WHERE status IN ('ASSIGNED','IN_PROGRESS')) AS inProgressCount,
      (SELECT COUNT(*) FROM report WHERE status='RESOLVED' AND resolvedAt >= ?) AS resolvedTodayCount,
      (SELECT COUNT(*) FROM vehicle) AS activeVehiclesCount,
      (SELECT ROUND(AVG(score), 1) FROM mahalla) AS avgMahallaScore,
      (SELECT COUNT(*) FROM report WHERE status IN ('OPEN','ASSIGNED','REOPENED') AND createdAt <= ?) AS criticalCount
  `, todayStart, criticalBefore);

  const sqlRow = sql[0];
  const sqlNorm = {
    openCount: Number(sqlRow.openCount),
    inProgressCount: Number(sqlRow.inProgressCount),
    resolvedTodayCount: Number(sqlRow.resolvedTodayCount),
    activeVehiclesCount: Number(sqlRow.activeVehiclesCount),
    avgMahallaScore: Number(sqlRow.avgMahallaScore),
    criticalCount: Number(sqlRow.criticalCount),
  };
  results.kpi = {
    prisma: {
      openCount,
      inProgressCount,
      resolvedTodayCount,
      activeVehiclesCount,
      avgMahallaScore,
      criticalCount,
    },
    sql: sqlNorm,
    match:
      openCount === sqlNorm.openCount &&
      inProgressCount === sqlNorm.inProgressCount &&
      resolvedTodayCount === sqlNorm.resolvedTodayCount &&
      activeVehiclesCount === sqlNorm.activeVehiclesCount &&
      avgMahallaScore === sqlNorm.avgMahallaScore &&
      criticalCount === sqlNorm.criticalCount,
  };

  console.log(JSON.stringify(results, null, 2));
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
