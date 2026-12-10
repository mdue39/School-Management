import type { ReactNode } from "react";

type Props = {
  title: string;
  description?: string;
  action?: ReactNode; // for example a "New class" button
};

export default function PageHeader({ title, description, action }: Props) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-rule pb-5">
      <div>
        <h1 className="font-serif text-3xl font-semibold">{title}</h1>
        {description && (
          <p className="mt-1 max-w-prose text-sm text-ink-muted">{description}</p>
        )}
      </div>
      {action}
    </div>
  );
}