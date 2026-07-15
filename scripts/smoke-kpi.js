const { PrismaClient } = require("@prisma/client");

async function main() {
  const prisma = new PrismaClient();
  try {
    const [open, vehicles, mahallas, reports, users] = await Promise.all([
      prisma.report.count({ where: { status: "OPEN" } }),
      prisma.vehicle.count(),
      prisma.mahalla.count(),
      prisma.report.count(),
      prisma.user.count(),
    ]);
    console.log(
      JSON.stringify(
        { ok: true, open, vehicles, mahallas, reports, users },
        null,
        2,
      ),
    );
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
