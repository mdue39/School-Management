import { prisma } from "../../lib/prisma";
import { saveAttendanceAction } from "./actions";

// Always read fresh data from the database
export const dynamic = "force-dynamic";

const OPTIONS = [
  { value: "PRESENT", label: "Present" },
  { value: "ABSENT", label: "Absent" },
  { value: "LATE", label: "Late" },
  { value: "EXCUSED", label: "Excused" },
];

const input = "mt-1 rounded border border-gray-300 bg-white p-2";

// In Next.js 16, searchParams (the ?key=value part of the URL) is a Promise
type Props = {
  searchParams: Promise<{ classId?: string; date?: string; saved?: string }>;
};

export default async function AttendancePage({ searchParams }: Props) {
  const { classId, date, saved } = await searchParams;
  const selectedDate = date ?? new Date().toISOString().slice(0, 10);
  const dayStart = new Date(`${selectedDate}T00:00:00.000Z`);

  // Classes for the dropdown (current academic year only)
  const classes = await prisma.schoolClass.findMany({
    where: { academicYear: { isCurrent: true } },
    orderBy: { name: "asc" },
  });

  // Only look up students and saved records once a class has been chosen
  const enrollments = classId
    ? await prisma.enrollment.findMany({
        where: { classId, status: "ENROLLED" },
        include: { student: true },
        orderBy: { student: { lastName: "asc" } },
      })
    : [];

  const records = classId
    ? await prisma.attendance.findMany({ where: { classId, date: dayStart } })
    : [];

  // Map of studentId -> already saved status, so the form shows earlier choices
  const savedStatus = new Map<string, string>(
    records.map((r) => [r.studentId, r.status])
  );

  return (
    <div>
      <h1 className="text-2xl font-bold">Attendance</h1>

      {/* Form 1: choose class and date. It submits as GET, so both go in the URL. */}
      <form action="/attendance" className="mt-6 flex flex-wrap items-end gap-3">
        <label className="block">
          Class
          <select
            name="classId"
            defaultValue={classId ?? ""}
            required
            className={`${input} block`}
          >
            <option value="">Select...</option>
            {classes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          Date
          <input
            type="date"
            name="date"
            defaultValue={selectedDate}
            required
            className={`${input} block`}
          />
        </label>
        <button
          type="submit"
          className="rounded bg-gray-800 px-4 py-2 font-semibold text-white hover:bg-gray-900"
        >
          Load
        </button>
      </form>

      {saved && (
        <p className="mt-4 rounded bg-green-100 p-3 text-green-800">
          Attendance saved.
        </p>
      )}

      {classId && enrollments.length === 0 && (
        <p className="mt-6">No students are enrolled in this class yet.</p>
      )}

      {/* Form 2: mark each student, shown only when a class is chosen */}
      {classId && enrollments.length > 0 && (
        <form action={saveAttendanceAction} className="mt-6">
          <input type="hidden" name="classId" value={classId} />
          <input type="hidden" name="date" value={selectedDate} />

          <ul className="divide-y rounded border bg-white">
            {enrollments.map(({ student }) => (
              <li
                key={student.id}
                className="flex flex-wrap items-center justify-between gap-3 p-3"
              >
                <span>
                  {student.lastName}, {student.firstName}{" "}
                  <span className="text-sm text-gray-500">
                    ({student.admissionNo})
                  </span>
                </span>
                <span className="flex gap-4">
                  {OPTIONS.map((o) => (
                    <label key={o.value} className="flex items-center gap-1">
                      <input
                        type="radio"
                        name={`status_${student.id}`}
                        value={o.value}
                        defaultChecked={
                          (savedStatus.get(student.id) ?? "PRESENT") === o.value
                        }
                      />
                      {o.label}
                    </label>
                  ))}
                </span>
              </li>
            ))}
          </ul>

          <button
            type="submit"
            className="mt-4 rounded bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700"
          >
            Save attendance
          </button>
        </form>
      )}
    </div>
  );
}