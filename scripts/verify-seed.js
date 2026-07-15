const { PrismaClient } = require("@prisma/client");
const { compare } = require("bcryptjs");

const prisma = new PrismaClient();

async function main() {
  const user = await prisma.user.findFirst({
    where: { phone: "+998901111111" },
  });
  if (!user) throw new Error("no admin");
  console.log("hash_prefix", user.passwordHash.slice(0, 4));
  console.log("bcrypt_ok", await compare("Demo1234!", user.passwordHash));

  const ms = await prisma.mahalla.findMany({
    select: { name: true, geojson: true },
  });
  for (const m of ms) {
    const c = m.geojson.coordinates[0];
    const lng = (c[0][0] + c[2][0]) / 2;
    const lat = (c[0][1] + c[2][1]) / 2;
    const dLatKm = Math.abs(c[2][1] - c[0][1]) * 111.32;
    console.log(
      m.name,
      "center",
      lat.toFixed(4),
      lng.toFixed(4),
      "side_km≈",
      dLatKm.toFixed(2),
    );
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
