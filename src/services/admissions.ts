import { prisma } from "../lib/prisma";

type AdmitInput = {
  student: {
    firstName: string;
    lastName: string;
    dateOfBirth: Date;
    gender: "MALE" | "FEMALE" | "OTHER";
    address?: string;
    phone?: string;
  };
  guardian: {
    firstName: string;
    lastName: string;
    phone: string;
    email?: string;
    relationship: string; // e.g. Mother, Father, Uncle
  };
  classId: string;
};

export async function admitStudent({ student, guardian, classId }: AdmitInput) {
  const { relationship, ...guardianData } = guardian;

  const year = await prisma.academicYear.findFirst({ where: { isCurrent: true } });
  if (!year) throw new Error("No current academic year is set");

  // Find the highest admission number already used this year, e.g. "2027-0007"
  const last = await prisma.student.findFirst({
    where: { admissionNo: { startsWith: `${year.name}-` } },
    orderBy: { admissionNo: "desc" },
    select: { admissionNo: true },
  });

  // Take the part after the dash (0007 becomes 7), or start from 0 if none exist
  const lastNumber = last ? Number(last.admissionNo.split("-")[1]) : 0;

  // Add one and pad with zeros to four digits: 8 becomes "2027-0008"
  const admissionNo = `${year.name}-${String(lastNumber + 1).padStart(4, "0")}`;

  // One create call with nested writes. Prisma saves the student, guardian,
  // the link between them and the enrollment together, or not at all.
  return prisma.student.create({
    data: {
      admissionNo,
      ...student,
      guardians: {
        create: {
          relationship,
          isPrimary: true,
          guardian: { create: guardianData },
        },
      },
      enrollments: { create: { classId } },
    },
    include: {
      guardians: { include: { guardian: true } },
      enrollments: true,
    },
  });
}