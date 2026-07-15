const { PrismaClient } = require("@prisma/client");
const { hash } = require("bcryptjs");
const fs = require("fs");
const path = require("path");

const prisma = new PrismaClient();

function ensureSeedImages() {
  const dir = path.join(process.cwd(), "uploads", "seed");
  fs.mkdirSync(dir, { recursive: true });
  const jpeg = Buffer.from(
    "/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/2wBDAQkJCQwLDBgNDRgyIRwhMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjL/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAn/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIQAxAAAAGcA//EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAQUCf//EABQRAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQMBAT8Bf//EABQRAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQIBAT8Bf//Z",
    "base64",
  );
  for (const name of [
    "before-1.jpg",
    "before-2.jpg",
    "before-3.jpg",
    "before-4.jpg",
    "after-1.jpg",
    "after-2.jpg",
    "after-3.jpg",
  ]) {
    const file = path.join(dir, name);
    if (!fs.existsSync(file)) fs.writeFileSync(file, jpeg);
  }
}

/** ~1km square polygon (side ≈ sideKm) around center */
function squarePolygonKm(centerLat, centerLng, sideKm = 1) {
  const halfLat = sideKm / 2 / 111.32;
  const halfLng =
    sideKm / 2 / (111.32 * Math.cos((centerLat * Math.PI) / 180));
  return {
    type: "Polygon",
    coordinates: [
      [
        [centerLng - halfLng, centerLat - halfLat],
        [centerLng + halfLng, centerLat - halfLat],
        [centerLng + halfLng, centerLat + halfLat],
        [centerLng - halfLng, centerLat + halfLat],
        [centerLng - halfLng, centerLat - halfLat],
      ],
    ],
  };
}

/** Guliston city center — cluster mahallas within ~2–3 km */
const GULISTON = { lat: 40.489, lng: 68.784 };

const MAHALLAS = [
  {
    name: "Guliston",
    lat: GULISTON.lat,
    lng: GULISTON.lng,
    score: 88,
    population: 4200,
  },
  {
    name: "Navbahor",
    lat: GULISTON.lat + 0.009,
    lng: GULISTON.lng + 0.006,
    score: 72,
    population: 3800,
  },
  {
    name: "Yangiobod",
    lat: GULISTON.lat - 0.008,
    lng: GULISTON.lng + 0.01,
    score: 45,
    population: 5100,
  },
  {
    name: "Do'stlik",
    lat: GULISTON.lat + 0.004,
    lng: GULISTON.lng - 0.011,
    score: 91,
    population: 2900,
  },
  {
    name: "Istiqlol",
    lat: GULISTON.lat - 0.01,
    lng: GULISTON.lng - 0.005,
    score: 63,
    population: 3500,
  },
];

const STATUSES = [
  "OPEN",
  "ASSIGNED",
  "IN_PROGRESS",
  "RESOLVED",
  "REJECTED",
  "REOPENED",
  "ARCHIVED",
];
const SEVERITIES = ["SMALL", "MEDIUM", "LARGE"];
const WASTE_TYPES = ["HOUSEHOLD", "CONSTRUCTION", "GREEN", "OTHER"];

function statusForIndex(i) {
  if (i === 0) return "OPEN";
  if (i === 1) return "ARCHIVED";
  if (i === 2) return "ARCHIVED";
  if (i === 3) return "REOPENED";
  if (i === 4) return "OPEN";
  if (i === 5) return "ASSIGNED";
  if (i === 6) return "IN_PROGRESS";
  if (i === 7) return "RESOLVED";
  if (i === 8) return "REJECTED";
  if (i === 9) return "RESOLVED";
  return STATUSES[i % STATUSES.length];
}

function buildEvents(status, createdAt, vehicleId) {
  const events = [
    { type: "CREATED", meta: { source: "seed" }, createdAt },
    {
      type: "AI_VERIFIED",
      meta: { confidence: 0.85 },
      createdAt: new Date(createdAt.getTime() + 60000),
    },
  ];
  if (status !== "OPEN" && status !== "REJECTED") {
    events.push({
      type: "ASSIGNED",
      meta: { vehicleId, plateNumber: "seed" },
      createdAt: new Date(createdAt.getTime() + 120000),
    });
  }
  if (
    status === "IN_PROGRESS" ||
    status === "RESOLVED" ||
    status === "ARCHIVED"
  ) {
    events.push({
      type: "IN_PROGRESS",
      meta: {},
      createdAt: new Date(createdAt.getTime() + 180000),
    });
  }
  if (status === "RESOLVED" || status === "ARCHIVED") {
    events.push({
      type: "RESOLVED",
      meta: {},
      createdAt: new Date(createdAt.getTime() + 6 * 60 * 60 * 1000),
    });
  }
  if (status === "REJECTED") {
    events.push({
      type: "REJECTED",
      meta: { reason: "Takroriy / noto'g'ri joylashuv" },
      createdAt: new Date(createdAt.getTime() + 2 * 60 * 60 * 1000),
    });
  }
  if (status === "REOPENED") {
    events.push({
      type: "RESOLVED",
      meta: {},
      createdAt: new Date(createdAt.getTime() + 5 * 60 * 60 * 1000),
    });
    events.push({
      type: "REOPENED",
      meta: { reason: "Tozalanmagan" },
      createdAt: new Date(createdAt.getTime() + 8 * 60 * 60 * 1000),
    });
  }
  if (status === "ARCHIVED") {
    events.push({
      type: "ARCHIVED",
      meta: {},
      createdAt: new Date(createdAt.getTime() + 7 * 24 * 60 * 60 * 1000),
    });
  }
  return events;
}

