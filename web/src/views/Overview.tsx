import { useState } from "react";
import { ArrowRight, ChevronDown, Clock, OctagonAlert } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Alerts } from "@/components/Alerts";
import { BudgetRow, risk } from "@/components/BudgetCard";
import { Empty, Loaded } from "@/components/States";
import { Runway, RunwayLegend } from "@/components/charts/Runway";
import { api } from "@/lib/api";
import { useApp } from "@/lib/app-state";
import { euro, fmtMonth, integer, relativeTime, signed } from "@/lib/format";
import { Link } from "@/lib/router";
import type { AccountView, BalanceHistory, BudgetState, Status } from "@/lib/types";
import { useAsync } from "@/lib/useAsync";
import { cn } from "@/lib/utils";
import { t, tn } from "@/lib/i18n";

export const CHANGE_LABEL: Record<number, string> = { 7: t("7 giorni"), 30: t("30 giorni"), 90: t("3 mesi"), 365: t("1 anno") };

export function ChangeBadges({ changes }: { changes: { days: number; change: number }[] }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {changes.map((c) => (
        <Badge
          key={c.days}
          variant="outline"
          className={cn("tabular font-normal", c.change > 0 && "border-positive/30 text-positive", c.change < 0 && "border-destructive/30 text-destructive")}
        >
          {CHANGE_LABEL[c.days] ?? t("{n} giorni", { n: c.days })} {signed(c.change)}
        </Badge>
      ))}
    </div>
  );
}

export function Overview() {
  const { version } = useApp();
  const status = useAsync(() => api.status(), [version]);
  const balance = useAsync(() => api.balance(365), [version]);
  const accounts = useAsync(() => api.accounts(), [version]);
  const [allAlerts, setAllAlerts] = useState(false);

  return (
    <>
      <Loaded {...status} rows={4}>
        {(st) => <Headline st={st} accounts={accounts.data} />}
      </Loaded>

      {status.data && status.data.alerts.length > 0 && (() => {
        const st = status.data;
        const important = st.alerts.filter((a) => a.level !== "info");
        const info = st.alerts.length - important.length;
        return (
          <section className="flex flex-col gap-2" aria-label={t("Avvisi")}>
            <Alerts alerts={important.length && !allAlerts ? important : st.alerts} />
            {info > 0 && important.length > 0 && (
              <Button variant="ghost" size="sm" className="self-start text-muted-foreground" onClick={() => setAllAlerts((v) => !v)} aria-expanded={allAlerts}>
                {allAlerts ? t("Nascondi le informazioni") : tn(info, "Mostra {n} informazione", "Mostra {n} informazioni", { n: integer(info) })}
              </Button>
            )}
          </section>
        );
      })()}

      {status.data && <Tiles st={status.data} balance={balance.data} />}

      <div className="grid gap-4 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle className="text-base">{t("La pista del mese")}</CardTitle>
            <CardAction>
              <RunwayLegend />
            </CardAction>
          </CardHeader>
          <CardContent>
            <Loaded {...status} rows={4}>
              {(st) => <MonthRunway st={st} />}
            </Loaded>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">{t("Budget")}</CardTitle>
            <CardDescription>{t("I più vicini al limite")}</CardDescription>
            <CardAction>
              <Button asChild variant="ghost" size="sm">
                <Link to="/budget">
                  {t("Tutti")} <ArrowRight />
                </Link>
              </Button>
            </CardAction>
          </CardHeader>
          <CardContent>
            <Loaded {...status} rows={3}>
              {(st) => {
                const active = st.budgets.filter((b) => b.state !== "sospeso" && b.phase === "active");
                return active.length ? (
                  <ul className="flex flex-col gap-4">
                    {[...active]
                      .sort((a, b) => risk(b) - risk(a))
                      .slice(0, 4)
                      .map((b) => (
                        <li key={b.id}>
                          <Link to="/budget" className="flex rounded-md focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none">
                            <BudgetRow b={b} />
                          </Link>
                        </li>
                      ))}
                  </ul>
                ) : (
                  <Empty title={t("Nessun budget attivo.")}>
                    {t("Creane uno dalla sezione")} <Link to="/budget" className="underline underline-offset-4">{t("Budget")}</Link> {t("o chiedi alla tua AI: «aiutami a impostare il piano mensile».")}
                  </Empty>
                );
              }}
            </Loaded>
          </CardContent>
        </Card>
      </div>
    </>
  );
}

