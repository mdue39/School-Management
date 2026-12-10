import Link from "next/link";
import PageHeader from "../../components/PageHeader";
import { prisma } from "../../lib/prisma";

export const metadata = { title: "Classes" };
export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<{ saved?: string }> };

const MESSAGES: Record<string, string> = {
  created: "Class created.",
  updated: "Changes saved.",
  deleted: "Class deleted.",
};

export default async function ClassesPage({ searchParams }: Props) {
  const { saved } = await searchParams;
  const message = saved ? MESSAGES[saved] : undefined;

  const classes = await prisma.schoolClass.findMany({
    where: { academicYear: { isCurrent: true } },
    // _count lets the database count each class's enrollments for us
    include: { gradeLevel: true, _count: { select: { enrollments: true } } },
    orderBy: [{ gradeLevel: { order: "asc" } }, { name: "asc" }],
  });

  return (
    <div>
      <PageHeader
        title="Classes"
        description="Classes for the current academic year."
        action={
          <Link href="/classes/new" className="btn btn-primary">
            New class
          </Link>
        }
      />

      {message && (
        <p className="mb-4 rounded-md border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-900">
          {message}
        </p>
      )}

      {classes.length === 0 ? (
        <div className="panel p-8 text-center">
          <p className="font-medium">No classes yet</p>
          <p className="mt-1 text-sm text-ink-muted">
            Create a class so students can be admitted into it.
          </p>
          <Link href="/classes/new" className="btn btn-primary mt-4">
            Create class
          </Link>
        </div>
      ) : (
        <div className="panel overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>Class</th>
                <th>Grade level</th>
                <th>Students</th>
                <th>
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {classes.map((c) => (
                <tr key={c.id}>
                  <td className="font-medium">{c.name}</td>
                  <td>{c.gradeLevel.name}</td>
                  <td>
                    {c._count.enrollments}
                    {c.capacity ? ` of ${c.capacity}` : ""}
                  </td>
                  <td className="text-right">
                    <Link
                      href={`/classes/${c.id}/edit`}
                      className="font-medium text-chalk underline"
                    >
                      Edit
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}