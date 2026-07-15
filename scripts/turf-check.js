const { PrismaClient } = require("@prisma/client");
const booleanPointInPolygon =
  require("@turf/boolean-point-in-polygon").default ||
  require("@turf/boolean-point-in-polygon");
const { point, polygon } = require("@turf/helpers");

const prisma = new PrismaClient();

async function main() {
  const reports = await prisma.report.findMany({ include: { mahalla: true } });
  let outside = 0;
  let missing = 0;
  const samples = [];
  for (const r of reports) {
    if (!r.mahalla) {
      missing++;
      continue;
    }
    const poly = polygon(r.mahalla.geojson.coordinates);
    const pt = point([r.lng, r.lat]);
    const ok = booleanPointInPolygon(pt, poly);
    if (!ok) {
      outside++;
      if (samples.length < 5) {
        samples.push({
          id: r.publicId,
          lat: r.lat,
          lng: r.lng,
          mahalla: r.mahalla.name,
        });
      }
    }
  }
  console.log(
    JSON.stringify(
      { total: reports.length, missing, outside, samples, turf: true },
      null,
      2,
    ),
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