/** How the month is going, as the state that colours the full stop. */
function monthState(st: Status): BudgetState | "neutral" {
  if (st.variable_budget <= 0) return "neutral";
  if (st.available_month < 0) return "sforato";
  if (st.budget_used > st.month_elapsed + 0.15) return "attenzione";
  return "ok";
}

const DOT: Record<string, string> = { ok: "text-positive", attenzione: "text-warning", sforato: "text-destructive", neutral: "text-muted-foreground" };

/** The page answers first, in one sentence: are you fine until the end of the month? */
function Headline({ st, accounts }: { st: Status; accounts: AccountView[] | null }) {
  const state = monthState(st);
  const [title, line] =
    state === "neutral"
      ? [fmtMonth(st.month), t("Aggiungi le entrate previste per sapere quanto puoi spendere.")]
      : state === "sforato"
        ? [t("Oltre il budget"), t("Hai superato il budget variabile di {amount}.", { amount: euro(-st.available_month) })]
        : [state === "attenzione" ? t("Rallenta") : t("Tutto a posto"), t("Puoi spendere {amount}.", { amount: euro(st.available_month) })];
  const rows: [string, string, boolean?][] = [
    [st.income_source === "planned" ? t("Entrate pianificate: ricevute + attese") : t("Entrate (media ultimi 3 mesi): ricevute + attese"), euro(st.income_received + st.income_expected_remaining)],
    [t("Spese fisse: pagate + ancora da pagare"), `− ${euro(st.fixed_paid + st.fixed_still_due)}`],
    [t("Accantonamenti per le spese annuali"), `− ${euro(st.sinking_fund_quota)}`],
    [t("Obiettivo di risparmio"), `− ${euro(st.savings_goal)}`],
    [t("Budget variabile"), euro(st.variable_budget), true],
    [t("Spese variabili già fatte"), `− ${euro(st.variable_spent)}`],
    ...(st.reserved > 0 ? ([[t("Messo da parte per i budget"), `− ${euro(st.reserved)}`]] as [string, string][]) : []),
  ];
  return (
    <section aria-label={t("Il mese")} className="flex flex-col gap-3 pt-2">
      <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[15px] text-muted-foreground">
        <span>
          {fmtMonth(st.month)} · {tn(st.days_left_in_month, "{n} giorno alla fine del mese", "{n} giorni alla fine del mese", { n: integer(st.days_left_in_month) })}
        </span>
        <SyncLine accounts={accounts} />
      </p>
      <h1 className="text-5xl leading-[0.95] font-extrabold tracking-[-0.045em] text-balance md:text-7xl">
        {title}
        <span className={DOT[state]}>.</span>
        <br />
        <span className="tabular text-muted-foreground">{line}</span>
      </h1>
      <Collapsible>
        <CollapsibleTrigger asChild>
          <Button variant="link" size="sm" className="group px-0 text-muted-foreground">
            {t("Come è calcolato")} <ChevronDown className="transition-transform group-data-[state=open]:rotate-180" />
          </Button>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <dl className="mt-2 flex max-w-xl flex-col divide-y rounded-xl border bg-card text-sm">
            {rows.map(([k, v, strong]) => (
              <div key={k} className={cn("flex justify-between gap-4 px-3 py-2", strong && "bg-muted/50 font-semibold")}>
                <dt className={cn(!strong && "text-muted-foreground")}>{k}</dt>
                <dd className="tabular shrink-0">{v}</dd>
              </div>
            ))}
          </dl>
        </CollapsibleContent>
      </Collapsible>
    </section>
  );
}

