import "dotenv/config";
import { PrismaClient } from "../generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function main() {
  // Grade levels
  for (let i = 1; i <= 6; i++) {
    await prisma.gradeLevel.upsert({
      where: { name: `Form ${i}` },
      update: {},
      create: { name: `Form ${i}`, order: i },
    });
  }

  // Subjects
  const subjects = [
    ["ENG", "English Language"],
    ["MATH", "Mathematics"],
    ["SCI", "Combined Science"],
    ["HIST", "History"],
    ["GEO", "Geography"],
    ["CS", "Computer Science"],
    ["SHO", "Shona"],
    ["NDE", "Ndebele"],
  ];
  for (const [code, name] of subjects) {
    await prisma.subject.upsert({
      where: { code },
      update: {},
      create: { code, name },
    });
  }

  // Academic year with three terms (adjust the dates to your school calendar)
  const year = await prisma.academicYear.upsert({
    where: { name: "2027" },
    update: {},
    create: {
      name: "2027",
      startDate: new Date("2027-01-12"),
      endDate: new Date("2027-12-03"),
      isCurrent: true,
    },
  });

  const terms = [
    ["Term 1", "2027-01-12", "2027-04-09"],
    ["Term 2", "2027-05-04", "2027-08-06"],
    ["Term 3", "2027-09-07", "2027-12-03"],
  ];
  for (const [name, start, end] of terms) {
    await prisma.term.upsert({
      where: { academicYearId_name: { academicYearId: year.id, name } },
      update: {},
      create: {
        academicYearId: year.id,
        name,
        startDate: new Date(start),
        endDate: new Date(end),
      },
    });
  }

  // Admin user
  await prisma.user.upsert({
    where: { email: "admin@school.local" },
    update: {},
    create: {
      email: "admin@school.local",
      passwordHash: await bcrypt.hash("ChangeMe123!", 10),
      role: "ADMIN",
    },
  });

  console.log("Seed complete");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());