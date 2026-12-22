// Notifications: every alert lives in one panel behind the bell in the header, grouped by how
// urgent it is. The overview only shows what needs action now (critical), one line per kind,
// with the same small state dot as the logo's full stop (design.md).
import { Bell, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useApp } from "@/lib/app-state";
import { integer } from "@/lib/format";
import { t, tn } from "@/lib/i18n";
import { Link } from "@/lib/router";
import type { Alert as AlertT, AlertLevel } from "@/lib/types";
import { cn } from "@/lib/utils";

const DOT: Record<AlertLevel, string> = { critical: "bg-destructive", warning: "bg-warning", info: "bg-muted-foreground/50" };

const GROUPS: { level: AlertLevel; title: string }[] = [
  { level: "critical", title: t("Da risolvere") },
  { level: "warning", title: t("Da tenere d'occhio") },
  { level: "info", title: t("Per sapere") },
];

/** Where to act on an alert, by what it is about. */
function actionFor(a: AlertT): { to: string; label: string } | null {
  switch (a.kind) {
    case "consent":
    case "stale":
    case "sync":
      return { to: "/conti", label: t("Conti") };
    case "uncategorized":
      return { to: "/movimenti?uncategorized=1", label: t("Categorizza") };
    case "budget":
    case "overspend":
    case "pace":
      return { to: "/budget", label: t("Budget") };
    case "recurring":
    case "upcoming":
      return { to: "/analisi#ricorrenti", label: t("Dettagli") };
    default:
      return null;
  }
}

/** Critical alerts of one kind, said in a few words: "3 budgets over". */
function kindSummary(kind: string, n: number): string {
  const vars = { n: integer(n) };
  switch (kind) {
    case "budget":
      return tn(n, "{n} budget sforato", "{n} budget sforati", vars);
    case "overspend":
      return t("Budget del mese superato");
    case "sync":
      return tn(n, "{n} sincronizzazione fallita", "{n} sincronizzazioni fallite", vars);
    case "consent":
      return tn(n, "{n} consenso scaduto", "{n} consensi scaduti", vars);
    default:
      return tn(n, "{n} avviso critico", "{n} avvisi critici", vars);
  }
}

function StateDot({ level, className }: { level: AlertLevel; className?: string }) {
  return <span aria-hidden="true" className={cn("inline-block size-2 shrink-0 rounded-full", DOT[level], className)} />;
}

/** The overview's line: only what needs action, grouped by kind, plus the way into the panel. */
export function CriticalSummary({ alerts }: { alerts: AlertT[] }) {
  const { setNotificationsOpen } = useApp();
  const critical = alerts.filter((a) => a.level === "critical");
  if (!critical.length) return null;
  const byKind = new Map<string, AlertT[]>();
  for (const a of critical) byKind.set(a.kind, [...(byKind.get(a.kind) ?? []), a]);
  return (
    <section aria-label={t("Da risolvere")} className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
      {[...byKind].map(([kind, list]) => {
        const act = list[0] ? actionFor(list[0]) : null;
        const label = (
          <>
            <StateDot level="critical" />
            {kindSummary(kind, list.length)}
          </>
        );
        return act ? (
          <Link key={kind} to={act.to} className="inline-flex items-center gap-2 rounded-md font-medium transition-colors hover:text-muted-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none">
            {label}
          </Link>
        ) : (
          <span key={kind} className="inline-flex items-center gap-2 font-medium">
            {label}
          </span>
        );
      })}
      <button
        type="button"
        onClick={() => setNotificationsOpen(true)}
        className="inline-flex items-center gap-0.5 rounded-md text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
      >
        {t("Tutte le notifiche")} <ChevronRight className="size-4" aria-hidden="true" />
      </button>
    </section>
  );
}

function AlertRow({ a, onGo }: { a: AlertT; onGo: () => void }) {
  const act = actionFor(a);
  const body = (
    <>
      <StateDot level={a.level} className="mt-1.5" />
      <span className="line-clamp-3 min-w-0 flex-1 text-sm break-words" title={a.message}>
        {a.message}
      </span>
      {act && (
        <span className="flex shrink-0 items-center gap-0.5 text-xs text-muted-foreground">
          {act.label} <ChevronRight className="size-3.5" aria-hidden="true" />
        </span>
      )}
    </>
  );
  return (
    <li>
      {act ? (
        <Link to={act.to} onClick={onGo} className="-mx-2 flex items-start gap-3 rounded-lg px-2 py-2.5 transition-colors hover:bg-muted/60">
          {body}
        </Link>
      ) : (
        <div className="flex items-start gap-3 py-2.5">{body}</div>
      )}
    </li>
  );
}

/** The bell in the header: a small dot when something needs attention, the full list in a panel. */
export function Notifications() {
  const { status, notificationsOpen, setNotificationsOpen } = useApp();
  const alerts = status.data?.alerts ?? [];
  const count = (level: AlertLevel) => alerts.filter((a) => a.level === level).length;
  const critical = count("critical");
  const warning = count("warning");
  const top: AlertLevel | null = critical ? "critical" : warning ? "warning" : null;
  const label = critical
    ? tn(critical, "Notifiche: {n} da risolvere", "Notifiche: {n} da risolvere", { n: integer(critical) })
    : warning
      ? tn(warning, "Notifiche: {n} da tenere d'occhio", "Notifiche: {n} da tenere d'occhio", { n: integer(warning) })
      : t("Notifiche");

  return (
    <Sheet open={notificationsOpen} onOpenChange={setNotificationsOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon-sm" className="relative text-muted-foreground" aria-label={label}>
          <Bell />
          {top && <StateDot level={top} className="absolute top-1 right-1 ring-2 ring-background" />}
        </Button>
      </SheetTrigger>
      <SheetContent className="w-full gap-0 sm:max-w-md">
        <SheetHeader>
          <SheetTitle>{t("Notifiche")}</SheetTitle>
          <SheetDescription>{alerts.length ? tn(alerts.length, "{n} avviso sul mese e sui conti", "{n} avvisi sul mese e sui conti", { n: integer(alerts.length) }) : t("Niente da segnalare.")}</SheetDescription>
        </SheetHeader>
        <div className="flex flex-col gap-6 overflow-y-auto px-4 pb-6">
          {GROUPS.map(({ level, title }) => {
            const list = alerts.filter((a) => a.level === level);
            if (!list.length) return null;
            return (
              <section key={level} className="flex flex-col gap-1">
                <h3 className="flex items-baseline justify-between text-sm font-medium text-muted-foreground">
                  {title} <span className="tabular text-xs">{integer(list.length)}</span>
                </h3>
                <ul className="divide-y divide-border">
                  {list.map((a, i) => (
                    <AlertRow key={i} a={a} onGo={() => setNotificationsOpen(false)} />
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      </SheetContent>
    </Sheet>
  );
}
