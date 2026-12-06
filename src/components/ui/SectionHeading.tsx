import type { ReactNode } from "react";

interface SectionHeadingProps {
  title: string;
  description?: string;
  // Optional link or button shown on the right
  action?: ReactNode;
}

export default function SectionHeading({
  title,
  description,
  action,
}: SectionHeadingProps) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4">
      <div>
        <h2 className="text-xl font-semibold text-text-primary sm:text-2xl">
          {title}
        </h2>

        {description && (
          <p className="mt-1 text-sm text-text-secondary">{description}</p>
        )}
      </div>

      {action}
    </div>
  );
}
