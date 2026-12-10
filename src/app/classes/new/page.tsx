import PageHeader from "../../../components/PageHeader";
import { prisma } from "../../../lib/prisma";
import ClassForm from "../ClassForm";
import { createClassAction } from "../actions";

export const metadata = { title: "New class" };
export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<{ error?: string }> };

export default async function NewClassPage({ searchParams }: Props) {
  const { error } = await searchParams;
  const gradeLevels = await prisma.gradeLevel.findMany({
    orderBy: { order: "asc" },
  });

  return (
    <div>
      <PageHeader
        title="New class"
        description="Classes belong to the current academic year."
      />

      {error === "duplicate" && (
        <p className="mb-4 max-w-lg rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900">
          A class with that name already exists this year. Choose a different name.
        </p>
      )}

      <ClassForm
        action={createClassAction}
        gradeLevels={gradeLevels}
        submitLabel="Create class"
        cancelHref="/classes"
      />
    </div>
  );
}