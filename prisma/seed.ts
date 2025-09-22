import { PrismaClient } from "@prisma/client";
import { hash } from "bcrypt";

async function main() {
  const prisma = new PrismaClient();
  try {
    let firm = await prisma.firm.findFirst({ where: { name: "Demo Firm" } });
    if (!firm) {
      firm = await prisma.firm.create({ data: { name: "Demo Firm", email: "info@demo-firm.local" } });
    }

    const passwordHash = await hash("Password123!", 10);

    await prisma.user.upsert({
      where: { email: "admin@demo.com" },
      update: { firmId: firm.id, isActive: true },
      create: {
        firmId: firm.id,
        email: "admin@demo.com",
        passwordHash,
        firstName: "Demo",
        lastName: "Admin",
        role: "firm_admin",
        isActive: true,
      },
    });

    // Optional starter client
    await prisma.client.upsert({
      where: { id: "00000000-0000-0000-0000-000000000001" },
      update: {},
      create: {
        id: "00000000-0000-0000-0000-000000000001",
        firmId: firm.id,
        name: "Acme Holdings LLC",
      },
    });

    console.log("Seed complete. Login with admin@demo.com / Password123!");
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});


