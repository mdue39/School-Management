import Link from "next/link";
import { prisma } from "../../lib/prisma";

export const dynamic = "force-dynamic";

type Props = {
  searchParams: Promise<{ q?: string; withdrawn?: string; removed?: string }>;
};

// Case-insensitive "contains" filter; "as const" keeps the type exact for Prisma
const contains = (value: string) => ({
  contains: value,
  mode: "insensitive" as const,
});

export default async function StudentsPage({ searchParams }: Props) {
  const { q, withdrawn, removed } = await searchParams;
  const showWithdrawn = withdrawn === "1";
  const search = q?.trim();

  const students = await prisma.student.findMany({
    where: {
      // Hide withdrawn students unless asked to show them
      ...(showWithdrawn ? {} : { status: { not: "WITHDRAWN" as const } }),
      // Match the search text against name or admission number
      ...(search
        ? {
            OR: [
              { firstName: contains(search) },
              { lastName: contains(search) },
              { admissionNo: contains(search) },
            ],
          }
        : {}),
    },
    // Also load each student's latest class so we can show it
    include: {
      enrollments: {
        include: { class: true },
        orderBy: { enrolledOn: "desc" },
        take: 1,
      },
    },
    orderBy: [{ lastName: "asc" }, { firstName: "asc" }],
  });

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Students</h1>
        <Link href="/admit" className="text-blue-600 underline">
          Admit a student
        </Link>
      </div>

      {removed === "deleted" && (
        <p className="mt-4 rounded bg-green-100 p-3 text-green-800">
          Student deleted.
        </p>
      )}
      {removed === "withdrawn" && (
        <p className="mt-4 rounded bg-yellow-100 p-3 text-yellow-800">
          This student has attendance, results or invoices, so they were marked
          as withdrawn instead of being deleted.
        </p>
      )}

      {/* Search form: a GET form puts the text in the URL (?q=...) */}
      <form action="/students" className="mt-4 flex gap-2">
        <input
          name="q"
          defaultValue={search ?? ""}
          placeholder="Search name or admission number"
          className="w-full rounded border border-gray-300 bg-white p-2"
        />
        {showWithdrawn && <input type="hidden" name="withdrawn" value="1" />}
        <button className="rounded bg-gray-800 px-4 py-2 font-semibold text-white">
          Search
        </button>
      </form>

      <p className="mt-2 text-sm">
        {showWithdrawn ? (
          <Link href="/students" className="text-blue-600 underline">
            Hide withdrawn students
          </Link>
        ) : (
          <Link href="/students?withdrawn=1" className="text-blue-600 underline">
            Show withdrawn students
          </Link>
        )}
      </p>

      <table className="mt-4 w-full rounded border bg-white text-left">
        <thead className="border-b bg-gray-100">
          <tr>
            <th className="p-2">Admission no.</th>
            <th className="p-2">Name</th>
            <th className="p-2">Class</th>
            <th className="p-2">Status</th>
          </tr>
        </thead>
        <tbody>
          {students.map((s) => (
            <tr key={s.id} className="border-b">
              <td className="p-2">{s.admissionNo}</td>
              <td className="p-2">
                <Link href={`/students/${s.id}`} className="text-blue-600 underline">
                  {s.lastName}, {s.firstName}
                </Link>
              </td>
              <td className="p-2">{s.enrollments[0]?.class.name ?? "-"}</td>
              <td className="p-2">{s.status}</td>
            </tr>
          ))}
          {students.length === 0 && (
            <tr>
              <td colSpan={4} className="p-4 text-center text-gray-500">
                No students found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}