import type { ReactNode } from "react";

interface StatCardProps {
  label: string;
  value: string;
  hint?: string;
  icon: ReactNode;
}

// One big number with a label, e.g. "Revenue today  Rs. 3,000"
export default function StatCard({ label, value, hint, icon }: StatCardProps) {
  return (
    <div className="rounded-xl border border-border bg-white p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm text-text-secondary">{label}</p>

        <span className="rounded-lg bg-primary-light p-2 text-primary">
          {icon}
        </span>
      </div>

      <p className="mt-3 text-2xl font-bold text-text-primary">{value}</p>

      {hint && <p className="mt-1 text-xs text-text-secondary">{hint}</p>}
    </div>
  );
}