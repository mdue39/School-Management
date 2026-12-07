import { prisma } from "../../lib/prisma";
import { admitStudentAction } from "./actions";

// Always read fresh data from the database instead of caching this page
export const dynamic = "force-dynamic";

// Shared Tailwind classes so every input looks the same
const input = "mt-1 w-full rounded border border-gray-300 bg-white p-2";

export default async function AdmitPage() {
  // Load the classes of the current academic year for the dropdown
  const classes = await prisma.schoolClass.findMany({
    where: { academicYear: { isCurrent: true } },
    orderBy: { name: "asc" },
  });

  return (
    <div>
      <h1 className="text-2xl font-bold">Admit a student</h1>

      <form action={admitStudentAction} className="mt-6 space-y-4">
        <h2 className="font-semibold">Student</h2>
        <label className="block">
          First name
          <input name="firstName" required className={input} />
        </label>
        <label className="block">
          Last name
          <input name="lastName" required className={input} />
        </label>
        <label className="block">
          Date of birth
          <input name="dateOfBirth" type="date" required className={input} />
        </label>
        <label className="block">
          Gender
          <select name="gender" required className={input}>
            <option value="">Select...</option>
            <option value="MALE">Male</option>
            <option value="FEMALE">Female</option>
            <option value="OTHER">Other</option>
          </select>
        </label>
        <label className="block">
          Address (optional)
          <input name="address" className={input} />
        </label>

        <h2 className="pt-4 font-semibold">Guardian</h2>
        <label className="block">
          First name
          <input name="guardianFirstName" required className={input} />
        </label>
        <label className="block">
          Last name
          <input name="guardianLastName" required className={input} />
        </label>
        <label className="block">
          Phone
          <input name="guardianPhone" required className={input} />
        </label>
        <label className="block">
          Email (optional)
          <input name="guardianEmail" type="email" className={input} />
        </label>
        <label className="block">
          Relationship (e.g. Mother, Father, Uncle)
          <input name="relationship" required className={input} />
        </label>

        <h2 className="pt-4 font-semibold">Class</h2>
        <label className="block">
          Class
          <select name="classId" required className={input}>
            <option value="">Select...</option>
            {classes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>

        <button
          type="submit"
          className="rounded bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700"
        >
          Admit student
        </button>
      </form>
    </div>
  );
}