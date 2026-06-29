const { execSync } = require("child_process");
const path = require("path");
const fs = require("fs");

module.exports = async () => {
  const backendDir = path.resolve(__dirname, "..");
  const testDbPath = path.join(backendDir, "test.db");
  const testDbUrl = `file:${testDbPath}`;

  // Remove stale test DB so db push starts from a clean slate (no --force-reset needed)
  if (fs.existsSync(testDbPath)) fs.unlinkSync(testDbPath);

  execSync("npx prisma db push --schema=prisma/schema.sqlite.prisma", {
    cwd: backendDir,
    env: { ...process.env, DATABASE_URL: testDbUrl },
    stdio: "inherit",
  });

  const { PrismaClient } = require("@prisma/client");
  const bcrypt = require("bcrypt");

  const prisma = new PrismaClient({ datasources: { db: { url: testDbUrl } } });

  await prisma.mention.createMany({
    data: [
      { id: 1, name: "Enginyeria del Software" },
      { id: 2, name: "Enginyeria de Computadors" },
      { id: 3, name: "Computació" },
      { id: 4, name: "Tecnologies de la Informació" },
    ],
  });

  const passwordHash = await bcrypt.hash("Password1", 10);
  await prisma.user.createMany({
    data: [
      {
        firstName: "Test",
        lastName: "Coordinator",
        email: "testcoord@autonoma.cat",
        passwordHash,
        niu: "1000099",
        role: "COORDINATOR",
      },
      {
        firstName: "Ana",
        lastName: "Alumna",
        email: "ana@autonoma.cat",
        passwordHash,
        niu: "3000001",
        role: "STUDENT",
        mentionId: 1,
      },
    ],
  });

  await prisma.user.create({
    data: {
      firstName: "Test",
      lastName: "Professor",
      email: "testprof@autonoma.cat",
      passwordHash,
      niu: "4000001",
      role: "PROFESSOR",
      professorMentions: {
        create: [{ mentionId: 1 }],
      },
    },
  });

  await prisma.$disconnect();
};
