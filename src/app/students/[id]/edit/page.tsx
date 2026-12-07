import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "../../../../lib/prisma";
import { updateStudentAction } from "../../actions";

export const dynamic = "force-dynamic";

const input = "mt-1 w-full rounded border border-gray-300 bg-white p-2";

type Props = { params: Promise<{ id: string }> };

export default async function EditStudentPage({ params }: Props) {
  const { id } = await params;

  const student = await prisma.student.findUnique({
    where: { id },
    include: {
      guardians: { include: { guardian: true }, orderBy: { isPrimary: "desc" } },
    },
  });
  if (!student) notFound();

  // We edit the primary guardian (the first one, because of the ordering)
  const link = student.guardians[0];

  return (
    <div>
      <Link href={`/students/${id}`} className="text-blue-600 underline">
        ← Back
      </Link>
      <h1 className="mt-4 text-2xl font-bold">
        Edit {student.firstName} {student.lastName}
      </h1>

      <form action={updateStudentAction} className="mt-6 space-y-4">
        {/* Hidden fields tell the server action which records to update */}
        <input type="hidden" name="id" value={student.id} />
        {link && <input type="hidden" name="guardianId" value={link.guardian.id} />}

        <h2 className="font-semibold">Student</h2>
        <label className="block">
          First name
          <input name="firstName" defaultValue={student.firstName} required className={input} />
        </label>
        <label className="block">
          Last name
          <input name="lastName" defaultValue={student.lastName} required className={input} />
        </label>
        <label className="block">
          Date of birth
          <input
            name="dateOfBirth"
            type="date"
            defaultValue={student.dateOfBirth.toISOString().slice(0, 10)}
            required
            className={input}
          />
        </label>
        <label className="block">
          Gender
          <select name="gender" defaultValue={student.gender} className={input}>
            <option value="MALE">Male</option>
            <option value="FEMALE">Female</option>
            <option value="OTHER">Other</option>
          </select>
        </label>
        <label className="block">
          Status
          <select name="status" defaultValue={student.status} className={input}>
            <option value="ACTIVE">Active</option>
            <option value="SUSPENDED">Suspended</option>
            <option value="GRADUATED">Graduated</option>
            <option value="WITHDRAWN">Withdrawn</option>
          </select>
        </label>
        <label className="block">
          Address (optional)
          <input name="address" defaultValue={student.address ?? ""} className={input} />
        </label>
        <label className="block">
          Phone (optional)
          <input name="phone" defaultValue={student.phone ?? ""} className={input} />
        </label>

        {link && (
          <>
            <h2 className="pt-4 font-semibold">Primary guardian</h2>
            <label className="block">
              First name
              <input name="guardianFirstName" defaultValue={link.guardian.firstName} required className={input} />
            </label>
            <label className="block">
              Last name
              <input name="guardianLastName" defaultValue={link.guardian.lastName} required className={input} />
            </label>
            <label className="block">
              Phone
              <input name="guardianPhone" defaultValue={link.guardian.phone} required className={input} />
            </label>
            <label className="block">
              Email (optional)
              <input name="guardianEmail" type="email" defaultValue={link.guardian.email ?? ""} className={input} />
            </label>
            <label className="block">
              Relationship
              <input name="relationship" defaultValue={link.relationship} required className={input} />
            </label>
          </>
        )}

        <button className="rounded bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700">
          Save changes
        </button>
      </form>
    </div>
  );
}