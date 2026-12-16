// How a budget is shown: full card (Budget page) and compact row (Overview, Analisi).
import { TriangleAlert } from "lucide-react";
import { Meter } from "@/components/Meter";
import { GOAL_SHORT, STATE_LABEL } from "@/lib/budget-rules";
import { euro, fmtDateShort, percent } from "@/lib/format";
import type { BudgetState, BudgetStatus } from "@/lib/types";
import { cn } from "@/lib/utils";
import { t } from "@/lib/i18n";

/** The signature dot: the color of the state, next to its name in plain text. */
const STATE_DOT: Record<BudgetState, string> = {
  ok: "bg-positive",
  in_linea: "bg-muted-foreground",
  raggiunto: "bg-positive",
  attenzione: "bg-warning",
  indietro: "bg-warning",
  sforato: "bg-destructive",
  mancato: "bg-destructive",
  sospeso: "bg-muted-foreground/50",
};

/** Risk ordering for "closest to the limit" lists. */
export function risk(b: BudgetStatus): number {
  const base = { sforato: 4, mancato: 3, attenzione: 3, indietro: 2, ok: 1, in_linea: 1, raggiunto: 0, sospeso: -1 }[b.state];
  return base * 10 + b.used;
}

export function remainingText(b: BudgetStatus): string {
  if (b.phase === "upcoming") return t("Inizia il {date}", { date: fmtDateShort(b.start) });
  if (b.goal === "max_spend") {
    if (b.remaining < 0) return t("Sforato di {amount}", { amount: euro(-b.remaining) });
    const left = t("Restano {amount}", { amount: euro(b.remaining) });
    return b.per_day !== null && b.phase === "active" ? `${left} · ${t("{amount} al giorno", { amount: euro(b.per_day) })}` : left;
  }
  return b.remaining > 0 ? t("Mancano {amount}", { amount: euro(b.remaining) }) : t("Obiettivo raggiunto");
}

/** Earlier periods as quiet figures, oldest first; over-limit ones in the destructive color. */
function History({ b }: { b: BudgetStatus }) {
  // Periods before the first transaction are all zero: they say nothing, so they are left out.
  const first = b.history.findIndex((h) => h.value !== 0);
  const past = first < 0 ? [] : b.history.slice(first).slice(-4);
  if (past.length < 2) return null;
  return (
    <p className="tabular text-xs text-muted-foreground">
      {t("Periodi precedenti")}:{" "}
      {past.map((h, i) => (
        <span
          key={h.start}
          title={`${fmtDateShort(h.start)} – ${fmtDateShort(h.end)}: ${t("{value} su {limit}", { value: euro(h.value), limit: euro(h.limit) })}`}
          className={cn(b.goal === "max_spend" && h.value > h.limit && "text-destructive")}
        >
          {i > 0 && " · "}
          {euro(h.value)}
        </span>
      ))}
    </p>
  );
}

export function BudgetCard({ b, onOpen }: { b: BudgetStatus; onOpen: () => void }) {
  const marker = b.phase === "active" && b.budget.period.type !== "rolling" ? b.elapsed : undefined;
  const over = b.projected !== null && b.goal === "max_spend" && b.projected > b.limit;
  const meta = [
    b.projected !== null && b.goal === "max_spend" ? t("a fine periodo ~{amount}", { amount: euro(b.projected) }) : null,
    b.carried !== 0 ? `${t("riporto")} ${b.carried > 0 ? "+" : "−"}${euro(Math.abs(b.carried))}` : null,
    b.reserved > 0 ? t("{amount} da parte", { amount: euro(b.reserved) }) : null,
  ].filter((m): m is string => m !== null);
  return (
    <button type="button" onClick={onOpen} className="flex w-full flex-col gap-3 rounded-2xl border bg-card p-5 text-left transition-colors hover:bg-muted/50 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="truncate font-medium">{b.name}</span>
          <span className="text-xs text-muted-foreground">
            {GOAL_SHORT[b.goal]} · {b.period_label}
          </span>
        </div>
        <span className="flex shrink-0 items-center gap-1.5 text-xs text-muted-foreground">
          <span aria-hidden="true" className={cn("size-2 rounded-full", STATE_DOT[b.state])} />
          {b.phase === "upcoming" && b.state !== "sospeso" ? t("In arrivo") : STATE_LABEL[b.state]}
        </span>
      </div>
      <div className="flex items-baseline justify-between gap-2">
        <span className="tabular text-2xl font-semibold">{euro(b.value)}</span>
        <span className="tabular text-sm text-muted-foreground">{t("su {limit}", { limit: euro(b.limit) })}</span>
      </div>
      <Meter value={b.used} marker={marker} state={b.state} label={`${b.name}: ${b.goal === "max_spend" ? t("{pct} speso", { pct: percent(b.used) }) : t("{pct} raggiunto", { pct: percent(b.used) })}`} />
      <span className={cn("text-sm", b.remaining < 0 && b.goal === "max_spend" ? "text-destructive" : "text-muted-foreground")}>{remainingText(b)}</span>
      {meta.length > 0 && (
        <p className="tabular text-xs text-muted-foreground">
          {meta.map((m, i) => (
            <span key={m} className={cn(i === 0 && over && "text-warning")}>
              {i > 0 && " · "}
              {m}
            </span>
          ))}
        </p>
      )}
      <History b={b} />
      <p className="line-clamp-2 text-xs text-muted-foreground">{b.rule_summary}</p>
      {b.problems.map((p) => (
        <p key={p} className="flex items-start gap-1.5 text-xs text-warning">
          <TriangleAlert className="mt-0.5 size-3.5 shrink-0" /> {p}
        </p>
      ))}
    </button>
  );
}

/** Compact row for the Overview and Analisi cards. */
export function BudgetRow({ b }: { b: BudgetStatus }) {
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
      <div className="flex justify-between gap-2 text-sm">
        <span className="truncate font-medium">
          {b.name} <span className="font-normal text-muted-foreground">· {b.period_label}</span>
        </span>
        <span className="tabular shrink-0">
          {euro(b.value)} <span className="text-muted-foreground">/ {euro(b.limit)}</span>
        </span>
      </div>
      <Meter value={b.used} marker={b.phase === "active" ? b.elapsed : undefined} state={b.state} label={`${b.name}: ${t("{pct} usato", { pct: percent(b.used) })}`} />
      <span className={cn("text-xs", b.remaining < 0 && b.goal === "max_spend" ? "text-destructive" : "text-muted-foreground")}>{remainingText(b)}</span>
    </div>
  );
}
