import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const email = "admin@verajewels.com";
  const existing = await prisma.user.findUnique({ where: { email } });

  if (existing) {
    console.log("Admin user already exists - skipping.");
    return;
  }

  const password = await bcrypt.hash("vera2024", 10);
  const admin = await prisma.user.create({
    data: { name: "Admin", email, password, role: "admin" },
  });

  console.log(`Admin user created: ${admin.email}`);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
