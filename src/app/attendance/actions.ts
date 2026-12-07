"use server";

import { redirect } from "next/navigation";
import { prisma } from "../../lib/prisma";

// The only values the database accepts for attendance status
const STATUSES = ["PRESENT", "ABSENT", "LATE", "EXCUSED"] as const;
type Status = (typeof STATUSES)[number];

export async function saveAttendanceAction(formData: FormData) {
  const classId = String(formData.get("classId") ?? "");
  const dateStr = String(formData.get("date") ?? "");
  if (!classId || !dateStr) throw new Error("Missing class or date");

  // Midnight UTC, so the same calendar day always produces the same value
  const date = new Date(`${dateStr}T00:00:00.000Z`);

  // Every student's radio buttons are named "status_<studentId>"
  const entries = [...formData.entries()].filter(([key]) =>
    key.startsWith("status_")
  );

  // Save every student's record in one transaction: all of them, or none
  await prisma.$transaction(
    entries.map(([key, value]) => {
      const studentId = key.replace("status_", "");
      const status = String(value) as Status;
      if (!STATUSES.includes(status)) throw new Error("Invalid status");

      return prisma.attendance.upsert({
        where: { studentId_classId_date: { studentId, classId, date } },
        update: { status },
        create: { studentId, classId, date, status },
      });
    })
  );

  // Return to the same class and date, with a flag to show a success message
  redirect(`/attendance?classId=${classId}&date=${dateStr}&saved=1`);
}