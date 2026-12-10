import Link from "next/link";

type Props = {
  action: (formData: FormData) => Promise<void>; // the server action to run
  gradeLevels: { id: string; name: string }[];
  submitLabel: string;
  cancelHref: string;
  // Present only when editing: the saved values to pre-fill
  defaults?: {
    id: string;
    name: string;
    gradeLevelId: string;
    capacity: number | null;
  };
};

export default function ClassForm({
  action,
  gradeLevels,
  submitLabel,
  cancelHref,
  defaults,
}: Props) {
  return (
    <form action={action} className="panel max-w-lg space-y-5 p-6">
      {/* The hidden id tells the update action which class to change */}
      {defaults && <input type="hidden" name="id" value={defaults.id} />}

      <label className="field">
        Grade level
        <select
          name="gradeLevelId"
          required
          defaultValue={defaults?.gradeLevelId ?? ""}
          className="input"
        >
          <option value="" disabled>
            Choose a grade level
          </option>
          {gradeLevels.map((g) => (
            <option key={g.id} value={g.id}>
              {g.name}
            </option>
          ))}
        </select>
      </label>

      <label className="field">
        Class name
        <input
          name="name"
          required
          defaultValue={defaults?.name ?? ""}
          placeholder="Form 1A"
          className="input"
        />
        <span className="mt-1 block text-xs font-normal text-ink-muted">
          Must be unique within the academic year.
        </span>
      </label>

      <label className="field">
        Capacity (optional)
        <input
          name="capacity"
          type="number"
          min={1}
          defaultValue={defaults?.capacity ?? ""}
          className="input"
        />
      </label>

      <div className="flex gap-3 pt-2">
        <button className="btn btn-primary">{submitLabel}</button>
        <Link href={cancelHref} className="btn btn-secondary">
          Cancel
        </Link>
      </div>
    </form>
  );
}