function Tile({ label, value, note, negative, to }: { label: string; value: string; note: string; negative?: boolean; to?: string }) {
  const body = (
    <>
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="flex flex-col gap-1">
        <span className={cn("tabular text-3xl leading-none font-extrabold tracking-[-0.035em]", negative && "text-destructive")}>{value}</span>
        <span className="text-sm text-muted-foreground">{note}</span>
      </span>
    </>
  );
  const cls = "flex min-w-0 flex-col justify-between gap-4 rounded-2xl bg-card p-5 shadow-[0_1px_3px_rgb(0_0_0/0.04)] ring-1 ring-black/[0.04] dark:shadow-none dark:ring-white/[0.06]";
  return to ? (
    <Link to={to} className={cn(cls, "transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none")}>
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  );
}

function Tiles({ st, balance }: { st: Status; balance: BalanceHistory | null }) {
  const month = balance?.changes.find((c) => c.days === 30);
  return (
    <div className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
      <Tile label={t("Al giorno")} value={euro(st.available_per_day)} note={tn(st.days_left_in_month, "per {n} giorno", "per {n} giorni", { n: integer(st.days_left_in_month) })} negative={st.available_per_day < 0} />
      <Tile label={t("Questa settimana")} value={euro(st.available_week)} note={t("già spesi {amount}", { amount: euro(st.spent_this_week) })} negative={st.available_week < 0} />
      {balance?.current != null && (
        <Tile label={t("Saldo")} value={euro(balance.current)} note={month ? t("{change} in 30 giorni", { change: signed(month.change) }) : t("Totale dei conti in euro")} to="/analisi#saldo" />
      )}
      {st.uncategorized > 0 && (
        <Tile label={t("Da sistemare")} value={integer(st.uncategorized)} note={tn(st.uncategorized, "movimento senza categoria →", "movimenti senza categoria →")} to="/movimenti?uncategorized=1" />
      )}
    </div>
  );
}

function MonthRunway({ st }: { st: Status }) {
  const [y = 1970, m = 1] = st.month.split("-").map(Number);
  const daysInMonth = new Date(y, m, 0).getDate();
  const elapsed = st.variable_by_day.length;
  const budget = st.variable_budget - st.reserved;
  // Where the month ends at the current pace, against what the variable budget allows.
  const margin = budget - (st.variable_spent / Math.max(elapsed, 1)) * daysInMonth;
  const label = t("Spese variabili dal 1 a oggi, {spent} in tutto; {perDay} al giorno disponibili fino alla fine del mese.", {
    spent: euro(st.variable_spent),
    perDay: euro(st.available_per_day),
  });
  return (
    <div className="flex flex-col gap-4">
      <Runway spent={st.variable_by_day} daysInMonth={daysInMonth} pace={st.variable_budget / daysInMonth} perDay={st.available_per_day} label={label} />
      {st.variable_budget > 0 && (
        <p className={cn("text-[15px] font-semibold", margin >= 0 ? "text-positive" : "text-warning")}>
          {margin >= 0
            ? t("Al ritmo attuale arrivi alla fine del mese con {amount} di margine.", { amount: euro(margin) })
            : t("Al ritmo attuale sfori di {amount} entro la fine del mese.", { amount: euro(-margin) })}
        </p>
      )}
    </div>
  );
}

function SyncLine({ accounts }: { accounts: AccountView[] | null }) {
  if (!accounts?.length) return null;
  const last = accounts.map((a) => a.last_sync_at).filter((x): x is string => !!x).sort().at(-1);
  const failed = accounts.some((a) => a.last_sync_ok === false);
  return (
    <span className={cn("flex items-center gap-1.5", failed && "text-destructive")}>
      {failed ? <OctagonAlert className="size-4" /> : <Clock className="size-4" />}
      {last ? t("Aggiornato {when}", { when: relativeTime(last) }) : t("Mai sincronizzato")}
      {failed && ` · ${t("errori")}`}
    </span>
  );
}
