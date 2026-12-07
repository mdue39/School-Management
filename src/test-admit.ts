import { prisma } from "./lib/prisma";
import { admitStudent } from "./services/admissions";

const year = await prisma.academicYear.findFirstOrThrow({ where: { isCurrent: true } });
const form1 = await prisma.gradeLevel.findUniqueOrThrow({ where: { name: "Form 1" } });

const form1A = await prisma.schoolClass.upsert({
  where: { academicYearId_name: { academicYearId: year.id, name: "Form 1A" } },
  update: {},
  create: { academicYearId: year.id, gradeLevelId: form1.id, name: "Form 1A", capacity: 40 },
});

const student = await admitStudent({
  student: {
    firstName: "Tendai",
    lastName: "Moyo",
    dateOfBirth: new Date("2013-05-14"),
    gender: "MALE",
  },
  guardian: {
    firstName: "Grace",
    lastName: "Moyo",
    phone: "+263771234567",
    relationship: "Mother",
  },
  classId: form1A.id,
});

console.log(student);
await prisma.$disconnect();