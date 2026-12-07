import Link from "next/link";
import { prisma } from "../lib/prisma";

// Always read fresh numbers from the database instead of a cached copy
export const dynamic = "force-dynamic";

export default async function HomePage() {
  // Run both count queries at the same time instead of one after the other
  const [students, classes] = await Promise.all([
    prisma.student.count(),
    prisma.schoolClass.count(),
  ]);

  return (
    <div>
      <h1 className="text-2xl font-bold">School Management System</h1>
      <p className="mt-4">Students: {students}</p>
      <p>Classes: {classes}</p>

      <nav className="mt-6 flex flex-col gap-2">
        <Link href="/admit" className="text-blue-600 underline">
          Admit a student
        </Link>
        <Link href="/students" className="text-blue-600 underline">
          View students
        </Link>
        <Link href="/attendance" className="text-blue-600 underline">
          Mark attendance
        </Link>
      </nav>
    </div>
  );
}