async function main() {
  console.log("Seeding EkoNazorat...");
  ensureSeedImages();

  await prisma.reportEvent.deleteMany();
  await prisma.report.deleteMany();
  await prisma.vehicleDailyStat.deleteMany();
  await prisma.position.deleteMany();
  await prisma.vehicle.deleteMany();
  await prisma.citizen.deleteMany();
  await prisma.user.deleteMany();
  await prisma.mahalla.deleteMany();
  await prisma.district.deleteMany();
  await prisma.reportTemplate.deleteMany();

  const district = await prisma.district.create({
    data: {
      name: "Guliston tumani",
      region: "Sirdaryo viloyati",
    },
  });

  const mahallas = [];
  for (const m of MAHALLAS) {
    mahallas.push(
      await prisma.mahalla.create({
        data: {
          name: m.name,
          districtId: district.id,
          geojson: squarePolygonKm(m.lat, m.lng, 1),
          score: m.score,
          population: m.population,
        },
      }),
    );
  }

  // bcryptjs hash — cost factor 10
  const passwordHash = await hash("Demo1234!", 10);

  await prisma.user.createMany({
    data: [
      {
        name: "Admin User",
        phone: "+998901111111",
        passwordHash,
        role: "ADMIN",
        districtId: district.id,
      },
      {
        name: "Dispetcher Ali",
        phone: "+998902222222",
        passwordHash,
        role: "DISPATCHER",
        districtId: district.id,
      },
      {
        name: "Mahalla Raisi",
        phone: "+998903333333",
        passwordHash,
        role: "MAHALLA_CHAIR",
        districtId: district.id,
        mahallaId: mahallas[2].id,
      },
      {
        name: "Kuzatuvchi",
        phone: "+998904444444",
        passwordHash,
        role: "VIEWER",
        districtId: district.id,
      },
    ],
  });

  const vehicles = [];
  for (const v of [
    { plate: "01 A 123 BA", driver: "Karimov Botir", deviceId: 1001 },
    { plate: "01 B 456 CA", driver: "Toshmatov Jasur", deviceId: 1002 },
    { plate: "01 C 789 DA", driver: "Rahimov Sardor", deviceId: 1003 },
  ]) {
    vehicles.push(
      await prisma.vehicle.create({
        data: {
          plateNumber: v.plate,
          driverName: v.driver,
          traccarDeviceId: v.deviceId,
          districtId: district.id,
          fuelNormPer100: 30,
        },
      }),
    );
  }

  const citizens = [];
  for (let i = 0; i < 8; i++) {
    citizens.push(
      await prisma.citizen.create({
        data: {
          telegramChatId: `seed_citizen_${i + 1}`,
          name: `Fuqaro ${i + 1}`,
          phone: `+99890${5000000 + i}`,
          points: (i + 1) * 10,
        },
      }),
    );
  }

  const now = Date.now();
  const jitter = 0.003;

  for (let i = 0; i < 30; i++) {
    const mahalla = mahallas[i % mahallas.length];
    const mahallaMeta = MAHALLAS[i % MAHALLAS.length];
    const status = statusForIndex(i);
    const createdAt = new Date(now - (i * 7 + 3) * 60 * 60 * 1000);
    const isResolved = status === "RESOLVED" || status === "ARCHIVED";
    const isCriticalOpen =
      (status === "OPEN" || status === "REOPENED") && i % 5 === 0;
    const vehicleId = vehicles[i % vehicles.length].id;
    const photoIdx = (i % 4) + 1;

    await prisma.report.create({
      data: {
        publicId: `MR-${2400 + i}`,
        lat: mahallaMeta.lat + (Math.random() - 0.5) * jitter,
        lng: mahallaMeta.lng + (Math.random() - 0.5) * jitter,
        address: `${mahalla.name} MFY, ${10 + i}-uy yaqinida`,
        photoBefore: `/uploads/seed/before-${photoIdx}.jpg`,
        photoAfter: isResolved
          ? `/uploads/seed/after-${(i % 3) + 1}.jpg`
          : null,
        severity: SEVERITIES[i % SEVERITIES.length],
        wasteType: WASTE_TYPES[i % WASTE_TYPES.length],
        aiConfidence: 0.75 + (i % 20) / 100,
        aiVerifiedBefore: true,
        aiVerifiedAfter: isResolved,
        status,
        duplicateCount: i === 0 ? 7 : i % 7 === 0 ? 2 + (i % 3) : 1,
        mahallaId: mahalla.id,
        citizenId: citizens[i % citizens.length].id,
        assignedVehicleId:
          status === "ASSIGNED" ||
          status === "IN_PROGRESS" ||
          status === "RESOLVED" ||
          status === "ARCHIVED"
            ? vehicleId
            : null,
        createdAt: isCriticalOpen
          ? new Date(now - (50 + i) * 60 * 60 * 1000)
          : createdAt,
        resolvedAt: isResolved
          ? new Date(createdAt.getTime() + 6 * 60 * 60 * 1000)
          : null,
        events: {
          create: buildEvents(status, createdAt, vehicleId),
        },
      },
    });
  }

  console.log(`Created district: ${district.name}`);
  console.log(
    `Created mahallas: ${mahallas.length} (~1km polygons around Guliston ${GULISTON.lat}, ${GULISTON.lng})`,
  );
  console.log(`Created vehicles: ${vehicles.length}`);
  console.log("Created reports: 30");
  console.log("Demo users (password: Demo1234! bcrypt cost 10):");
  console.log("  ADMIN          +998901111111");
  console.log("  DISPATCHER     +998902222222");
  console.log("  MAHALLA_CHAIR  +998903333333");
  console.log("  VIEWER         +998904444444");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
