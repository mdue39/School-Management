import { prisma } from "./lib/prisma";

const levels = await prisma.gradeLevel.findMany({ orderBy: { order: "asc" } });
console.log(levels.map((l) => l.name));

await prisma.$disconnect();