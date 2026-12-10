"use server";

import { redirect } from "next/navigation";
import { prisma } from "../../lib/prisma";

// Turn the form's capacity text into a number, or null when left empty
function readCapacity(formData: FormData) {
  const raw = String(formData.get("capacity") ?? "").trim();
  if (!raw) return null;
  const n = Number(raw);
  if (!Number.isInteger(n) || n < 1) {
    throw new Error("Capacity must be a whole number above zero.");
  }
  return n;
}

export async function createClassAction(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const gradeLevelId = String(formData.get("gradeLevelId") ?? "");
  if (!name || !gradeLevelId) {
    throw new Error("Class name and grade level are required.");
  }
  const capacity = readCapacity(formData);

  const year = await prisma.academicYear.findFirst({ where: { isCurrent: true } });
  if (!year) throw new Error("No current academic year is set.");

  // Two classes in one year can't share a name, so check before saving
  const clash = await prisma.schoolClass.findUnique({
    where: { academicYearId_name: { academicYearId: year.id, name } },
  });
  if (clash) redirect("/classes/new?error=duplicate");

  await prisma.schoolClass.create({
    data: { name, gradeLevelId, capacity, academicYearId: year.id },
  });

  redirect("/classes?saved=created");
}

export async function updateClassAction(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  const gradeLevelId = String(formData.get("gradeLevelId") ?? "");
  if (!id || !name || !gradeLevelId) {
    throw new Error("Class name and grade level are required.");
  }
  const capacity = readCapacity(formData);

  const existing = await prisma.schoolClass.findUniqueOrThrow({ where: { id } });

  // The name must be unique, apart from this class itself
  const clash = await prisma.schoolClass.findFirst({
    where: {
      academicYearId: existing.academicYearId,
      name,
      NOT: { id },
    },
  });
  if (clash) redirect(`/classes/${id}/edit?error=duplicate`);

  await prisma.schoolClass.update({
    where: { id },
    data: { name, gradeLevelId, capacity },
  });

  redirect("/classes?saved=updated");
}

export async function deleteClassAction(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  if (!id) throw new Error("Missing class id.");

  // Never delete a class that has students or attendance history,
  // because deleting it would also wipe those records
  const [enrolled, attendance] = await Promise.all([
    prisma.enrollment.count({ where: { classId: id } }),
    prisma.attendance.count({ where: { classId: id } }),
  ]);
  if (enrolled + attendance > 0) redirect(`/classes/${id}/edit?error=inuse`);

  await prisma.schoolClass.delete({ where: { id } });

  redirect("/classes?saved=deleted");
}