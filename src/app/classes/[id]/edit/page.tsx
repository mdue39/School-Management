import { notFound } from "next/navigation";
import PageHeader from "../../../../components/PageHeader";
import { prisma } from "../../../../lib/prisma";
import ClassForm from "../../ClassForm";
import { updateClassAction, deleteClassAction } from "../../actions";

export const metadata = { title: "Edit class" };
export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
};

export default async function EditClassPage({ params, searchParams }: Props) {
  // In Next.js 16, params and searchParams are Promises
  const { id } = await params;
  const { error } = await searchParams;

  const cls = await prisma.schoolClass.findUnique({ where: { id } });
  if (!cls) notFound();

  const [gradeLevels, enrolled, attendance] = await Promise.all([
    prisma.gradeLevel.findMany({ orderBy: { order: "asc" } }),
    prisma.enrollment.count({ where: { classId: id } }),
    prisma.attendance.count({ where: { classId: id } }),
  ]);
  const canDelete = enrolled + attendance === 0;

  return (
    <div>
      <PageHeader title={`Edit ${cls.name}`} />

      {error === "duplicate" && (
        <p className="mb-4 max-w-lg rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900">
          A class with that name already exists this year. Choose a different name.
        </p>
      )}
      {error === "inuse" && (
        <p className="mb-4 max-w-lg rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900">
          This class has students or attendance records, so it can't be deleted.
        </p>
      )}

      <ClassForm
        action={updateClassAction}
        gradeLevels={gradeLevels}
        submitLabel="Save changes"
        cancelHref="/classes"
        defaults={{
          id: cls.id,
          name: cls.name,
          gradeLevelId: cls.gradeLevelId,
          capacity: cls.capacity,
        }}
      />

      <section className="mt-10 max-w-lg border-t border-rule pt-6">
        <h2 className="text-lg font-semibold">Delete this class</h2>
        {canDelete ? (
          // <details> collapses the button, so deleting takes a deliberate extra click
          <details className="mt-3">
            <summary className="cursor-pointer text-sm font-medium text-red-800">
              Show delete option
            </summary>
            <p className="mt-2 text-sm text-ink-muted">
              This permanently removes the class. It can't be undone.
            </p>
            <form action={deleteClassAction} className="mt-3">
              <input type="hidden" name="id" value={cls.id} />
              <button className="btn btn-danger">Delete {cls.name}</button>
            </form>
          </details>
        ) : (
          <p className="mt-2 text-sm text-ink-muted">
            This class has {enrolled} enrolled student{enrolled === 1 ? "" : "s"}
            {attendance > 0 ? " and attendance records" : ""}, so it can't be
            deleted.
          </p>
        )}
      </section>
    </div>
  );
}