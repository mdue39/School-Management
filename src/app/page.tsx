import Link from "next/link";
import PageHeader from "../components/PageHeader";
import { prisma } from "../lib/prisma";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  // Run the three queries at the same time instead of one after the other
  const [year, students, classes] = await Promise.all([
    prisma.academicYear.findFirst({ where: { isCurrent: true } }),
    prisma.student.count({ where: { status: "ACTIVE" } }),
    prisma.schoolClass.count({ where: { academicYear: { isCurrent: true } } }),
  ]);

  // The setup steps are ticked off as the data appears
  const steps = [
    {
      done: classes > 0,
      title: "Create a class",
      text: "Students are admitted into a class, so set one up first.",
      href: "/classes/new",
      action: "Create class",
    },
    {
      done: students > 0,
      title: "Admit a student",
      text: "Record the student and a guardian, and place them in a class.",
      href: "/admit",
      action: "Admit student",
    },
  ];
  const setupFinished = steps.every((s) => s.done);

  return (
    <div>
      <PageHeader
        title="Overview"
        description={
          year ? `Academic year ${year.name}` : "No current academic year is set."
        }
      />

      <dl className="panel grid max-w-md grid-cols-2 divide-x divide-rule">
        <div className="p-5">
          <dt className="text-sm text-ink-muted">Active students</dt>
          <dd className="mt-1 font-serif text-3xl font-semibold">{students}</dd>
        </div>
        <div className="p-5">
          <dt className="text-sm text-ink-muted">Classes this year</dt>
          <dd className="mt-1 font-serif text-3xl font-semibold">{classes}</dd>
        </div>
      </dl>

      {!setupFinished ? (
        <section className="mt-10">
          <h2 className="text-xl font-semibold">Get started</h2>
          <ol className="panel mt-4 max-w-2xl divide-y divide-rule">
            {steps.map((step) => (
              <li
                key={step.title}
                className="flex flex-wrap items-center justify-between gap-3 p-4"
              >
                <div>
                  <p className="font-medium">{step.title}</p>
                  <p className="text-sm text-ink-muted">{step.text}</p>
                </div>
                {step.done ? (
                  <span className="text-sm font-medium text-green-800">Done</span>
                ) : (
                  <Link href={step.href} className="btn btn-primary">
                    {step.action}
                  </Link>
                )}
              </li>
            ))}
          </ol>
        </section>
      ) : (
        <section className="mt-10 flex flex-wrap gap-3">
          <Link href="/attendance" className="btn btn-primary">
            Mark attendance
          </Link>
          <Link href="/admit" className="btn btn-secondary">
            Admit student
          </Link>
          <Link href="/classes" className="btn btn-secondary">
            View classes
          </Link>
        </section>
      )}
    </div>
  );
}