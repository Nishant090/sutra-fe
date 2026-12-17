import { Link } from "react-router";

interface AttentionTileProps {
  label: string;
  count: number;
  to: string;
  // "warning" and "danger" light up only when there is something to do
  tone?: "neutral" | "warning" | "danger";
}

const ACTIVE_STYLE = {
  neutral: "border-border bg-white",
  warning: "border-amber-300 bg-amber-50",
  danger: "border-red-300 bg-red-50",
};

const COUNT_STYLE = {
  neutral: "text-text-primary",
  warning: "text-warning",
  danger: "text-danger",
};

// A clickable box: how many things need attention, and where to fix them
export default function AttentionTile({
  label,
  count,
  to,
  tone = "neutral",
}: AttentionTileProps) {
  // Nothing to do = calm look, whatever the tone
  const style = count > 0 ? tone : "neutral";

  return (
    <Link
      to={to}
      className={`rounded-xl border p-4 transition-shadow hover:shadow-sm ${ACTIVE_STYLE[style]}`}
    >
      <p className={`text-2xl font-bold ${COUNT_STYLE[style]}`}>{count}</p>
      <p className="mt-1 text-sm text-text-secondary">{label}</p>
    </Link>
  );
}