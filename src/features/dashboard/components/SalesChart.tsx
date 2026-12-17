import { formatPrice } from "../../../lib/format";
import type { SalesDay } from "../types/dashboard.type";

// "2026-12-11" -> "11 Dec"
function shortDate(date: string): string {
  return new Date(`${date}T00:00:00`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
  });
}

// A bar chart made from plain <div>s, so no chart library is needed.
// Each bar is as tall as that day's revenue compared to the best day.
export default function SalesChart({ days }: { days: SalesDay[] }) {
  const max = Math.max(...days.map((day) => day.revenue), 0);
  const total = days.reduce((sum, day) => sum + day.revenue, 0);

  const bestDay = days.reduce<SalesDay | null>(
    (best, day) => (day.revenue > (best?.revenue ?? 0) ? day : best),
    null
  );

  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-2xl font-bold text-text-primary">
          {formatPrice(total)}
        </p>

        <p className="text-sm text-text-secondary">
          {bestDay
            ? `Best day: ${shortDate(bestDay.date)} · ${formatPrice(bestDay.revenue)}`
            : "No paid orders in this period"}
        </p>
      </div>

      <div
        role="img"
        aria-label={`Revenue for the last ${days.length} days: ${formatPrice(total)}`}
        className="mt-6 flex h-48 items-end gap-1.5 sm:gap-2"
      >
        {days.map((day, index) => {
          const isToday = index === days.length - 1;
          const height = max > 0 ? Math.max((day.revenue / max) * 100, 3) : 0;

          return (
            <div
              key={day.date}
              className="flex h-full flex-1 items-end"
              title={`${shortDate(day.date)}: ${formatPrice(day.revenue)} (${day.orders} paid ${day.orders === 1 ? "order" : "orders"})`}
            >
              <div
                className={`w-full rounded-t ${
                  day.revenue === 0
                    ? "bg-border"
                    : isToday
                      ? "bg-accent"
                      : "bg-primary"
                }`}
                style={{ height: day.revenue === 0 ? "2px" : `${height}%` }}
              />
            </div>
          );
        })}
      </div>

      {/* Day of the month under each bar */}
      <div className="mt-2 flex gap-1.5 sm:gap-2">
        {days.map((day) => (
          <span
            key={day.date}
            className="flex-1 text-center text-[10px] text-text-secondary sm:text-xs"
          >
            {Number(day.date.slice(8))}
          </span>
        ))}
      </div>

      <p className="mt-3 text-xs text-text-secondary">
        Paid orders only, by the day the money arrived. Hover a bar for details.
      </p>
    </div>
  );
}