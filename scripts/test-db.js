const { PrismaClient } = require("@prisma/client");
const p = new PrismaClient();
p.$connect()
  .then(() => console.log("connected"))
  .catch((e) => console.error("err", e.message))
  .finally(() => p.$disconnect());
