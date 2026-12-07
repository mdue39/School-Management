"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { admitStudent } from "../../services/admissions";

export async function admitStudentAction(formData: FormData) {
  // Read a field from the submitted form as trimmed text
  const get = (name: string) => String(formData.get(name) ?? "").trim();

  const firstName = get("firstName");
  const lastName = get("lastName");
  const dateOfBirth = get("dateOfBirth");
  const gender = get("gender");
  const guardianFirstName = get("guardianFirstName");
  const guardianLastName = get("guardianLastName");
  const guardianPhone = get("guardianPhone");
  const relationship = get("relationship");
  const classId = get("classId");

  // Basic check: every required field must be filled in
  if (
    !firstName || !lastName || !dateOfBirth || !gender ||
    !guardianFirstName || !guardianLastName || !guardianPhone ||
    !relationship || !classId
  ) {
    throw new Error("Please fill in all required fields.");
  }

  // Reuse the function we already wrote and tested
  await admitStudent({
    student: {
      firstName,
      lastName,
      dateOfBirth: new Date(dateOfBirth),
      gender: gender as "MALE" | "FEMALE" | "OTHER",
      address: get("address") || undefined,
    },
    guardian: {
      firstName: guardianFirstName,
      lastName: guardianLastName,
      phone: guardianPhone,
      email: get("guardianEmail") || undefined,
      relationship,
    },
    classId,
  });

  // Tell Next.js the home page's numbers are out of date, then go there
  revalidatePath("/");
  redirect("/");
}