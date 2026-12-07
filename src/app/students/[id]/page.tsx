import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "../../../lib/prisma";
import { deleteStudentAction } from "../actions";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ updated?: string }>;
};

export default async function StudentPage({ params, searchParams }: Props) {
  // In Next.js 16, params and searchParams are Promises
  const { id } = await params;
  const { updated } = await searchParams;

  const student = await prisma.student.findUnique({
    where: { id },
    include: {
      guardians: { include: { guardian: true }, orderBy: { isPrimary: "desc" } },
      enrollments: { include: { class: true }, orderBy: { enrolledOn: "desc" } },
    },
  });
  if (!student) notFound(); // shows Next.js's 404 page

  // Count attendance records per status, e.g. PRESENT: 12, ABSENT: 2
  const attendance = await prisma.attendance.groupBy({
    by: ["status"],
    where: { studentId: id },
    _count: { _all: true },
  });

  return (
    <div>
      <Link href="/students" className="text-blue-600 underline">
        ← All students
      </Link>

      <div className="mt-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">
          {student.firstName} {student.lastName}
        </h1>
        <Link
          href={`/students/${student.id}/edit`}
          className="rounded bg-blue-600 px-4 py-2 font-semibold text-white"
        >
          Edit
        </Link>
      </div>

      {updated && (
        <p className="mt-4 rounded bg-green-100 p-3 text-green-800">
          Changes saved.
        </p>
      )}

      <dl className="mt-4 grid grid-cols-2 gap-2 rounded border bg-white p-4">
        <dt className="text-gray-500">Admission no.</dt>
        <dd>{student.admissionNo}</dd>
        <dt className="text-gray-500">Date of birth</dt>
        <dd>{student.dateOfBirth.toLocaleDateString("en-GB")}</dd>
        <dt className="text-gray-500">Gender</dt>
        <dd>{student.gender}</dd>
        <dt className="text-gray-500">Status</dt>
        <dd>{student.status}</dd>
        <dt className="text-gray-500">Address</dt>
        <dd>{student.address ?? "-"}</dd>
        <dt className="text-gray-500">Phone</dt>
        <dd>{student.phone ?? "-"}</dd>
        <dt className="text-gray-500">Current class</dt>
        <dd>{student.enrollments[0]?.class.name ?? "-"}</dd>
      </dl>

      <h2 className="mt-6 font-semibold">Guardians</h2>
      <ul className="mt-2 divide-y rounded border bg-white">
        {student.guardians.map(({ guardian, relationship, isPrimary }) => (
          <li key={guardian.id} className="p-3">
            {guardian.firstName} {guardian.lastName} ({relationship})
            {isPrimary && " - primary"}
            <div className="text-sm text-gray-500">
              {guardian.phone}
              {guardian.email ? ` · ${guardian.email}` : ""}
            </div>
          </li>
        ))}
      </ul>

      <h2 className="mt-6 font-semibold">Attendance summary</h2>
      <p className="mt-2">
        {attendance.length === 0
          ? "No attendance recorded yet."
          : attendance.map((a) => `${a.status}: ${a._count._all}`).join(" · ")}
      </p>

      {/* Delete: hidden inside <details> so it needs a deliberate extra click */}
      <details className="mt-8 rounded border border-red-300 p-4">
        <summary className="cursor-pointer font-semibold text-red-700">
          Remove this student
        </summary>
        <p className="mt-2 text-sm">
          If the student has no attendance, results or invoices, they are
          deleted permanently. Otherwise they are marked as withdrawn and their
          records are kept.
        </p>
        <form action={deleteStudentAction} className="mt-3">
          <input type="hidden" name="id" value={student.id} />
          <button className="rounded bg-red-600 px-4 py-2 font-semibold text-white">
            Yes, remove {student.firstName}
          </button>
        </form>
      </details>
    </div>
  );
}