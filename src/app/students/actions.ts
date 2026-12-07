"use server";

import { redirect } from "next/navigation";
import { prisma } from "../../lib/prisma";

const GENDERS = ["MALE", "FEMALE", "OTHER"] as const;
const STATUSES = ["ACTIVE", "SUSPENDED", "GRADUATED", "WITHDRAWN"] as const;

type Gender = (typeof GENDERS)[number];
type StudentStatus = (typeof STATUSES)[number];

export async function updateStudentAction(formData: FormData) {
  const get = (name: string) => String(formData.get(name) ?? "").trim();

  const id = get("id");
  const gender = get("gender") as Gender;
  const status = get("status") as StudentStatus;

  if (!id || !get("firstName") || !get("lastName") || !get("dateOfBirth")) {
    throw new Error("Please fill in all required fields.");
  }
  if (!GENDERS.includes(gender) || !STATUSES.includes(status)) {
    throw new Error("Invalid gender or status.");
  }

  // Save the student and the guardian together: both succeed or neither does
  await prisma.$transaction(async (tx) => {
    await tx.student.update({
      where: { id },
      data: {
        firstName: get("firstName"),
        lastName: get("lastName"),
        dateOfBirth: new Date(get("dateOfBirth")),
        gender,
        status,
        // null clears an optional field; leaving a field out would keep the old value
        address: get("address") || null,
        phone: get("phone") || null,
      },
    });

    const guardianId = get("guardianId");
    if (guardianId) {
      await tx.guardian.update({
        where: { id: guardianId },
        data: {
          firstName: get("guardianFirstName"),
          lastName: get("guardianLastName"),
          phone: get("guardianPhone"),
          email: get("guardianEmail") || null,
        },
      });
      // The relationship (Mother, Father...) lives on the link between the two
      await tx.studentGuardian.update({
        where: { studentId_guardianId: { studentId: id, guardianId } },
        data: { relationship: get("relationship") },
      });
    }
  });

  redirect(`/students/${id}?updated=1`);
}

export async function deleteStudentAction(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  if (!id) throw new Error("Missing student id");

  // Does this student have any history that must not be lost?
  const [attendance, results, invoices] = await Promise.all([
    prisma.attendance.count({ where: { studentId: id } }),
    prisma.result.count({ where: { studentId: id } }),
    prisma.invoice.count({ where: { studentId: id } }),
  ]);

  if (attendance + results + invoices > 0) {
    // Has history: keep everything and just mark the student as withdrawn
    await prisma.student.update({
      where: { id },
      data: { status: "WITHDRAWN" },
    });
    redirect("/students?removed=withdrawn");
  }

  // No history: remember the guardians, delete the student, then tidy up
  const links = await prisma.studentGuardian.findMany({
    where: { studentId: id },
    select: { guardianId: true },
  });

  await prisma.$transaction(async (tx) => {
    // Enrollments and guardian links are removed automatically (cascade)
    await tx.student.delete({ where: { id } });

    // Delete a guardian only if no other child is linked to them
    for (const { guardianId } of links) {
      const others = await tx.studentGuardian.count({ where: { guardianId } });
      if (others === 0) await tx.guardian.delete({ where: { id: guardianId } });
    }
  });

  redirect("/students?removed=deleted");
}