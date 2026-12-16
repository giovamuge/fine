// The month as a runway (design.md): one column per day. Past days show the variable
// spending, in ember when it ran well over the even pace; today is outlined; the days still
// to come are hatched at the daily allowance, up to the last day of the month.
import { euro } from "@/lib/format";
import { t } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function Runway({
  spent,
  daysInMonth,
  pace,
  perDay,
  label,
}: {
  /** Variable spending per day, from the 1st to today included. */
  spent: number[];
  daysInMonth: number;
  /** The even daily pace of the month's variable budget: days above it by 30% stand out. */
  pace: number;
  /** What can still be spent each remaining day. */
  perDay: number;
  /** Accessible summary of the chart. */
  label: string;
}) {
  const today = spent.length;
  const top = Math.max(...spent, perDay, pace, 1) * 1.08;
  const h = (v: number) => `${Math.max(0, Math.min(1, v / top)) * 100}%`;
  const showLabel = (d: number) => d === 1 || d === today || d === daysInMonth || (d % 5 === 0 && Math.abs(d - today) > 1 && daysInMonth - d > 1);
  return (
    <div role="img" aria-label={label} className="flex flex-col gap-2">
      <div className="grid h-40 items-end gap-[3px] sm:h-48 sm:gap-1.5" style={{ gridTemplateColumns: `repeat(${daysInMonth}, minmax(0, 1fr))` }}>
        {Array.from({ length: daysInMonth }, (_, i) => {
          const d = i + 1;
          const v = spent[i] ?? 0;
          if (d < today) {
            return (
              <div
                key={d}
                title={`${d}: ${euro(v)}`}
                className={cn("min-h-[3px] rounded-[4px]", pace > 0 && v > pace * 1.3 ? "bg-warning" : "bg-muted-foreground/70")}
                style={{ height: h(v) }}
              />
            );
          }
          if (d === today) {
            return (
              <div key={d} className="relative h-full" title={`${t("oggi")}: ${euro(v)}`}>
                <div className="absolute inset-x-0 bottom-0 rounded-[4px] border-2 border-foreground" style={{ height: h(Math.max(perDay, v)) }} />
                <div className="absolute inset-x-0 bottom-0 rounded-[3px] bg-muted-foreground/70" style={{ height: h(v) }} />
              </div>
            );
          }
          return (
            <div
              key={d}
              className="rounded-[4px] opacity-70"
              style={{ height: h(perDay), backgroundImage: "repeating-linear-gradient(135deg, var(--positive) 0 2px, transparent 2px 7px)" }}
            />
          );
        })}
      </div>
      <div className="grid text-xs text-muted-foreground tabular" style={{ gridTemplateColumns: `repeat(${daysInMonth}, minmax(0, 1fr))` }} aria-hidden="true">
        {Array.from({ length: daysInMonth }, (_, i) => (
          <span key={i} className={cn("text-center whitespace-nowrap", i + 1 === today && "font-bold text-foreground")}>
            {showLabel(i + 1) ? (i + 1 === today ? t("oggi") : i + 1) : ""}
          </span>
        ))}
      </div>
    </div>
  );
}

export function RunwayLegend() {
  const dot = "inline-block size-2.5 rounded-[3px] align-[-1px]";
  return (
    <span className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
      <span>
        <span className={cn(dot, "bg-muted-foreground/70")} /> {t("speso")}
      </span>
      <span>
        <span className={cn(dot, "bg-warning")} /> {t("oltre il ritmo")}
      </span>
      <span>
        <span className={cn(dot, "bg-positive")} /> {t("disponibile")}
      </span>
    </span>
  );
}
