// This file creates the first admin user and sets up blood stock rows in the DB.
// Run it once after migrations: npx ts-node prisma/seed.ts

import { PrismaClient, BloodGroup } from '@prisma/client';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';

dotenv.config();

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Create admin user (only if it doesn't already exist)
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@bloodbank.com';
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@123';

  const existingAdmin = await prisma.user.findUnique({ where: { email: adminEmail } });

  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash(adminPassword, 12);
    await prisma.user.create({
      data: { email: adminEmail, passwordHash, role: 'ADMIN' },
    });
    console.log(`Admin created: ${adminEmail}`);
  } else {
    console.log(`Admin already exists: ${adminEmail}`);
  }

  // Create one blood stock row for each blood group (starts at 0 units)
  // upsert = create if not exists, skip if already there
  for (const bloodGroup of Object.values(BloodGroup)) {
    await prisma.bloodStock.upsert({
      where: { bloodGroup },
      update: {},
      create: { bloodGroup, availableUnits: 0 },
    });
  }
  console.log('Blood stock initialized.');

  console.log('Done!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
